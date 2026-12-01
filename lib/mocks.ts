// Stand-in backend for NEXT_PUBLIC_USE_MOCKS=true. Scores here are made up for
// the interface only. Include "offline" in a search to see keyword mode.
import { ApiError } from "./errors";
import type { Category, Order, Product, RelatedItem, Shop } from "./types";

const delay = <T>(value: T) =>
  new Promise<T>((resolve) => setTimeout(() => resolve(value), 350));

function product(
  id: string,
  name: string,
  category: Category,
  price: number,
  stockLevel: number,
  words: string,
): Product {
  return {
    id,
    sku: `MOCK-${id}`,
    name,
    shortDescription: words,
    description: `${name}: ${words}.`,
    category,
    price,
    stockLevel,
    tags: words.split(" "),
    status: stockLevel > 0 ? "ACTIVE" : "OUT_OF_STOCK",
  };
}

const PRODUCTS: Product[] = [
  product("PRD-001", "Wireless Earbuds Pro", "ELECTRONICS", 79.99, 45, "wireless listening commuting audio"),
  product("PRD-002", "USB-C Hub 7-Port", "ELECTRONICS", 34.99, 120, "desk laptop office"),
  product("PRD-004", "Running Shorts — Navy", "APPAREL", 39.99, 55, "running training gift"),
  product("PRD-005", "Ceramic Pour-Over Set", "HOME", 49.99, 22, "morning coffee ritual"),
  product("PRD-006", "LED Desk Lamp", "HOME", 29.99, 40, "desk office lighting home"),
  product("PRD-007", "Portable Charger 20K", "ELECTRONICS", 44.99, 18, "travel power"),
  product("PRD-008", "Hoodie — Heather Grey", "APPAREL", 54.99, 30, "runs gift casual"),
  product("PRD-010", "Wired Studio Headphones", "ELECTRONICS", 59.5, 2, "studio audio listening"),
  product("PRD-011", "HD Webcam 1080p", "ELECTRONICS", 49.99, 0, "video office"),
];

const orders: Order[] = [];

function find(id: string): Product {
  const found = PRODUCTS.find((p) => p.id === id);
  if (!found) throw new ApiError(404, "PRODUCT_NOT_FOUND", "Product not found.");
  return found;
}

function scored(query: string) {
  const words = query.toLowerCase().split(/\W+/).filter((w) => w.length > 2);
  return PRODUCTS.filter((p) => p.status === "ACTIVE")
    .map((p) => {
      const text = `${p.name} ${p.shortDescription}`.toLowerCase();
      const hits = words.filter((w) => text.includes(w)).length;
      const share = words.length ? hits / words.length : 0;
      return { product: p, score: Math.round((0.5 + 0.35 * share) * 1e4) / 1e4 };
    })
    .sort((a, b) => b.score - a.score);
}

const asRelated = (p: Product, reason: string): RelatedItem => ({
  productId: p.id,
  name: p.name,
  price: p.price,
  category: p.category,
  stockLevel: p.stockLevel,
  reason,
});

