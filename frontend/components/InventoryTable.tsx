import { Product } from "@/types/inventory"
import { Badge } from "./ui/badge"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table"

interface InventoryTableProps {
  products: Product[]
  search: string
  onSearchChange: (value: string) => void
  lowStockOnly: boolean
  onToggleLowStock: () => void
  onAdjustStock: (product: Product) => void
  onEditProduct: (product: Product) => void
  onDeleteProduct: (product: Product) => void
}

export function InventoryTable({
  products,
  search,
  onSearchChange,
  lowStockOnly,
  onToggleLowStock,
  onAdjustStock,
  onEditProduct,
  onDeleteProduct,
}: InventoryTableProps) {
  const renderStatusBadge = (status: Product["stockStatus"]) => {
    switch (status) {
      case "In Stock":
        return <Badge variant="default">In Stock</Badge>
      case "Low Stock":
        return <Badge variant="secondary">Low Stock</Badge>
      case "Out of Stock":
        return <Badge variant="destructive">Out of Stock</Badge>
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Input
          placeholder="Search by product name or SKU..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="sm:max-w-sm"
        />
        <Button
          variant={lowStockOnly ? "default" : "outline"}
          onClick={onToggleLowStock}
        >
          {lowStockOnly ? "Showing Low Stock Only" : "Filter Low Stock"}
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>SKU</TableHead>
              <TableHead>Product</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="text-right">Unit Price</TableHead>
              <TableHead className="text-right">In Stock</TableHead>
              <TableHead className="text-right">Reorder At</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="h-24 text-center text-muted-foreground"
                >
                  No matching products found.
                </TableCell>
              </TableRow>
            ) : (
              products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-mono text-xs">
                    {product.sku}
                  </TableCell>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>{product.category}</TableCell>
                  <TableCell className="text-right">
                    ${product.unitPrice.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right font-semibold">
                    {product.quantityInStock}
                  </TableCell>
                  <TableCell className="text-right">
                    {product.reorderLevel}
                  </TableCell>
                  <TableCell>
                    {renderStatusBadge(product.stockStatus)}
                  </TableCell>
                  <TableCell className="space-x-2 text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onAdjustStock(product)}
                    >
                      Adjust Stock
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onEditProduct(product)}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => onDeleteProduct(product)}
                    >
                      Archive
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
