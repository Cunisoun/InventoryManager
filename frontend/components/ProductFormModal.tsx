import { CreateProductPayload, Product } from "@/types/inventory"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog"
import { Label } from "./ui/label"
import { Input } from "./ui/input"
import { Button } from "./ui/button"
import { useState } from "react"

interface ProductFormModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  editingProduct: Product | null
  onSubmit: (payload: CreateProductPayload, productId?: number) => Promise<void>
}

export function ProductFormModal({
  open,
  onOpenChange,
  editingProduct,
  onSubmit,
}: ProductFormModalProps) {
  const [sku, setSku] = useState(editingProduct?.sku ?? "")
  const [name, setName] = useState(editingProduct?.name ?? "")
  const [category, setCategory] = useState(editingProduct?.category ?? "General")
  const [unitPrice, setUnitPrice] = useState(
    String(editingProduct?.unitPrice ?? 10)
  )
  const [initialStock, setInitialStock] = useState(
    String(editingProduct?.quantityInStock ?? 0)
  )
  const [reorderLevel, setReorderLevel] = useState(
    String(editingProduct?.reorderLevel ?? 5)
  )
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      await onSubmit(
        {
          sku,
          name,
          category,
          unitPrice: Number(unitPrice),
          initialStock: Number(initialStock),
          reorderLevel: Number(reorderLevel),
        },
        editingProduct?.id
      )
      onOpenChange(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save product.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {editingProduct ? "Edit Product" : "Add New Product"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSave} className="space-y-4">
          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="space-y-1">
            <Label htmlFor="sku">SKU</Label>
            <Input
              id="sku"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="name">Product Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="category">Category</Label>
            <Input
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="unitPrice">Unit Price ($)</Label>
              <Input
                id="unitPrice"
                type="number"
                step="0.01"
                min="0.01"
                value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="reorderLevel">Reorder Level</Label>
              <Input
                id="reorderLevel"
                type="number"
                min="0"
                value={reorderLevel}
                onChange={(e) => setReorderLevel(e.target.value)}
                required
              />
            </div>
          </div>

          {!editingProduct && (
            <div className="space-y-1">
              <Label htmlFor="initialStock">Initial Stock</Label>
              <Input
                id="initialStock"
                type="number"
                min="0"
                value={initialStock}
                onChange={(e) => setInitialStock(e.target.value)}
                required
              />
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving..." : "Save Product"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
