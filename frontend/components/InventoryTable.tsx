"use client"

import {
  createColumnHelper,
  tableFeatures,
  useTable,
} from "@tanstack/react-table"
import { Archive, ArrowLeftRight, Download, Pencil, Search } from "lucide-react"
import { useMemo } from "react"
import { Product } from "@/types/inventory"
import { Badge } from "./ui/badge"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table"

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

const features = tableFeatures({})
const columnHelper = createColumnHelper<typeof features, Product>()

const columnWidths: Record<string, string> = {
  sku: "12%",
  name: "22%",
  category: "12%",
  unitPrice: "11%",
  quantityInStock: "9%",
  reorderLevel: "9%",
  stockStatus: "12%",
  actions: "13%",
}

const hiddenColumnClasses: Record<string, string> = {
  category: "hidden md:table-cell",
  unitPrice: "hidden sm:table-cell",
  reorderLevel: "hidden lg:table-cell",
}

const rightAlignedColumns = new Set([
  "unitPrice",
  "quantityInStock",
  "reorderLevel",
  "actions",
])

function csvCell(value: string | number) {
  const text = String(value)
  const safeText =
    typeof value === "string" && /^[\t\r\n ]*[=+\-@]/.test(value)
      ? `'${text}`
      : text
  return `"${safeText.replace(/"/g, '""')}"`
}

function exportProductsToCsv(products: Product[]) {
  const rows: (string | number)[][] = [
    [
      "SKU",
      "Product",
      "Category",
      "Unit Price",
      "Quantity In Stock",
      "Reorder Level",
      "Stock Status",
      "Updated At",
    ],
    ...products.map((product) => [
      product.sku,
      product.name,
      product.category,
      product.unitPrice.toFixed(2),
      product.quantityInStock,
      product.reorderLevel,
      product.stockStatus,
      product.updatedAt,
    ]),
  ]

  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n")
  const blob = new Blob(["\uFEFF", csv], {
    type: "text/csv;charset=utf-8;",
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = `inventory-${new Date().toISOString().slice(0, 10)}.csv`
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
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
  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("sku", {
          header: "SKU",
          cell: (info) => (
            <span className="block text-center break-all font-mono text-[0.625rem] sm:text-xs">
              {info.getValue()}
            </span>
          ),
        }),
        columnHelper.accessor("name", {
          header: "Product",
          cell: (info) => (
            <span className="block text-center line-clamp-2 wrap-break-word font-medium leading-tight">
              {info.getValue()}
            </span>
          ),
        }),
        columnHelper.accessor("category", {
          header: "Category",
          cell: (info) => (
            <span className="block text-center wrap-break-word">{info.getValue()}</span>
          ),
        }),
        columnHelper.accessor("unitPrice", {
          header: "Unit Price",
          cell: (info) => (
            <span className="block text-center tabular-nums">
              ${info.getValue().toFixed(2)}
            </span>
          ),
        }),
        columnHelper.accessor("quantityInStock", {
          header: "In Stock",
          cell: (info) => (
            <span className="block text-center font-semibold tabular-nums">
              {info.getValue()}
            </span>
          ),
        }),
        columnHelper.accessor("reorderLevel", {
          header: "Reorder At",
          cell: (info) => (
            <span className="block text-center tabular-nums">
              {info.getValue()}
            </span>
          ),
        }),
        columnHelper.accessor("stockStatus", {
          header: "Status",
          cell: (info) => {
            const status = info.getValue()
            const variant =
              status === "Out of Stock"
                ? "destructive"
                : status === "Low Stock"
                  ? "secondary"
                  : "default"

            return (
              <div className="flex justify-center">
                <Badge
                  variant={variant}
                  aria-label={status}
                  className="max-w-full px-1 text-[0.5625rem] sm:px-2 sm:text-[0.625rem]"
                >
                  <span className="sm:hidden">
                    {status === "Out of Stock"
                      ? "Out"
                      : status === "Low Stock"
                        ? "Low"
                        : "In"}
                  </span>
                  <span className="hidden sm:inline">{status}</span>
                </Badge>
              </div>
            )
          },
        }),
        columnHelper.display({
          id: "actions",
          header: "Actions",
          cell: ({ row }) => {
            const product = row.original

            return (
              <div className="flex flex-wrap justify-center gap-0.5 sm:gap-1">
                <Button
                  type="button"
                  size="icon-xs"
                  variant="outline"
                  aria-label={`Adjust stock for ${product.name}`}
                  title="Adjust stock"
                  onClick={() => onAdjustStock(product)}
                >
                  <ArrowLeftRight />
                </Button>
                <Button
                  type="button"
                  size="icon-xs"
                  variant="ghost"
                  aria-label={`Edit ${product.name}`}
                  title="Edit"
                  onClick={() => onEditProduct(product)}
                >
                  <Pencil />
                </Button>
                <Button
                  type="button"
                  size="icon-xs"
                  variant="destructive"
                  aria-label={`Archive ${product.name}`}
                  title="Archive"
                  onClick={() => onDeleteProduct(product)}
                >
                  <Archive />
                </Button>
              </div>
            )
          },
        }),
      ]),
    [onAdjustStock, onDeleteProduct, onEditProduct],
  )

  const table = useTable({ features, columns, data: products })

  return (
    <div className="w-full min-w-0 space-y-4">
      <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            placeholder="Search by product name or SKU..."
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            className="w-full pl-9"
          />
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Button
            className="w-full sm:w-auto"
            variant={lowStockOnly ? "default" : "outline"}
            onClick={onToggleLowStock}
          >
            {lowStockOnly ? "Showing Low Stock Only" : "Filter Low Stock"}
          </Button>
          <Button
            className="w-full sm:w-auto"
            variant="outline"
            disabled={products.length === 0}
            onClick={() => exportProductsToCsv(products)}
          >
            <Download />
            Export CSV
          </Button>
        </div>
      </div>

      <div className="w-full min-w-0 overflow-hidden rounded-md border">
        <Table className="w-full table-fixed">
          <colgroup>
            {table.getAllLeafColumns().map((column) => (
              <col
                key={column.id}
                className={hiddenColumnClasses[column.id] ?? ""}
                style={{ width: columnWidths[column.id] }}
              />
            ))}
          </colgroup>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className={`px-1 text-center text-xs leading-tight font-semibold whitespace-normal sm:px-2 ${
                      hiddenColumnClasses[header.column.id] ?? ""
                    }`}
                  >
                    {header.isPlaceholder ? null : (
                      <table.FlexRender header={header} />
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getAllCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={`min-w-0 px-1 whitespace-normal sm:px-2 ${
                        rightAlignedColumns.has(cell.column.id)
                          ? "text-right"
                          : "text-left"
                      } ${hiddenColumnClasses[cell.column.id] ?? ""}`}
                    >
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center whitespace-normal text-muted-foreground"
                >
                  No matching products found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
