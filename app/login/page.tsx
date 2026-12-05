import { getTranslations } from "next-intl/server";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import LoginForm from "./LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const t = await getTranslations("Login");
  const { next } = await searchParams;

  return (
    <div className="mx-auto flex min-h-screen max-w-sm flex-col px-6 py-8">
      <header className="flex justify-end">
        <LanguageSwitcher />
      </header>
      <main className="flex flex-1 flex-col justify-center gap-6">
        <div>
          <h1 className="text-2xl font-bold">{t("title")}</h1>
          <p className="mt-1 text-sm opacity-70">{t("subtitle")}</p>
        </div>
        <LoginForm next={next} />
      </main>
    </div>
  );
}
