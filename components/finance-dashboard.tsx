"use client";

import { Trash2 } from "lucide-react";
import * as React from "react";
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  type TransactionType,
  useFinanceStore,
} from "@/hooks/use-finance-store";

const CATEGORY_OPTIONS = [
  "Makanan",
  "Transport",
  "Tagihan",
  "Hiburan",
  "Gaji",
  "Bonus",
  "Usaha",
  "Lainnya",
] as const;

const CHART_COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#a855f7",
  "#d946ef",
  "#ec4899",
  "#f43f5e",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#14b8a6",
];

function todayISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function FinanceDashboard() {
  const {
    transactions,
    hydrated,
    addTransaction,
    deleteTransaction,
    getSummary,
    formatRupiah,
  } = useFinanceStore();

  const [tab, setTab] = React.useState<TransactionType>("expense");
  const [amount, setAmount] = React.useState("");
  const [category, setCategory] = React.useState<string>(CATEGORY_OPTIONS[0]);
  const [date, setDate] = React.useState(todayISO);

  const summary = getSummary();
  const balance = summary.totalIncome - summary.totalExpense;

  const expenseChartData = React.useMemo(() => {
    const map = new Map<string, number>();
    for (const t of transactions) {
      if (t.type !== "expense") continue;
      map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
    }
    return [...map.entries()].map(([name, value]) => ({ name, value }));
  }, [transactions]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const raw = amount.replace(/\./g, "").replace(/,/g, ".");
    const num = Number.parseFloat(raw);
    if (!Number.isFinite(num) || num <= 0) return;

    addTransaction({
      type: tab,
      amount: num,
      category,
      date,
    });
    setAmount("");
    setCategory(CATEGORY_OPTIONS[0]);
    setDate(todayISO());
  }

  function renderTransactionFields() {
    return (
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="amount">Nominal (Rp)</Label>
          <Input
            id="amount"
            inputMode="decimal"
            placeholder="50000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <Label>Kategori</Label>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Pilih kategori" />
            </SelectTrigger>
            <SelectContent>
              {CATEGORY_OPTIONS.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="date">Tanggal</Label>
          <Input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>
      </div>
    );
  }

  return (
    <main className="mx-auto min-h-svh max-w-5xl px-4 py-8 pb-16">
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Duitku
          </h1>
          <p className="text-muted-foreground">
            Catat pemasukan dan pengeluaran — data tersimpan di perangkat Anda.
          </p>
        </div>
        <div className="flex justify-end sm:pt-1">
          <ThemeToggle />
        </div>
      </header>

      <div className="space-y-8">
        <Card className="border-0 bg-slate-900 text-white shadow-xl">
          <CardHeader className="pb-2">
            <CardDescription className="text-slate-400">
              Saldo saat ini
            </CardDescription>
            <CardTitle className="text-3xl font-bold tabular-nums text-white sm:text-4xl">
              {!hydrated ? "…" : formatRupiah(balance)}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-6 text-sm">
            <div>
              <p className="text-slate-400">Pemasukan</p>
              <p className="text-lg font-semibold tabular-nums text-emerald-400">
                {!hydrated ? "…" : formatRupiah(summary.totalIncome)}
              </p>
            </div>
            <div>
              <p className="text-slate-400">Pengeluaran</p>
              <p className="text-lg font-semibold tabular-nums text-red-400">
                {!hydrated ? "…" : formatRupiah(summary.totalExpense)}
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Tambah transaksi</CardTitle>
              <CardDescription>
                Pilih jenis, isi nominal dan kategori, lalu simpan.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <Tabs
                  value={tab}
                  onValueChange={(v) => setTab(v as TransactionType)}
                >
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="expense">Pengeluaran</TabsTrigger>
                    <TabsTrigger value="income">Pemasukan</TabsTrigger>
                  </TabsList>
                  <TabsContent value="expense" className="mt-4">
                    {renderTransactionFields()}
                  </TabsContent>
                  <TabsContent value="income" className="mt-4">
                    {renderTransactionFields()}
                  </TabsContent>
                </Tabs>

                <Button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 dark:bg-violet-600 dark:hover:bg-violet-700"
                  disabled={!hydrated}
                >
                  Simpan transaksi
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="flex flex-col">
            <CardHeader>
              <CardTitle>Distribusi pengeluaran</CardTitle>
              <CardDescription>
                Proporsi per kategori (hanya pengeluaran).
              </CardDescription>
            </CardHeader>
            <CardContent className="flex min-h-[280px] flex-1 flex-col">
              {!hydrated ? (
                <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
                  Memuat grafik…
                </div>
              ) : expenseChartData.length === 0 ? (
                <div className="flex flex-1 items-center justify-center text-center text-sm text-muted-foreground">
                  Belum ada data pengeluaran. Tambah transaksi untuk melihat
                  diagram.
                </div>
              ) : (
                <div className="h-[280px] w-full min-w-0 flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={expenseChartData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={56}
                        outerRadius={88}
                        paddingAngle={2}
                      >
                        {expenseChartData.map((_, i) => (
                          <Cell
                            key={i}
                            fill={CHART_COLORS[i % CHART_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value) =>
                          formatRupiah(
                            typeof value === "number" ? value : Number(value)
                          )
                        }
                        contentStyle={{
                          borderRadius: "8px",
                          border: "1px solid var(--border)",
                          background: "var(--popover)",
                          color: "var(--popover-foreground)",
                        }}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Riwayat transaksi</CardTitle>
            <CardDescription>
              Urutan terbaru di atas. Hapus baris jika salah input.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!hydrated ? (
              <p className="text-sm text-muted-foreground">Memuat data…</p>
            ) : transactions.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Belum ada transaksi.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>Jenis</TableHead>
                    <TableHead>Kategori</TableHead>
                    <TableHead className="text-right">Nominal</TableHead>
                    <TableHead className="w-[72px]" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell className="whitespace-nowrap tabular-nums">
                        {t.date}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            t.type === "income" ? "income" : "expense"
                          }
                        >
                          {t.type === "income" ? "Pemasukan" : "Pengeluaran"}
                        </Badge>
                      </TableCell>
                      <TableCell>{t.category}</TableCell>
                      <TableCell
                        className={`text-right font-medium tabular-nums ${
                          t.type === "income"
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-red-600 dark:text-red-400"
                        }`}
                      >
                        {t.type === "income" ? "+" : "−"}
                        {formatRupiah(t.amount)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="text-muted-foreground hover:text-destructive"
                          onClick={() => deleteTransaction(t.id)}
                          aria-label="Hapus transaksi"
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
