import { MovementType, Product, RecordMovementPayload } from "@/types/inventory"
import { useState } from "react"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog"
import { Label } from "./ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select"
import { Input } from "./ui/input"
import { Button } from "./ui/button"

interface AdjustStockModalProps {
  product: Product | null
  onOpenChange: (open: boolean) => void
  onRecordMovement: (
    productId: number,
    payload: RecordMovementPayload
  ) => Promise<void>
}

export function AdjustStockModal({
  product,
  onOpenChange,
  onRecordMovement,
}: AdjustStockModalProps) {
  const [type, setType] = useState<MovementType>("Restock")
  const [quantity, setQuantity] = useState("1")
  const [note, setNote] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!product) return

    setError(null)
    setSubmitting(true)

    const enteredQuantity = Number(quantity)
    const quantityDelta = type === "Adjustment"
      ? enteredQuantity
      : type === "Sale"
        ? -Math.abs(enteredQuantity)
        : Math.abs(enteredQuantity)

    try {
      await onRecordMovement(product.id, {
        type,
        quantityDelta,
        note: note.trim() || undefined,
      })
      onOpenChange(false)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not record movement."
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog
      open={!!product}
      onOpenChange={(open) => !open && onOpenChange(false)}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Adjust Stock — {product?.name}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Current stock: <strong>{product?.quantityInStock ?? 0}</strong>
          </p>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="space-y-1">
            <Label>Movement Type</Label>
            <Select
              value={type}
              onValueChange={(val) => setType(val as MovementType)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Restock">Restock (+)</SelectItem>
                <SelectItem value="Sale">Sale (-)</SelectItem>
                <SelectItem value="Adjustment">Adjustment (+/-)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label htmlFor="qty">
              {type === "Adjustment" ? "Quantity change (+/-)" : "Quantity"}
            </Label>
            <Input
              id="qty"
              type="number"
              min={type === "Adjustment" ? undefined : 1}
              step="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="note">Note (optional)</Label>
            <Input
              id="note"
              placeholder="e.g., Supplier delivery or walk-in sale"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Updating..." : "Confirm"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
