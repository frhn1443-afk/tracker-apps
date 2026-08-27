import { ArrowDownLeft, ArrowUpRight, Wallet } from "lucide-react"
import { formatRupiah } from "@/lib/expenses"
import { cn } from "@/lib/utils"

type SummaryProps = {
  income: number
  expense: number
}

export function Summary({ income, expense }: SummaryProps) {
  const balance = income - expense

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {/* Saldo */}
      <div className="rounded-2xl bg-primary p-5 text-primary-foreground shadow-sm sm:col-span-1">
        <div className="flex items-center gap-2 text-primary-foreground/80">
          <Wallet className="size-4" />
          <span className="text-sm font-medium">Saldo</span>
        </div>
        <p className="mt-3 font-mono text-2xl font-semibold tracking-tight text-balance">
          {formatRupiah(balance)}
        </p>
        <p className="mt-1 text-xs text-primary-foreground/70">Sisa keuangan kamu saat ini</p>
      </div>

      <StatCard
        label="Pemasukan"
        value={income}
        icon={<ArrowDownLeft className="size-4" />}
        tone="income"
      />
      <StatCard
        label="Pengeluaran"
        value={expense}
        icon={<ArrowUpRight className="size-4" />}
        tone="expense"
      />
    </div>
  )
}

function StatCard({
  label,
  value,
  icon,
  tone,
}: {
  label: string
  value: number
  icon: React.ReactNode
  tone: "income" | "expense"
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center gap-2 text-muted-foreground">
        <span
          className={cn(
            "flex size-7 items-center justify-center rounded-full",
            tone === "income"
              ? "bg-primary/10 text-primary"
              : "bg-destructive/10 text-destructive",
          )}
        >
          {icon}
        </span>
        <span className="text-sm font-medium text-foreground">{label}</span>
      </div>
      <p className="mt-3 font-mono text-xl font-semibold tracking-tight text-card-foreground text-balance">
        {formatRupiah(value)}
      </p>
    </div>
  )
}
