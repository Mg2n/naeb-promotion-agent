import { getLocale, getTranslations } from "next-intl/server";
import { setLocale } from "@/i18n/actions";
import { locales } from "@/i18n/config";

export default async function LanguageSwitcher() {
  const t = await getTranslations("LanguageSwitcher");
  const current = await getLocale();

  return (
    <form action={setLocale} className="flex items-center gap-2 text-sm">
      <span className="sr-only">{t("label")}</span>
      {locales.map((locale) => (
        <button
          key={locale}
          type="submit"
          name="locale"
          value={locale}
          aria-pressed={locale === current}
          className="rounded-md border border-black/10 px-3 py-1 aria-pressed:bg-foreground aria-pressed:text-background dark:border-white/20"
        >
          {t(locale)}
        </button>
      ))}
    </form>
  );
}
