"use client"

import { ArrowDownLeft, ArrowUpRight, Trash2, Inbox } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import {
  categoryLabel,
  formatDate,
  formatRupiah,
  type Transaction,
} from "@/lib/expenses"
import { cn } from "@/lib/utils"

type TransactionListProps = {
  transactions: Transaction[]
  onDelete: (id: string) => void
}

export function TransactionList({ transactions, onDelete }: TransactionListProps) {
  // Group by date (newest first)
  const groups = transactions.reduce<Record<string, Transaction[]>>((acc, tx) => {
    ;(acc[tx.date] ??= []).push(tx)
    return acc
  }, {})
  const dates = Object.keys(groups).sort((a, b) => (a < b ? 1 : -1))

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-card-foreground">Riwayat Transaksi</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {transactions.length} transaksi tercatat
          </p>
        </div>
      </div>

      {transactions.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center gap-3 py-10 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Inbox className="size-5" />
          </span>
          <div>
            <p className="text-sm font-medium text-foreground">Belum ada transaksi</p>
            <p className="text-sm text-muted-foreground">
              Catatan yang kamu tambahkan akan muncul di sini.
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-5 space-y-6">
          {dates.map((date) => (
            <div key={date}>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {formatDate(date)}
              </p>
              <ul className="space-y-2">
                {groups[date].map((tx) => (
                  <li
                    key={tx.id}
                    className="group flex items-center gap-3 rounded-xl border border-transparent bg-muted/40 p-3 transition-colors hover:border-border hover:bg-muted"
                  >
                    <span
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-full",
                        tx.type === "income"
                          ? "bg-primary/10 text-primary"
                          : "bg-destructive/10 text-destructive",
                      )}
                    >
                      {tx.type === "income" ? (
                        <ArrowDownLeft className="size-4" />
                      ) : (
                        <ArrowUpRight className="size-4" />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="rounded-md text-xs font-normal">
                          {categoryLabel(tx.category)}
                        </Badge>
                      </div>
                      {tx.note && (
                        <p className="mt-0.5 truncate text-sm text-muted-foreground">{tx.note}</p>
                      )}
                    </div>

                    <span
                      className={cn(
                        "shrink-0 font-mono text-sm font-semibold",
                        tx.type === "income" ? "text-primary" : "text-destructive",
                      )}
                    >
                      {tx.type === "income" ? "+" : "-"}
                      {formatRupiah(tx.amount)}
                    </span>

                    <button
                      type="button"
                      onClick={() => onDelete(tx.id)}
                      className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground opacity-0 transition-opacity hover:bg-destructive/10 hover:text-destructive focus-visible:opacity-100 group-hover:opacity-100"
                      aria-label="Hapus transaksi"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
