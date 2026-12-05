import Link from "next/link";
import { getTranslations } from "next-intl/server";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default async function Home() {
  const t = await getTranslations("Home");

  const recommendations = [
    { key: "ready", className: "bg-emerald-100 text-emerald-900" },
    { key: "readyIn6Months", className: "bg-amber-100 text-amber-900" },
    { key: "notYet", className: "bg-slate-200 text-slate-900" },
  ] as const;

  return (
    <div className="mx-auto flex min-h-screen max-w-3xl flex-col px-6 py-8">
      <header className="flex items-center justify-between">
        <span className="rounded-full border border-black/10 px-3 py-1 text-xs dark:border-white/20">
          {t("badge")}
        </span>
        <LanguageSwitcher />
      </header>

      <main className="flex flex-1 flex-col justify-center gap-6 text-start">
        <h1 className="text-4xl font-bold">{t("title")}</h1>
        <p className="text-lg opacity-80">{t("tagline")}</p>

        <section>
          <h2 className="mb-3 text-sm font-medium uppercase opacity-60">
            {t("recommendationsTitle")}
          </h2>
          <ul className="flex flex-wrap gap-2">
            {recommendations.map(({ key, className }) => (
              <li key={key} className={`rounded-md px-3 py-1 text-sm ${className}`}>
                {t(key)}
              </li>
            ))}
          </ul>
        </section>

        <p className="border-s-4 border-foreground/30 ps-4 text-sm opacity-80">
          {t("humanDecides")}
        </p>

        <Link
          href="/login"
          className="self-start rounded-md bg-foreground px-4 py-2 font-medium text-background"
        >
          {t("signIn")}
        </Link>
      </main>
    </div>
  );
}
