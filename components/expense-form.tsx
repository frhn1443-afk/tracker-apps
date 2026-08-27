"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { CATEGORIES, type Transaction, type TransactionType } from "@/lib/expenses"
import { cn } from "@/lib/utils"

type ExpenseFormProps = {
  onAdd: (tx: Omit<Transaction, "id">) => Promise<void>
}

function today() {
  return new Date().toISOString().slice(0, 10)
}

export function ExpenseForm({ onAdd }: ExpenseFormProps) {
  const [type, setType] = useState<TransactionType>("expense")
  const [amount, setAmount] = useState("")
  const [category, setCategory] = useState("")
  const [note, setNote] = useState("")
  const [date, setDate] = useState(today())
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const categories = CATEGORIES.filter((c) => c.type === type)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (isSaving) return

    const value = Number(amount)
    if (!value || value <= 0) {
      setError("Masukkan nominal yang valid.")
      return
    }
    if (!category) {
      setError("Pilih kategori terlebih dahulu.")
      return
    }
    setIsSaving(true)
    setError(null)

    try {
      await onAdd({ type, amount: value, category, note: note.trim(), date })
      setAmount("")
      setNote("")
      setCategory("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Transaksi gagal disimpan.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
    >
      <h2 className="text-base font-semibold text-card-foreground">Catat Transaksi</h2>
      <p className="mt-0.5 text-sm text-muted-foreground">
        Tambahkan pemasukan atau pengeluaran harianmu.
      </p>

      {/* Toggle jenis */}
      <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-muted p-1">
        {(["expense", "income"] as TransactionType[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              setType(t)
              setCategory("")
            }}
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              type === t
                ? t === "expense"
                  ? "bg-destructive text-white shadow-sm"
                  : "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
            aria-pressed={type === t}
          >
            {t === "expense" ? "Pengeluaran" : "Pemasukan"}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="amount">Nominal</Label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-muted-foreground">
              Rp
            </span>
            <Input
              id="amount"
              inputMode="numeric"
              placeholder="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ""))}
              className="pl-9 font-mono"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Kategori</Label>
            <Select value={category} onValueChange={(value) => setCategory(value ?? "")}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Pilih kategori" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    {c.label}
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
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="note">Catatan (opsional)</Label>
          <Input
            id="note"
            placeholder="Contoh: makan siang di kantin"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>

        {error && (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        )}

        <Button type="submit" className="w-full gap-2" disabled={isSaving}>
          <Plus className="size-4" />
          {isSaving ? "Menyimpan..." : "Tambah Transaksi"}
        </Button>
      </div>
    </form>
  )
}
