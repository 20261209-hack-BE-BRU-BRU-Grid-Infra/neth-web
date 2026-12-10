import { Suspense } from "react";
import { MarketMonitor } from "@/features/geography/MarketMonitor";

export default function MarketsPage() {
  return <Suspense><MarketMonitor /></Suspense>;
}
