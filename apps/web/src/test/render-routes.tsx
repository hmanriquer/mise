import {
  type AnyRoute,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  type RouteComponent,
  RouterProvider,
} from "@tanstack/react-router"
import { render } from "@testing-library/react"
import type { ReactNode } from "react"

interface RenderRoutesOptions {
  initialPath: string
  routes: (root: AnyRoute) => AnyRoute[]
  withProviders: (app: ReactNode) => ReactNode
}

// A fresh memory router per test, so no navigation state leaks between tests.
export function renderRoutes({ initialPath, routes, withProviders }: RenderRoutesOptions) {
  const rootRoute = createRootRoute({ component: Outlet })
  const router = createRouter({
    routeTree: rootRoute.addChildren(routes(rootRoute)),
    history: createMemoryHistory({ initialEntries: [initialPath] }),
  })
  return { router, ...render(withProviders(<RouterProvider router={router} />)) }
}

export function pageRoute(parent: AnyRoute, path: string, component: RouteComponent) {
  return createRoute({ getParentRoute: () => parent, path, component })
}

export function layoutRoute(parent: AnyRoute, id: string, component: RouteComponent) {
  return createRoute({ getParentRoute: () => parent, id, component })
}
