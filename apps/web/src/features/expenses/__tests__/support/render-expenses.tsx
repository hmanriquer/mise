import { onlineManager, QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { type AnyRoute, createRoute, useNavigate } from "@tanstack/react-router"
import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { Expense } from "@workspace/contracts"
import { Toaster } from "@workspace/ui/components/sonner"
import { toast } from "sonner"
import { vi } from "vitest"
import {
  ApiClientProvider,
  ClockProvider,
  createApiClient,
  createDeviceStatusStores,
  DeviceStatusProvider,
  ROUTES,
  SHELL_LAYOUT,
  type ShellLayout,
  ShellLayoutProvider,
} from "@/features/shared"
import type { ExpenseDraft } from "@/features/sync"
import { createFakeNetwork, fixedClock } from "@/test/fakes"
import { renderRoutes } from "@/test/render-routes"
import { EXPENSES_COPY } from "../../constants/copy"
import {
  type ExpenseRecorder,
  ExpenseRecorderProvider,
} from "../../providers/expense-recorder-provider"
import { ExpensesSection } from "../../sections/expenses-section"
import { expensesSearchSchema } from "../../types/expenses-search"
import { NOW } from "./expense-fixtures"
import { createFakeExpensesApi } from "./fake-expenses-api"

function buildRoutes(root: AnyRoute): AnyRoute[] {
  const expensesRoute = createRoute({
    getParentRoute: () => root,
    path: ROUTES.expenses,
    validateSearch: expensesSearchSchema,
    component: function ExpensesPage() {
      const navigate = useNavigate()
      return (
        <ExpensesSection
          search={expensesRoute.useSearch()}
          onSearchChange={(search) => navigate({ to: ROUTES.expenses, search })}
        />
      )
    },
  })
  return [expensesRoute]
}

interface RenderExpensesOptions {
  expenses?: Expense[]
  online?: boolean
  layout?: ShellLayout
  recordExpense?: ExpenseRecorder["enqueueExpense"]
}

// The real Gastos screen on Friday 2026-11-20, against an in-memory API through the real Ky
// client, with a fake outbox. Every call starts from a fresh query cache and stores.
export function renderExpenses(options: RenderExpensesOptions = {}) {
  // Sonner and TanStack Query's online flag live at module level: start every test clean.
  toast.dismiss()
  onlineManager.setOnline(true)
  const api = createFakeExpensesApi(options.expenses ?? [])
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const recorder = {
    enqueueExpense: vi.fn<(draft: ExpenseDraft) => Promise<unknown>>(
      options.recordExpense ?? (async () => undefined),
    ),
  }
  const client = createApiClient({
    onSessionExpired: vi.fn(),
    fetch: api.fetch as typeof globalThis.fetch,
  })
  const rendered = renderRoutes({
    initialPath: ROUTES.expenses,
    routes: buildRoutes,
    withProviders: (app) => (
      <QueryClientProvider client={queryClient}>
        <ApiClientProvider value={client}>
          <DeviceStatusProvider
            stores={createDeviceStatusStores()}
            network={createFakeNetwork(options.online ?? true)}
          >
            <ClockProvider value={fixedClock(NOW)}>
              <ShellLayoutProvider value={options.layout ?? SHELL_LAYOUT.pc}>
                <ExpenseRecorderProvider value={recorder}>
                  <Toaster />
                  {app}
                </ExpenseRecorderProvider>
              </ShellLayoutProvider>
            </ClockProvider>
          </DeviceStatusProvider>
        </ApiClientProvider>
      </QueryClientProvider>
    ),
  })
  return { ...rendered, api, recorder, user: userEvent.setup() }
}

export function registerButton() {
  return screen.findByRole("button", { name: EXPENSES_COPY.register })
}

export function rowActions(description: string) {
  return screen.findByRole("button", { name: EXPENSES_COPY.table.rowActions(description) })
}
