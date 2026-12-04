import type { Channel } from "@workspace/contracts"
import type { ChannelCatalog } from "@/features/catalog"
import { CatalogMissing } from "../components/catalog-missing"
import { ChannelToggle } from "../components/channel-toggle"
import { PlaceholderPricesAlert } from "../components/placeholder-prices-alert"
import { SELL_COPY } from "../constants/copy"
import { ProductBrowserSection } from "./product-browser-section"

interface SellCatalogSectionProps {
  channel: Channel
  catalog: ChannelCatalog | null
  isCatalogPending: boolean
  onChannelRequest: (channel: Channel) => void
}

export function SellCatalogSection({
  channel,
  catalog,
  isCatalogPending,
  onChannelRequest,
}: SellCatalogSectionProps) {
  return (
    <section className="flex min-h-0 min-w-0 flex-1 flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-2xl font-semibold">{SELL_COPY.title}</h1>
        <ChannelToggle channel={channel} onRequest={onChannelRequest} />
      </div>
      {catalog?.hasPlaceholderPrices ? <PlaceholderPricesAlert /> : null}
      {catalog !== null ? <ProductBrowserSection catalog={catalog} /> : null}
      {catalog === null && !isCatalogPending ? <CatalogMissing /> : null}
    </section>
  )
}
