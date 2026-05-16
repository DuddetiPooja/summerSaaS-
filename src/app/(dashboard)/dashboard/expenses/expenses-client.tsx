"use client";

import { useState, useTransition } from "react";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { createExpense, updateExpense, deleteExpense } from "@/actions/expenses";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";
import type { Expense } from "@/generated/prisma";
import { format } from "date-fns";

export function ExpensesClient({
  initialExpenses,
  total,
}: {
  initialExpenses: Expense[];
  total: number;
}) {
  const [expenses, setExpenses] = useState(initialExpenses);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [search, setSearch] = useState("");
  const [pending, startTransition] = useTransition();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = editing
        ? await updateExpense(editing.id, formData)
        : await createExpense(formData);
      if (result.error) toast.error(result.error);
      else {
        toast.success(editing ? "Expense updated" : "Expense created");
        setOpen(false);
        window.location.reload();
      }
    });
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this expense?")) return;
    startTransition(async () => {
      await deleteExpense(id);
      setExpenses((e) => e.filter((x) => x.id !== id));
      toast.success("Expense deleted");
    });
  }

  const filtered = expenses.filter(
    (e) =>
      !search ||
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <Input placeholder="Search expenses..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="gradient" onClick={() => { setEditing(null); setOpen(true); }}>
              <Plus className="h-4 w-4" /> Add Expense
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editing ? "Edit Expense" : "New Expense"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" name="title" defaultValue={editing?.title} required />
                </div>
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Input id="category" name="category" defaultValue={editing?.category} required />
                </div>
                <div>
                  <Label htmlFor="amount">Amount (₹)</Label>
                  <Input id="amount" name="amount" type="number" defaultValue={editing?.amount} required />
                </div>
                <div>
                  <Label htmlFor="vendor">Vendor</Label>
                  <Input id="vendor" name="vendor" defaultValue={editing?.vendor ?? ""} />
                </div>
                <div>
                  <Label htmlFor="paymentMethod">Payment Method</Label>
                  <select id="paymentMethod" name="paymentMethod" defaultValue={editing?.paymentMethod ?? "CASH"} className="w-full rounded-xl border border-card-border bg-transparent px-3 py-2 text-sm">
                    {["CASH", "CARD", "UPI", "BANK_TRANSFER", "CHEQUE", "OTHER"].map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label htmlFor="date">Date</Label>
                  <Input id="date" name="date" type="date" defaultValue={editing ? format(new Date(editing.date), "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd")} required />
                </div>
              </div>
              <Button type="submit" variant="gradient" disabled={pending} className="w-full">
                {pending ? "Saving..." : editing ? "Update" : "Create"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="glass-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-card-border text-left text-muted">
              <th className="p-3">Title</th>
              <th className="p-3">Category</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Date</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((exp) => (
              <tr key={exp.id} className="border-b border-card-border/50 hover:bg-white/5">
                <td className="p-3 font-medium">{exp.title}</td>
                <td className="p-3">{exp.category}</td>
                <td className="p-3">{formatCurrency(exp.amount)}</td>
                <td className="p-3">{format(new Date(exp.date), "dd MMM yyyy")}</td>
                <td className="p-3">
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => { setEditing(exp); setOpen(true); }}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(exp.id)}>
                      <Trash2 className="h-4 w-4 text-red-400" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted">{total} total records</p>
    </div>
  );
}
