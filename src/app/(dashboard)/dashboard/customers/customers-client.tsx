"use client";

import { useState, useTransition } from "react";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { createCustomer, updateCustomer, deleteCustomer } from "@/actions/customers";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";
import type { Customer, Sale } from "@/generated/prisma";

type CustomerWithSales = Customer & { sales: Sale[] };

export function CustomersClient({ initialCustomers }: { initialCustomers: CustomerWithSales[] }) {
  const [customers, setCustomers] = useState(initialCustomers);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CustomerWithSales | null>(null);
  const [search, setSearch] = useState("");
  const [pending, startTransition] = useTransition();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = editing
        ? await updateCustomer(editing.id, formData)
        : await createCustomer(formData);
      if (result.error) toast.error(result.error);
      else {
        toast.success(editing ? "Customer updated" : "Customer created");
        setOpen(false);
        window.location.reload();
      }
    });
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this customer?")) return;
    startTransition(async () => {
      await deleteCustomer(id);
      setCustomers((c) => c.filter((x) => x.id !== id));
      toast.success("Customer deleted");
    });
  }

  const filtered = customers.filter(
    (c) =>
      !search ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.email?.toLowerCase().includes(search.toLowerCase()) ?? false)
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <Input placeholder="Search customers..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="gradient" onClick={() => { setEditing(null); setOpen(true); }}>
              <Plus className="h-4 w-4" /> Add Customer
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editing ? "Edit Customer" : "New Customer"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <div>
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" name="name" defaultValue={editing?.name} required />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" defaultValue={editing?.email ?? ""} />
                </div>
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" name="phone" defaultValue={editing?.phone ?? ""} />
                </div>
                <div>
                  <Label htmlFor="businessName">Business Name</Label>
                  <Input id="businessName" name="businessName" defaultValue={editing?.businessName ?? ""} />
                </div>
              </div>
              <Button type="submit" variant="gradient" disabled={pending} className="w-full">
                {pending ? "Saving..." : editing ? "Update" : "Create"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((c) => (
          <div key={c.id} className="glass-card p-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold">{c.name}</h3>
                {c.email && <p className="text-xs text-muted">{c.email}</p>}
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" onClick={() => { setEditing(c); setOpen(true); }}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(c.id)}>
                  <Trash2 className="h-4 w-4 text-red-400" />
                </Button>
              </div>
            </div>
            <p className="mt-3 text-lg font-bold neon-text">{formatCurrency(c.totalPurchases)}</p>
            <p className="text-xs text-muted">Loyalty: {c.loyaltyScore.toFixed(0)} · {c.sales.length} recent sales</p>
          </div>
        ))}
      </div>
      {filtered.length === 0 && <p className="text-center text-muted">No customers found</p>}
    </div>
  );
}
