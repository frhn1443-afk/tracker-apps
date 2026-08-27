"use client"

import { LogIn, LogOut } from "lucide-react"
import type { User } from "@supabase/supabase-js"
import { Button } from "@/components/ui/button"
import { getSupabaseBrowserClient } from "@/lib/supabase"

type AuthButtonProps = {
  user: User | null
  isLoading: boolean
  onAuthError: (message: string) => void
}

export function AuthButton({ user, isLoading, onAuthError }: AuthButtonProps) {
  async function handleSignIn() {
    try {
      const { error } = await getSupabaseBrowserClient().auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin },
      })
      if (error) throw error
    } catch (error) {
      onAuthError(error instanceof Error ? error.message : "Login Google gagal.")
    }
  }

  async function handleSignOut() {
    try {
      const { error } = await getSupabaseBrowserClient().auth.signOut()
      if (error) throw error
    } catch (error) {
      onAuthError(error instanceof Error ? error.message : "Logout gagal.")
    }
  }

  if (isLoading) {
    return <span className="text-sm text-muted-foreground">Memuat sesi...</span>
  }

  if (!user) {
    return (
      <Button type="button" variant="outline" onClick={handleSignIn} className="gap-2">
        <LogIn className="size-4" />
        Masuk dengan Google
      </Button>
    )
  }

  return (
    <div className="flex items-center gap-3">
      <div className="hidden min-w-0 text-right sm:block">
        <p className="truncate text-sm font-medium text-foreground">
          {user.user_metadata.full_name ?? user.email}
        </p>
        {user.email && <p className="truncate text-xs text-muted-foreground">{user.email}</p>}
      </div>
      <Button type="button" variant="outline" onClick={handleSignOut} className="gap-2">
        <LogOut className="size-4" />
        Keluar
      </Button>
    </div>
  )
}
