"use client"

import { AdjustStockModal } from "@/components/AdjustStockModal"
import { InventoryTable } from "@/components/InventoryTable"
import { KpiCards } from "@/components/KpiCards"
import { ProductFormModal } from "@/components/ProductFormModal"
import { StockLedgerTab } from "@/components/StockLedgerTab"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { inventoryApi } from "@/services/api"
import { CreateProductPayload, DashboardSummary, Product, RecordMovementPayload, StockMovement } from "@/types/inventory"
import { useCallback, useEffect, useState } from "react"

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([])
  const [movements, setMovements] = useState<StockMovement[]>([])
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [loadingSummary, setLoadingSummary] = useState(true)

  const [search, setSearch] = useState("")
  const [lowStockOnly, setLowStockOnly] = useState(false)

  const [formOpen, setFormOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [adjustingProduct, setAdjustingProduct] = useState<Product | null>(null)
  const [errorBanner, setErrorBanner] = useState<string | null>(null)

  const fetchData = useCallback(async () => {
    return Promise.all([
      inventoryApi.getProducts({
        search: search || undefined,
        lowStockOnly,
      }),
      inventoryApi.getMovements(),
      inventoryApi.getDashboardSummary(),
    ])
  }, [search, lowStockOnly])

  const loadData = useCallback(async () => {
    try {
      const [prods, movs, dash] = await fetchData()
      setErrorBanner(null)
      setProducts(prods)
      setMovements(movs)
      setSummary(dash)
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : "Failed to load inventory data."
      )
    } finally {
      setLoadingSummary(false)
    }
  }, [fetchData])

  useEffect(() => {
    let cancelled = false

    async function loadInitialData() {
      try {
        const [prods, movs, dash] = await fetchData()
        if (cancelled) return

        setErrorBanner(null)
        setProducts(prods)
        setMovements(movs)
        setSummary(dash)
      } catch (err) {
        if (!cancelled) {
          setErrorBanner(
            err instanceof Error ? err.message : "Failed to load inventory data."
          )
        }
      } finally {
        if (!cancelled) setLoadingSummary(false)
      }
    }

    void loadInitialData()
    return () => {
      cancelled = true
    }
  }, [fetchData])

  const handleSaveProduct = async (
    payload: CreateProductPayload,
    productId?: number
  ) => {
    if (productId) {
      await inventoryApi.updateProduct(productId, {
        sku: payload.sku,
        name: payload.name,
        category: payload.category,
        unitPrice: payload.unitPrice,
        reorderLevel: payload.reorderLevel,
      })
    } else {
      await inventoryApi.createProduct(payload)
    }
    await loadData()
  }

  const handleDeleteProduct = async (product: Product) => {
    await inventoryApi.deleteProduct(product.id)
    await loadData()
  }

  const handleRecordMovement = async (
    productId: number,
    payload: RecordMovementPayload
  ) => {
    await inventoryApi.recordMovement(productId, payload)
    await loadData()
  }

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Small-Business Inventory
          </h1>
          <p className="text-sm text-muted-foreground">
            Track products, stock adjustments, and audit movements.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingProduct(null)
            setFormOpen(true)
          }}
        >
          + Add Product
        </Button>
      </div>

      {errorBanner && (
        <div className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-700">
          {errorBanner}
        </div>
      )}

      <KpiCards summary={summary} loading={loadingSummary} />

      <Tabs defaultValue="inventory" className="space-y-4">
        <TabsList>
          <TabsTrigger value="inventory">
            Inventory ({products.length})
          </TabsTrigger>
          <TabsTrigger value="ledger">
            Stock Movements ({movements.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="inventory">
          <InventoryTable
            products={products}
            search={search}
            onSearchChange={setSearch}
            lowStockOnly={lowStockOnly}
            onToggleLowStock={() => setLowStockOnly((prev) => !prev)}
            onAdjustStock={(p) => setAdjustingProduct(p)}
            onEditProduct={(p) => {
              setEditingProduct(p)
              setFormOpen(true)
            }}
            onDeleteProduct={handleDeleteProduct}
          />
        </TabsContent>

        <TabsContent value="ledger">
          <StockLedgerTab movements={movements} />
        </TabsContent>
      </Tabs>

      <ProductFormModal
        key={`${formOpen}-${editingProduct?.id ?? "new"}`}
        open={formOpen}
        onOpenChange={setFormOpen}
        editingProduct={editingProduct}
        onSubmit={handleSaveProduct}
      />

      <AdjustStockModal
        key={adjustingProduct?.id ?? "closed"}
        product={adjustingProduct}
        onOpenChange={(open) => !open && setAdjustingProduct(null)}
        onRecordMovement={handleRecordMovement}
      />
    </main>
  )
}
