"use client"

import { useEffect, useMemo, useState } from "react"
import { Wallet } from "lucide-react"
import type { SupabaseClient, User } from "@supabase/supabase-js"
import { AuthButton } from "@/components/auth-button"
import { ExpenseForm } from "@/components/expense-form"
import { Summary } from "@/components/summary"
import { TransactionList } from "@/components/transaction-list"
import type { Transaction } from "@/lib/expenses"
import { getSupabaseBrowserClient } from "@/lib/supabase"

const SAMPLE: Transaction[] = [
  { id: "1", type: "income", amount: 5000000, category: "gaji", note: "Gaji bulanan", date: new Date().toISOString().slice(0, 10) },
  { id: "2", type: "expense", amount: 35000, category: "makanan", note: "Makan siang", date: new Date().toISOString().slice(0, 10) },
  { id: "3", type: "expense", amount: 20000, category: "transport", note: "Ongkos ojek online", date: new Date().toISOString().slice(0, 10) },
]

export function ExpenseTracker() {
  const [transactions, setTransactions] = useState<Transaction[]>(SAMPLE)
  const [user, setUser] = useState<User | null>(null)
  const [isAuthLoading, setIsAuthLoading] = useState(true)
  const [authError, setAuthError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true
    let supabase: SupabaseClient

    try {
      supabase = getSupabaseBrowserClient()
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Konfigurasi Supabase tidak valid.")
      setIsAuthLoading(false)
      return () => {
        isMounted = false
      }
    }

    async function loadTransactions(userId: string) {
      const { data, error } = await supabase
        .from("transactions")
        .select("id, type, amount, category, note, date")
        .eq("user_id", userId)
        .order("date", { ascending: false })

      if (error) throw error
      if (isMounted) setTransactions((data ?? []) as Transaction[])
    }

    supabase.auth.getSession().then(async ({ data, error }) => {
      if (error) {
        if (isMounted) setAuthError(error.message)
      } else if (data.session) {
        if (isMounted) {
          setUser(data.session.user)
          setAuthError(null)
        }
        try {
          await loadTransactions(data.session.user.id)
        } catch (loadError) {
          if (isMounted) {
            setAuthError(
              loadError instanceof Error
                ? `Transaksi gagal dimuat: ${loadError.message}`
                : "Transaksi gagal dimuat.",
            )
          }
        }
      }
      if (isMounted) setIsAuthLoading(false)
    })

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return
      setUser(session?.user ?? null)
      if (!session) setTransactions(SAMPLE)
    })

    return () => {
      isMounted = false
      authListener.subscription.unsubscribe()
    }
  }, [])

  const { income, expense } = useMemo(() => {
    return transactions.reduce(
      (acc, tx) => {
        if (tx.type === "income") acc.income += tx.amount
        else acc.expense += tx.amount
        return acc
      },
      { income: 0, expense: 0 },
    )
  }, [transactions])

  async function addTransaction(tx: Omit<Transaction, "id">) {
    if (!user) throw new Error("Silakan masuk dengan Google terlebih dahulu.")

    const { data, error } = await getSupabaseBrowserClient()
      .from("transactions")
      .insert(tx)
      .select("id, type, amount, category, note, date")
      .single()

    if (error) throw new Error(`Transaksi gagal disimpan: ${error.message}`)

    setTransactions((prev) => [data as Transaction, ...prev])
  }

  function deleteTransaction(id: string) {
    setTransactions((prev) => prev.filter((t) => t.id !== id))
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <header className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Wallet className="size-5" />
          </span>
          <div className="min-w-0">
            <h1 className="text-xl font-semibold tracking-tight text-foreground text-balance">
              Catatan Keuangan Harian
            </h1>
            <p className="text-sm text-muted-foreground">
              Kelola pemasukan dan pengeluaran dengan rapi
            </p>
          </div>
        </div>
        <AuthButton
          user={user}
          isLoading={isAuthLoading}
          onAuthError={setAuthError}
        />
      </header>

      {authError && (
        <p className="mt-4 text-sm text-destructive" role="alert">
          {authError}
        </p>
      )}

      <div className="mt-8">
        <Summary income={income} expense={expense} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <ExpenseForm onAdd={addTransaction} />
        </div>
        <div className="lg:col-span-3">
          <TransactionList transactions={transactions} onDelete={deleteTransaction} />
        </div>
      </div>
    </main>
  )
}
