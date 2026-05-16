import { getExpenses } from "@/actions/expenses";
import { ExpensesClient } from "./expenses-client";

export default async function ExpensesPage() {
  const { expenses, total } = await getExpenses({ pageSize: 50 });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Expenses</h1>
        <p className="text-muted">Track operational costs and vendors</p>
      </div>
      <ExpensesClient initialExpenses={expenses} total={total} />
    </div>
  );
}
