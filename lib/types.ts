// Shapes come from the backend's OpenAPI spec: `npm run gen:api`.
import type { components } from "./api-types";

type Schemas = components["schemas"];

export type Product = Schemas["Product"];
export type ProductPage = Schemas["ProductPage"];
export type Category = Product["category"];
export type RelatedResponse = Schemas["RelatedResponse"];
export type RelatedItem = Schemas["RelatedItem"];
export type RelatedType = RelatedResponse["type"];
export type SearchResponse = Schemas["SearchResponse"];
export type SearchResult = Schemas["SearchResult"];
export type SearchMode = SearchResponse["searchMode"];
export type ExplainResponse = Schemas["ExplainResponse"];
export type HybridExplanation = Schemas["HybridExplanation"];
export type Order = Schemas["Order"];
export type OrderPage = Schemas["OrderPage"];
export type PlaceOrderRequest = Schemas["PlaceOrderRequest"];
export type ErrorDetails = Schemas["ErrorDetails"];

/** Everything the UI asks of the backend. Implemented over HTTP and by mocks. */
export interface Shop {
  listProducts(query: {
    page: number;
    pageSize: number;
    category?: Category;
  }): Promise<ProductPage>;
  getProduct(id: string): Promise<Product>;
  getRelated(id: string, type: RelatedType): Promise<RelatedResponse>;
  /** `hybrid` omitted: the API's configured default applies. */
  search(query: string, limit: number, hybrid?: boolean): Promise<SearchResponse>;
  explain(
    query: string,
    topK: number,
    search: { hybrid: boolean; limit: number },
  ): Promise<ExplainResponse>;
  placeOrder(body: PlaceOrderRequest, idempotencyKey: string): Promise<Order>;
  getOrder(orderNumber: string, email: string): Promise<Order>;
  listOrders(email: string, page: number): Promise<OrderPage>;
}
