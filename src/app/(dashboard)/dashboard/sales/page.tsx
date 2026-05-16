import { getSales } from "@/actions/sales";
import { getCustomers } from "@/actions/customers";
import { SalesClient } from "./sales-client";

export default async function SalesPage() {
  const [{ sales, total }, customers] = await Promise.all([
    getSales({ pageSize: 50 }),
    getCustomers(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Sales</h1>
        <p className="text-muted">Manage product sales and revenue</p>
      </div>
      <SalesClient initialSales={sales} total={total} customers={customers} />
    </div>
  );
}
