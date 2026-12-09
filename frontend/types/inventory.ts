export type MovementType = "Restock" | "Sale" | "Adjustment";

export interface Product {
  id: number;
  sku: string;
  name: string;
  category: string;
  unitPrice: number;
  quantityInStock: number;
  reorderLevel: number;
  stockStatus: "In Stock" | "Low Stock" | "Out of Stock";
  updatedAt: string;
}

export interface CreateProductPayload {
  sku: string;
  name: string;
  category: string;
  unitPrice: number;
  initialStock: number;
  reorderLevel: number;
}

export interface RecordMovementPayload {
  type: MovementType;
  quantityDelta: number;
  note?: string;
}

export interface StockMovement {
  id: number;
  productId: number;
  productSku: string;
  productName: string;
  type: MovementType;
  quantityDelta: number;
  note?: string;
  createdAt: string;
}

export interface DashboardSummary {
  totalSkus: number;
  totalInventoryValue: number;
  lowStockCount: number;
  outOfStockCount: number;
  recentMovements: StockMovement[];
}
