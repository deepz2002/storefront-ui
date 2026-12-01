import Link from "next/link";

import { searchHref, SUGGESTIONS } from "@/lib/search";

export function SuggestionChips() {
  return (
    <ul className="flex flex-wrap justify-center gap-2" aria-label="Example searches">
      {SUGGESTIONS.map((suggestion) => (
        <li key={suggestion}>
          <Link
            href={searchHref(suggestion)}
            className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-4 py-1 text-sm text-ink transition duration-200 ease-out hover:-translate-y-px hover:bg-accent-soft"
          >
            {suggestion}
          </Link>
        </li>
      ))}
    </ul>
  );
}
