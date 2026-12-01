import Link from "next/link";

import { EmptyState } from "@/components/EmptyState";

export default function NotFound() {
  return (
    <div className="page">
      <EmptyState title="That page doesn't exist.">
        <Link href="/" className="btn-primary">
          Back to the shop
        </Link>
      </EmptyState>
    </div>
  );
}
