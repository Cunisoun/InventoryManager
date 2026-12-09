import { StockMovement } from "@/types/inventory"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table"
import { Badge } from "./ui/badge"

interface StockLedgerTabProps {
  movements: StockMovement[]
}

export function StockLedgerTab({ movements }: StockLedgerTabProps) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead className="text-center">SKU</TableHead>
            <TableHead className="text-center">Product</TableHead>
            <TableHead className="text-center">Type</TableHead>
            <TableHead className="text-center">Change</TableHead>
            <TableHead>Note</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {movements.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={6}
                className="h-24 text-center text-muted-foreground"
              >
                No stock movements recorded yet.
              </TableCell>
            </TableRow>
          ) : (
            movements.map((m) => (
              <TableRow key={m.id}>
                <TableCell className="text-xs text-muted-foreground">
                  {new Date(m.createdAt).toLocaleString()}
                </TableCell>
                <TableCell className="text-center font-mono text-xs">
                  {m.productSku}
                </TableCell>
                <TableCell className="text-center font-medium">{m.productName}</TableCell>
                <TableCell className="text-center">
                  <Badge variant="outline">{m.type}</Badge>
                </TableCell>
                <TableCell
                  className={`text-center font-semibold ${
                    m.quantityDelta >= 0 ? "text-emerald-600" : "text-red-600"
                  }`}
                >
                  {m.quantityDelta > 0
                    ? `+${m.quantityDelta}`
                    : m.quantityDelta}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {m.note || "—"}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}