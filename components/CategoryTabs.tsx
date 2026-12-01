import Link from "next/link";

import type { Category } from "@/lib/types";

import { CATEGORY_LABELS } from "./ProductImage";

export const CATEGORIES = Object.keys(CATEGORY_LABELS) as Category[];

export function CategoryTabs({ active }: { active?: Category }) {
  const tabs = [
    { label: "All", value: undefined },
    ...CATEGORIES.map((value) => ({ label: CATEGORY_LABELS[value], value })),
  ];
  return (
    <nav aria-label="Categories" className="flex flex-wrap gap-2">
      {tabs.map((tab) => {
        const current = tab.value === active;
        return (
          <Link
            key={tab.label}
            href={tab.value ? `/?category=${tab.value}` : "/"}
            scroll={false}
            aria-current={current ? "page" : undefined}
            className={`inline-flex min-h-11 items-center rounded-full border px-5 transition duration-200 ${
              current
                ? "border-accent-ink bg-accent-ink text-surface"
                : "border-line bg-surface hover:bg-surface-2"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
