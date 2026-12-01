"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";

import { MAX_QUERY_LENGTH, searchHref } from "@/lib/search";

export function SearchBar({
  size = "compact",
  initialQuery = "",
}: {
  size?: "hero" | "compact";
  initialQuery?: string;
}) {
  const router = useRouter();
  const id = useId();
  const [query, setQuery] = useState(initialQuery);
  const hero = size === "hero";

  return (
    <form
      role="search"
      className="relative w-full"
      onSubmit={(event) => {
        event.preventDefault();
        const trimmed = query.trim();
        if (trimmed) router.push(searchHref(trimmed));
      }}
    >
      <label htmlFor={id} className="sr-only">
        Search products
      </label>
      <Search
        aria-hidden
        className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted-ink ${
          hero ? "left-6 h-6 w-6" : "left-4 h-5 w-5"
        }`}
      />
      <input
        id={id}
        type="search"
        enterKeyHint="search"
        maxLength={MAX_QUERY_LENGTH}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Describe what you're looking for…"
        className={`w-full rounded-full border border-line text-ink placeholder:text-muted-ink ${
          hero
            ? "h-16 bg-surface pl-14 pr-6 text-base shadow-soft sm:text-lg"
            : "h-11 bg-surface-2 pl-11 pr-4"
        }`}
      />
    </form>
  );
}
