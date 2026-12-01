// The only module that calls fetch. Pages use `api`; components just render.
// Types come from the backend's OpenAPI spec: `npm run gen:api`.
import type { components, paths } from "./api-types";

const BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"
).replace(/\/+$/, "");

export type Schemas = components["schemas"];

type PathsWith<M extends "get" | "post"> = {
  [P in keyof paths]: paths[P][M] extends { responses: unknown } ? P : never;
}[keyof paths];

type JsonOf<T> = T extends { content: { "application/json": infer B } }
  ? B
  : never;

type SuccessBody<Op> = Op extends { responses: infer R }
  ? JsonOf<R[Extract<keyof R, 200 | 201>]>
  : never;

type RequestBody<Op> = Op extends { requestBody?: infer B }
  ? JsonOf<NonNullable<B>>
  : never;

type ParametersOf<Op> = Op extends { parameters: infer P } ? P : never;
type PathParams<Op> = ParametersOf<Op> extends { path: infer P } ? P : never;
type QueryParams<Op> = ParametersOf<Op> extends { query?: infer Q }
  ? NonNullable<Q>
  : never;

// `path` and `query` are required exactly when the endpoint requires them
type GetOptions<Op> = ([PathParams<Op>] extends [never]
  ? { path?: never }
  : { path: PathParams<Op> }) &
  ([QueryParams<Op>] extends [never]
    ? { query?: never }
    : Partial<QueryParams<Op>> extends QueryParams<Op>
      ? { query?: QueryParams<Op> }
      : { query: QueryParams<Op> });

type GetArgs<Op> = Partial<GetOptions<Op>> extends GetOptions<Op>
  ? [options?: GetOptions<Op>]
  : [options: GetOptions<Op>];

function buildUrl(
  template: string,
  path: Record<string, unknown> = {},
  query: Record<string, unknown> = {},
): string {
  const filled = template.replace(/\{(\w+)\}/g, (_, name: string) =>
    encodeURIComponent(String(path[name])),
  );
  const search = new URLSearchParams();
  for (const [name, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "") {
      search.set(name, String(value));
    }
  }
  return search.size > 0 ? `${filled}?${search}` : filled;
}

export type ErrorDetails = Schemas["ErrorDetails"];

/** Every failed call throws this. `status` is 0 when the API can't be reached. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: ErrorDetails | null,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      cache: "no-store",
      ...init,
    });
  } catch {
    throw new ApiError(0, "NETWORK_ERROR", `Can't reach the API at ${BASE_URL}.`);
  }

  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const error = (body as Partial<Schemas["ErrorResponse"]> | null)?.error;
    throw new ApiError(
      response.status,
      error?.code ?? "UNKNOWN_ERROR",
      error?.message ?? `Request failed (${response.status}).`,
      error?.details,
    );
  }
  if (body === null) {
    throw new ApiError(
      response.status,
      "BAD_RESPONSE",
      "The API sent an unreadable response.",
    );
  }
  return body as T;
}

export const api = {
  get<P extends PathsWith<"get">>(path: P, ...args: GetArgs<paths[P]["get"]>) {
    const options = (args[0] ?? {}) as {
      path?: Record<string, unknown>;
      query?: Record<string, unknown>;
    };
    return request<SuccessBody<paths[P]["get"]>>(
      buildUrl(path, options.path, options.query),
    );
  },

  post<P extends PathsWith<"post">>(path: P, body: RequestBody<paths[P]["post"]>) {
    return request<SuccessBody<paths[P]["post"]>>(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  },
};
