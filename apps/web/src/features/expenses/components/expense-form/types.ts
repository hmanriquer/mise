// The parts of a TanStack Form field a presentational control needs.
export interface ExpenseFieldControl<Value> {
  value: Value
  onChange: (value: Value) => void
  onBlur: () => void
  // Only once the field was touched or the form submitted, so an empty form starts clean.
  errors: Array<{ message?: string } | undefined>
}
