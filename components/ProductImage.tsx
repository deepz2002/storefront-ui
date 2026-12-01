import { initials } from "@/lib/format";
import type { Category } from "@/lib/types";

const TINTS: Record<Category, string> = {
  ELECTRONICS: "bg-sage/15 text-sage-ink",
  APPAREL: "bg-accent-soft text-accent-ink",
  HOME: "bg-amber/15 text-amber-ink",
};

export const CATEGORY_LABELS: Record<Category, string> = {
  ELECTRONICS: "Electronics",
  APPAREL: "Apparel",
  HOME: "Home",
};

/** A tinted placeholder with the product's initials. */
export function ProductImage({
  name,
  category,
  className = "",
}: {
  name: string;
  category?: Category;
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={`flex items-center justify-center rounded-card font-serif font-medium ${
        category ? TINTS[category] : "bg-surface-2 text-muted-ink"
      } ${className}`}
    >
      {initials(name)}
    </div>
  );
}
