export const MAX_QUERY_LENGTH = 200;

export const SUGGESTIONS = [
  "wireless listening for commuting",
  "gift for someone who runs",
  "morning coffee ritual",
  "something for my home office",
];

export const searchHref = (query: string) =>
  `/search?q=${encodeURIComponent(query)}`;
