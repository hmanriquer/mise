import { SHARED_COPY } from "../constants/copy"

// Keeps the navigation whole until each screen's own issue lands.
export function ComingSoonSection({ title }: { title: string }) {
  return (
    <section className="flex flex-col gap-1 p-6">
      <h1 className="font-heading text-2xl font-semibold">{title}</h1>
      <p className="text-muted-foreground">{SHARED_COPY.placeholder.comingSoon}</p>
    </section>
  )
}
