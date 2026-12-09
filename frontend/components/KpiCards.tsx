"use client";

import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { DashboardSummary } from "@/types/inventory";
import { AlertTriangle, ClipboardList, DollarSign, Package } from "lucide-react";

interface KpiCardsProps {
  summary: DashboardSummary | null
  loading?: boolean
}

export function KpiCards({ summary, loading }: KpiCardsProps) {
  const formatCurrency = (val: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(val)

  if (loading || !summary) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Loading...
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-7 w-24 animate-pulse rounded bg-muted" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="flex items-center text-sm font-medium text-muted-foreground">
            Total SKUs
          </CardTitle>
          <div className="flex size-7 items-center justify-center rounded-md border bg-muted/40">
            <Package className="size-5" />
          </div>
        </CardHeader>
        <CardContent className="flex items-end justify-between">
          <div className="text-2xl font-bold">{summary.totalSkus}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="flex items-center text-sm font-medium text-muted-foreground">
            Inventory Value
          </CardTitle>
          <div className="flex size-7 items-center justify-center rounded-md border bg-muted/40">
            <DollarSign className="size-5" />
          </div>
        </CardHeader>
        <CardContent className="flex items-end justify-between">
          <div className="text-2xl font-bold">
            {formatCurrency(summary.totalInventoryValue)}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="flex items-center text-sm font-medium text-muted-foreground">
            Low Stock
          </CardTitle>
          <div className="flex size-7 items-center justify-center rounded-md border bg-muted/40">
            <AlertTriangle className="size-5" />
          </div>
        </CardHeader>
        <CardContent className="flex items-end justify-between">
          <div className="text-2xl font-bold text-amber-600">
            {summary.lowStockCount}
          </div>
          <Badge variant="secondary">Alert</Badge>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="flex items-center text-sm font-medium text-muted-foreground">
            Out of Stock
          </CardTitle>
          <div className="flex size-7 items-center justify-center rounded-md border bg-muted/40">
            <ClipboardList className="size-5" />
          </div>
        </CardHeader>
        <CardContent className="flex items-end justify-between">
          <div className="text-2xl font-bold text-red-600">
            {summary.outOfStockCount}
          </div>
          <Badge variant="destructive">Action</Badge>
        </CardContent>
      </Card>
    </div>
  )
}