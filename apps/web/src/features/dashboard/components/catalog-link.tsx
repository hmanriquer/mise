import { Link } from "@tanstack/react-router"
import { ROUTES } from "@/features/shared"

// Costs are filled in Catálogo; every cost hint on the tablero points there.
export function CatalogLink({ children }: { children: string }) {
  return (
    <Link
      to={ROUTES.catalog}
      className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
    >
      {children}
    </Link>
  )
}
