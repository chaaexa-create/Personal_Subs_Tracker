import { AlertCircle, CheckCircle2 } from "lucide-react";
import { LoginForm } from "./login-form";

interface LoginPageProps {
  searchParams: Promise<{ error?: string; message?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { error, message } = await searchParams;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm space-y-8">

        {/* Logo + tagline */}
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg">
            <span className="text-2xl font-bold">ST</span>
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">SubTrack</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Stop kebocoran saldo. Mulai lacak sekarang.
            </p>
          </div>
        </div>

        {/* Feedback banners */}
        {error && (
          <div className="flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{decodeURIComponent(error)}</p>
          </div>
        )}
        {message && !error && (
          <div className="flex items-start gap-3 rounded-lg border border-green-500/40 bg-green-500/10 px-4 py-3 text-sm text-green-400">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{decodeURIComponent(message)}</p>
          </div>
        )}

        {/* Auth card */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-lg space-y-5">
          <div className="space-y-1 text-center">
            <h2 className="text-base font-semibold">Masuk ke akun kamu</h2>
            <p className="text-xs text-muted-foreground">
              Gratis selamanya untuk 5 langganan pertama
            </p>
          </div>

          <LoginForm />

          <p className="text-center text-xs text-muted-foreground leading-relaxed">
            Dengan masuk, kamu menyetujui{" "}
            <span className="underline underline-offset-2 cursor-pointer hover:text-foreground transition-colors">
              Syarat & Ketentuan
            </span>{" "}
            dan{" "}
            <span className="underline underline-offset-2 cursor-pointer hover:text-foreground transition-colors">
              Kebijakan Privasi
            </span>{" "}
            kami.
          </p>
        </div>

        {/* Feature highlights */}
        <ul className="grid grid-cols-1 gap-1.5 text-xs text-muted-foreground">
          {[
            "Lacak Netflix, Spotify, iCloud & lainnya",
            "Notifikasi jatuh tempo otomatis",
            "Data aman dengan enkripsi Supabase RLS",
          ].map((feat) => (
            <li key={feat} className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-green-400" />
              {feat}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
