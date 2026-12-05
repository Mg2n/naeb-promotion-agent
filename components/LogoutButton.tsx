import { getTranslations } from "next-intl/server";
import { logout } from "@/app/login/actions";

export default async function LogoutButton() {
  const t = await getTranslations("Dashboard");

  return (
    <form action={logout}>
      <button
        type="submit"
        className="rounded-md border border-black/10 px-3 py-1 text-sm dark:border-white/20"
      >
        {t("logout")}
      </button>
    </form>
  );
}
