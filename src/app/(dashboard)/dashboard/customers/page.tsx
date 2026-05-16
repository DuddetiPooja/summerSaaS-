import { getCustomers } from "@/actions/customers";
import { CustomersClient } from "./customers-client";

export default async function CustomersPage() {
  const customers = await getCustomers();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Customers</h1>
        <p className="text-muted">Manage customer relationships and loyalty</p>
      </div>
      <CustomersClient initialCustomers={customers} />
    </div>
  );
}
