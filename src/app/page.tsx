import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { CheckCircle, Bell, BarChart3, Shield } from "lucide-react";

const features = [
  {
    icon: BarChart3,
    title: "Visualisasi Pengeluaran",
    desc: "Lihat total bulanan & proyeksi tahunan dalam sekali pandang.",
  },
  {
    icon: Bell,
    title: "Notifikasi Otomatis",
    desc: "Terima pengingat 3 hari sebelum tagihan jatuh tempo.",
  },
  {
    icon: Shield,
    title: "Data Aman & Terenkripsi",
    desc: "Dibangun di atas Supabase dengan Row Level Security.",
  },
];

const pricingTiers = [
  {
    name: "Gratis",
    price: "Rp 0",
    period: "selamanya",
    features: ["Lacak hingga 5 langganan", "Notifikasi email", "Dashboard dasar"],
    cta: "Mulai Gratis",
    highlighted: false,
  },
  {
    name: "Premium",
    price: "Rp 29.000",
    period: "/ bulan",
    features: [
      "Langganan tidak terbatas",
      "Notifikasi WhatsApp & Telegram",
      "Analitik lanjutan",
      "Prioritas dukungan",
    ],
    cta: "Upgrade Sekarang",
    highlighted: true,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/95 backdrop-blur">
        <div className="container mx-auto flex h-14 max-w-screen-md items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <span className="text-xs font-bold">ST</span>
            </div>
            <span className="font-semibold text-sm">SubTrack</span>
          </div>
          <Link href="/login" className={cn(buttonVariants({ size: "sm" }))}>
            Masuk
          </Link>
        </div>
      </header>

      <main className="container mx-auto max-w-screen-md px-4">
        {/* Hero */}
        <section className="py-20 text-center space-y-6">
          <Badge variant="secondary" className="text-xs">
            Gratis untuk 5 langganan pertama
          </Badge>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Stop{" "}
            <span className="bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent">
              Kebocoran Saldo
            </span>
            <br />
            Mulai Sekarang
          </h1>
          <p className="text-muted-foreground text-base sm:text-lg max-w-md mx-auto">
            Lacak semua langganan digital kamu — Netflix, Spotify, iCloud, dan lainnya —
            dalam satu dasbor yang bersih dan sederhana.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/login" className={cn(buttonVariants({ size: "lg" }))}>
              Mulai Gratis — Tanpa Kartu Kredit
            </Link>
            <Link href="/dashboard" className={cn(buttonVariants({ size: "lg", variant: "outline" }))}>
              Lihat Demo
            </Link>
          </div>
        </section>

        {/* How it works */}
        <section className="py-16 space-y-10">
          <h2 className="text-2xl font-bold text-center">Cara Kerja</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="rounded-xl border border-border bg-card p-6 space-y-3"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold text-sm">{title}</h3>
                <p className="text-muted-foreground text-xs leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section className="py-16 space-y-10">
          <h2 className="text-2xl font-bold text-center">Harga Transparan</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {pricingTiers.map(({ name, price, period, features: tierFeatures, cta, highlighted }) => (
              <div
                key={name}
                className={`rounded-xl border p-6 space-y-5 ${
                  highlighted
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "border-border bg-card"
                }`}
              >
                {highlighted && (
                  <Badge className="text-xs">Paling Populer</Badge>
                )}
                <div>
                  <h3 className="text-lg font-bold">{name}</h3>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-2xl font-extrabold">{price}</span>
                    <span className="text-muted-foreground text-sm">{period}</span>
                  </div>
                </div>
                <ul className="space-y-2">
                  {tierFeatures.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-primary flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/login"
                  className={cn(
                    buttonVariants({ variant: highlighted ? "default" : "outline" }),
                    "w-full justify-center"
                  )}
                >
                  {cta}
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Footer CTA */}
        <section className="py-16 text-center space-y-4 border-t border-border">
          <h2 className="text-xl font-bold">Siap kendalikan keuanganmu?</h2>
          <Link href="/login" className={cn(buttonVariants({ size: "lg" }))}>
            Daftar Gratis Sekarang
          </Link>
          <p className="text-xs text-muted-foreground">
            Tidak perlu kartu kredit. Gratis selamanya untuk tier dasar.
          </p>
        </section>
      </main>
    </div>
  );
}
