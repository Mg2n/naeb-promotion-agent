import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import LogoutButton from "@/components/LogoutButton";
import { createClient } from "@/lib/supabase/server";
import { LOGIN_PATH } from "@/lib/supabase/middleware";
import type { Organization, Profile } from "@/lib/supabase/types";

// Every page in app/(dashboard) is for signed-in users. The middleware
// already redirects signed-out users; this check is a second guard.
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) redirect(LOGIN_PATH);

  const t = await getTranslations("Dashboard");
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, organization_id, full_name, role, created_at")
    .eq("id", userId)
    .maybeSingle<Profile>();

  const { data: organization } = profile
    ? await supabase
        .from("organizations")
        .select("id, name, created_at")
        .eq("id", profile.organization_id)
        .maybeSingle<Organization>()
    : { data: null };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between gap-4 border-b border-black/10 px-6 py-3 dark:border-white/15">
        <div className="text-sm">
          <span className="font-semibold">{organization?.name ?? t("appName")}</span>
          {profile && (
            <span className="ms-2 opacity-70">
              {profile.full_name ?? claims?.claims?.email} · {t(`roles.${profile.role}`)}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          <LogoutButton />
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-8">
        {profile ? (
          children
        ) : (
          <p role="alert" className="rounded-md bg-amber-100 p-4 text-amber-900">
            {t("noProfile")}
          </p>
        )}
      </main>
    </div>
  );
}
