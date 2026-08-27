export type TransactionType = "income" | "expense"

export type Category = {
  value: string
  label: string
  type: TransactionType
}

export type Transaction = {
  id: string
  type: TransactionType
  amount: number
  category: string
  note: string
  date: string // yyyy-mm-dd
}

export const CATEGORIES: Category[] = [
  { value: "gaji", label: "Gaji", type: "income" },
  { value: "bonus", label: "Bonus", type: "income" },
  { value: "investasi", label: "Investasi", type: "income" },
  { value: "lainnya-masuk", label: "Pemasukan Lain", type: "income" },
  { value: "makanan", label: "Makanan & Minuman", type: "expense" },
  { value: "transport", label: "Transportasi", type: "expense" },
  { value: "belanja", label: "Belanja", type: "expense" },
  { value: "tagihan", label: "Tagihan", type: "expense" },
  { value: "hiburan", label: "Hiburan", type: "expense" },
  { value: "kesehatan", label: "Kesehatan", type: "expense" },
  { value: "lainnya-keluar", label: "Pengeluaran Lain", type: "expense" },
]

export function categoryLabel(value: string): string {
  return CATEGORIES.find((c) => c.value === value)?.label ?? value
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date + "T00:00:00"))
}
