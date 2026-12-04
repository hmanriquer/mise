import { createFileRoute } from "@tanstack/react-router"
import { HomeSection } from "@/features/home"
import { CLIENT_ONLY_ROUTE } from "@/features/shared"

export const Route = createFileRoute("/_authenticated/")({
  ...CLIENT_ONLY_ROUTE,
  component: HomeSection,
})
