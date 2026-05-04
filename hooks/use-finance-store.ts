"use client";

import { startTransition, useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "duitku-v1";

export type TransactionType = "income" | "expense";

export type Transaction = {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  date: string;
};

type StoredShape = { transactions: Transaction[] };

function generateId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

export type AddTransactionInput = Omit<Transaction, "id"> & { id?: string };

export function useFinanceStore() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    startTransition(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as StoredShape;
          if (parsed?.transactions && Array.isArray(parsed.transactions)) {
            setTransactions(parsed.transactions);
          }
        }
      } catch {
        // ignore corrupt storage
      }
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ transactions } satisfies StoredShape)
      );
    } catch {
      // quota / private mode
    }
  }, [transactions, hydrated]);

  const addTransaction = useCallback((data: AddTransactionInput) => {
    const tx: Transaction = {
      id: data.id ?? generateId(),
      type: data.type,
      amount: Math.abs(Number(data.amount)) || 0,
      category: (data.category?.trim() || "Lainnya").slice(0, 120),
      date: data.date,
    };
    setTransactions((prev) => [tx, ...prev]);
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const getSummary = useCallback(() => {
    let totalIncome = 0;
    let totalExpense = 0;
    for (const t of transactions) {
      if (t.type === "income") totalIncome += t.amount;
      else totalExpense += t.amount;
    }
    return { totalIncome, totalExpense };
  }, [transactions]);

  const getBalance = useCallback(() => {
    const { totalIncome, totalExpense } = getSummary();
    return totalIncome - totalExpense;
  }, [getSummary]);

  const formatRupiah = useCallback((n: number) => {
    const formatted = new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(n);
    return formatted.replace(/\s/g, " ").trim();
  }, []);

  return {
    transactions,
    hydrated,
    addTransaction,
    deleteTransaction,
    getBalance,
    getSummary,
    formatRupiah,
  };
}
