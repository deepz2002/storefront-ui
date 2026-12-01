// The only module that calls fetch. Pages use `shop`; components just render.
import type { components, paths } from "./api-types";
import { ApiError } from "./errors";
import { mockShop } from "./mocks";
import type { Shop } from "./types";

const BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"
).replace(/\/+$/, "");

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
    const error = (body as Partial<components["schemas"]["ErrorResponse"]> | null)
      ?.error;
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

function get<P extends PathsWith<"get">>(
  path: P,
  ...args: GetArgs<paths[P]["get"]>
) {
  const options = (args[0] ?? {}) as {
    path?: Record<string, unknown>;
    query?: Record<string, unknown>;
  };
  return request<SuccessBody<paths[P]["get"]>>(
    buildUrl(path, options.path, options.query),
  );
}

function post<P extends PathsWith<"post">>(
  path: P,
  body: RequestBody<paths[P]["post"]>,
  headers: Record<string, string> = {},
) {
  return request<SuccessBody<paths[P]["post"]>>(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

const httpShop: Shop = {
  listProducts: (query) => get("/products", { query }),
  getProduct: (id) =>
    get("/products/{product_id}", { path: { product_id: id } }),
  getRelated: (id, type) =>
    get("/products/{product_id}/related", {
      path: { product_id: id },
      query: { type },
    }),
  search: (query, limit, hybrid) =>
    post("/search/semantic", { query, limit, hybrid }),
  explain: (query, topK, { hybrid, limit }) =>
    post("/search/explain", { query, topK, hybrid, limit }),
  placeOrder: (body, idempotencyKey) =>
    post("/orders", body, { "Idempotency-Key": idempotencyKey }),
  getOrder: (orderNumber, email) =>
    get("/orders/{order_ref}", {
      path: { order_ref: orderNumber },
      query: { customerEmail: email },
    }),
  listOrders: (email, page) =>
    get("/orders", { query: { customerEmail: email, page, pageSize: 10 } }),
};

export const shop: Shop =
  process.env.NEXT_PUBLIC_USE_MOCKS === "true" ? mockShop : httpShop;
