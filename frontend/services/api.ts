import {
  CreateProductPayload,
  DashboardSummary,
  Product,
  RecordMovementPayload,
  StockMovement,
} from "../types/inventory";

// Update port to match to match the backend output (e.g., http://localhost:5113/api)
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5113/api";

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.error || `Request failed with status ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const inventoryApi = {
  getProducts: (params?: { search?: string; category?: string; lowStockOnly?: boolean }) => {
    const query = new URLSearchParams();
    if (params?.search) query.set("search", params.search);
    if (params?.category) query.set("category", params.category);
    if (params?.lowStockOnly) query.set("lowStockOnly", "true");
    return fetch(`${API_BASE_URL}/products?${query.toString()}`).then(handleResponse<Product[]>);
  },

  createProduct: (data: CreateProductPayload) =>
    fetch(`${API_BASE_URL}/products`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(handleResponse<Product>),

  updateProduct: (id: number, data: Omit<CreateProductPayload, "initialStock">) =>
    fetch(`${API_BASE_URL}/products/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(handleResponse<Product>),

  deleteProduct: (id: number) =>
    fetch(`${API_BASE_URL}/products/${id}`, { method: "DELETE" }).then(handleResponse<void>),

  recordMovement: (productId: number, data: RecordMovementPayload) =>
    fetch(`${API_BASE_URL}/products/${productId}/movements`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(handleResponse<StockMovement>),

  getMovements: (productId?: number) => {
    const query = productId ? `?productId=${productId}` : "";
    return fetch(`${API_BASE_URL}/movements${query}`).then(handleResponse<StockMovement[]>);
  },

  getDashboardSummary: () =>
    fetch(`${API_BASE_URL}/dashboard/summary`).then(handleResponse<DashboardSummary>),
};
