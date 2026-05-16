"use client";

import { useState, useTransition } from "react";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { createSale, updateSale, deleteSale } from "@/actions/sales";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";
import type { Sale, Customer } from "@/generated/prisma";
import { format } from "date-fns";

type SaleWithCustomer = Sale & { customer: Customer | null };

export function SalesClient({
  initialSales,
  total,
  customers,
}: {
  initialSales: SaleWithCustomer[];
  total: number;
  customers: Customer[];
}) {
  const [sales, setSales] = useState(initialSales);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SaleWithCustomer | null>(null);
  const [search, setSearch] = useState("");
  const [pending, startTransition] = useTransition();

  function openCreate() {
    setEditing(null);
    setOpen(true);
  }

  function openEdit(sale: SaleWithCustomer) {
    setEditing(sale);
    setOpen(true);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = editing
        ? await updateSale(editing.id, formData)
        : await createSale(formData);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(editing ? "Sale updated" : "Sale created");
        setOpen(false);
        window.location.reload();
      }
    });
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this sale?")) return;
    startTransition(async () => {
      await deleteSale(id);
      setSales((s) => s.filter((x) => x.id !== id));
      toast.success("Sale deleted");
    });
  }

  const filtered = sales.filter(
    (s) =>
      !search ||
      s.productName.toLowerCase().includes(search.toLowerCase()) ||
      (s.customerName?.toLowerCase().includes(search.toLowerCase()) ?? false)
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <Input
            placeholder="Search sales..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="gradient" onClick={openCreate}>
              <Plus className="h-4 w-4" /> Add Sale
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editing ? "Edit Sale" : "New Sale"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="productName">Product</Label>
                  <Input id="productName" name="productName" defaultValue={editing?.productName} required />
                </div>
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Input id="category" name="category" defaultValue={editing?.category} required />
                </div>
                <div>
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input id="quantity" name="quantity" type="number" defaultValue={editing?.quantity ?? 1} required />
                </div>
                <div>
                  <Label htmlFor="amount">Amount (₹)</Label>
                  <Input id="amount" name="amount" type="number" defaultValue={editing?.amount} required />
                </div>
                <div>
                  <Label htmlFor="paymentStatus">Payment Status</Label>
                  <select
                    id="paymentStatus"
                    name="paymentStatus"
                    defaultValue={editing?.paymentStatus ?? "PAID"}
                    className="w-full rounded-xl border border-card-border bg-transparent px-3 py-2 text-sm"
                  >
                    {["PAID", "PENDING", "OVERDUE", "PARTIAL"].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label htmlFor="paymentMethod">Payment Method</Label>
                  <select
                    id="paymentMethod"
                    name="paymentMethod"
                    defaultValue={editing?.paymentMethod ?? "CASH"}
                    className="w-full rounded-xl border border-card-border bg-transparent px-3 py-2 text-sm"
                  >
                    {["CASH", "CARD", "UPI", "BANK_TRANSFER", "CHEQUE", "OTHER"].map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    name="date"
                    type="date"
                    defaultValue={editing ? format(new Date(editing.date), "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd")}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="customerId">Customer</Label>
                  <select
                    id="customerId"
                    name="customerId"
                    defaultValue={editing?.customerId ?? ""}
                    className="w-full rounded-xl border border-card-border bg-transparent px-3 py-2 text-sm"
                  >
                    <option value="">None</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="customerName">Customer Name (if no link)</Label>
                  <Input id="customerName" name="customerName" defaultValue={editing?.customerName ?? ""} />
                </div>
              </div>
              <Button type="submit" variant="gradient" disabled={pending} className="w-full">
                {pending ? "Saving..." : editing ? "Update Sale" : "Create Sale"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="glass-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-card-border text-left text-muted">
              <th className="p-3">Product</th>
              <th className="p-3">Category</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Date</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((sale) => (
              <tr key={sale.id} className="border-b border-card-border/50 hover:bg-white/5">
                <td className="p-3 font-medium">{sale.productName}</td>
                <td className="p-3">{sale.category}</td>
                <td className="p-3">{formatCurrency(sale.amount)}</td>
                <td className="p-3">{format(new Date(sale.date), "dd MMM yyyy")}</td>
                <td className="p-3">{sale.paymentStatus}</td>
                <td className="p-3">
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(sale)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(sale.id)}>
                      <Trash2 className="h-4 w-4 text-red-400" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="p-6 text-center text-muted">No sales found</p>
        )}
      </div>
      <p className="text-xs text-muted">{total} total records</p>
    </div>
  );
}