export const mockShop: Shop = {
  async listProducts({ page, pageSize, category }) {
    const all = PRODUCTS.filter((p) => !category || p.category === category);
    const items = all.slice((page - 1) * pageSize, page * pageSize);
    return delay({ items, page, pageSize, total: all.length });
  },

  async getProduct(id) {
    return delay(find(id));
  },

  async getRelated(id, type) {
    const source = find(id);
    const similar = type === "SIMILAR";
    const items = PRODUCTS.filter(
      (p) =>
        p.id !== id &&
        p.status === "ACTIVE" &&
        (p.category === source.category) === similar,
    )
      .slice(0, 4)
      .map((p) => asRelated(p, similar ? "Same category" : "Pairs well with this"));
    return delay({ productId: id, type, items });
  },

  async search(query, limit, hybrid) {
    const matches = scored(query).filter((m) => m.score > 0.5);
    const strong = matches.filter((m) => m.score >= 0.65);
    const shown = (strong.length ? strong : matches.slice(0, 3)).slice(0, limit);
    const fallback = query.toLowerCase().includes("offline");
    const mode = fallback ? "KEYWORD_FALLBACK" : hybrid ? "HYBRID" : "SEMANTIC";
    return delay({
      query,
      searchMode: mode,
      matchQuality: strong.length ? "STRONG" : shown.length ? "WEAK" : "NONE",
      topK: 10,
      minScore: 0.6,
      latencyMs: 120,
      results: shown.map(({ product: p, score }) => ({
        productId: p.id,
        name: p.name,
        price: p.price,
        category: p.category,
        stockLevel: p.stockLevel,
        score,
        vectorScore: fallback ? null : score,
        keywordScore: mode === "SEMANTIC" ? null : score,
      })),
    });
  },

  async explain(query, topK, { hybrid }) {
    const all = scored(query);
    const top = all.slice(0, topK);
    const wave = (seed: number) =>
      Array.from({ length: 48 }, (_, i) => Math.sin(i * 0.7 + seed) / 6);
    return delay({
      query,
      model: "mock-model",
      dimensions: 768,
      topK,
      minScore: 0.6,
      latencyMs: 90,
      productsCompared: all.length,
      queryPoint: { x: 0, y: 0 },
      points: all.map(({ product: p, score }, i) => ({
        productId: p.id,
        name: p.name,
        x: Math.cos(i * 1.4) * (1 - score),
        y: Math.sin(i * 1.4) * (1 - score),
        score,
        inTopK: i < topK,
      })),
      topResults: top.map(({ product: p, score }) => ({
        productId: p.id,
        name: p.name,
        score,
        dotProduct: score,
        queryNorm: 1,
        productNorm: 1,
      })),
      fingerprint: { query: wave(0), top1: wave(0.4) },
      hybrid: hybrid
        ? {
            vectorWeight: 0.7,
            keywordWeight: 0.3,
            queryWords: query.toLowerCase().split(/\W+/).filter(Boolean),
            results: top.map(({ product: p, score }, i) => ({
              productId: p.id,
              name: p.name,
              vectorScore: score,
              keywordScore: 0,
              score: 0.7 * score,
              matchedWords: [],
              rank: i + 1,
              semanticRank: i + 1,
            })),
          }
        : null,
    });
  },

  async placeOrder(body, idempotencyKey) {
    const existing = orders.find((o) => o.id === idempotencyKey);
    if (existing) return delay(existing);
    const lines = body.lines.map(({ productId, quantity }) => {
      const p = find(productId);
      if (quantity > p.stockLevel) {
        throw new ApiError(409, "INSUFFICIENT_STOCK", "Not enough stock.", {
          productId,
          productName: p.name,
          requested: quantity,
          available: p.stockLevel,
        });
      }
      return {
        productId,
        sku: p.sku,
        productName: p.name,
        unitPrice: p.price,
        quantity,
        lineTotal: Math.round(p.price * 100 * quantity) / 100,
      };
    });
    const order: Order = {
      id: idempotencyKey,
      orderNumber: `SS-MOCK-${String(orders.length + 1).padStart(4, "0")}`,
      customerEmail: body.customerEmail.toLowerCase(),
      subtotal:
        Math.round(lines.reduce((sum, l) => sum + l.lineTotal * 100, 0)) / 100,
      status: "PLACED",
      createdAt: new Date().toISOString(),
      lines,
    };
    orders.unshift(order);
    return delay(order);
  },

  async getOrder(orderNumber, email) {
    const found = orders.find(
      (o) =>
        o.orderNumber === orderNumber && o.customerEmail === email.toLowerCase(),
    );
    if (!found) throw new ApiError(404, "ORDER_NOT_FOUND", "Order not found.");
    return delay(found);
  },

  async listOrders(email, page) {
    const items = orders.filter((o) => o.customerEmail === email.toLowerCase());
    return delay({ items, page, pageSize: 10, total: items.length });
  },
};
