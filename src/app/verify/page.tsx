import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Search, ShieldCheck } from "lucide-react";
import { ThemeToggle } from "@/components/loyerclair/theme-toggle";

export default function VerifyIndexPage({
  searchParams,
}: {
  searchParams?: { code?: string };
}) {
  const code = searchParams?.code?.trim();
  if (code) redirect(`/verify/${encodeURIComponent(code)}`);

  return (
    <main className="mx-auto min-h-dvh w-full max-w-2xl px-4 py-6 sm:px-6">
      <header className="mb-10 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-bold text-mut hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" /> Retour à l’accueil
        </Link>
        <ThemeToggle />
      </header>

      <section className="rounded-3xl border border-line bg-card p-6 shadow-xl sm:p-10">
        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-pri/15 text-pri">
          <ShieldCheck className="h-7 w-7" />
        </div>
        <p className="text-sm font-bold uppercase tracking-[.16em] text-pri">
          Vérification officielle
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold">
          Vérifier une quittance
        </h1>
        <p className="mt-3 max-w-lg text-sm leading-6 text-mut">
          Saisissez le code indiqué sur la quittance pour vérifier son authenticité.
        </p>

        <form
          action="/verify"
          method="get"
          className="mt-7 flex flex-col gap-3 sm:flex-row"
        >
          <label className="sr-only" htmlFor="receipt-code">
            Code de vérification
          </label>
          <input
            id="receipt-code"
            name="code"
            required
            placeholder="Ex. LC-2026-0412"
            className="min-h-12 flex-1 rounded-2xl border border-line bg-bg px-4 text-ink outline-none transition placeholder:text-mut/70 focus:border-pri focus:ring-2 focus:ring-pri/20"
          />
          <button
            type="submit"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-pri px-5 font-bold text-onp transition hover:brightness-110"
          >
            <Search className="h-4 w-4" /> Vérifier
          </button>
        </form>
      </section>
    </main>
  );
}
