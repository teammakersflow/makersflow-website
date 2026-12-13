import { useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  Loader2,
  MoreVertical,
  Mail,
  Trash2,
  X,
  AlertTriangle,
  Bookmark,
  Settings,
} from "lucide-react";
import { AppSidebar } from "@/components/dashboard/AppSidebar";
import {
  AccountTab,
  NotificationsTab,
  SecurityTab,
  PrivacyTab,
} from "@/components/profile/ProfileComponents";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { fetchProfile, type Profile } from "@/lib/dashboard-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile — MakersFlow" },
      {
        name: "description",
        content: "Manage your MakersFlow profile, notifications, security and privacy settings.",
      },
    ],
  }),
  component: ProfilePage,
});

type TabKey = "account" | "notifications" | "security" | "privacy";
const TABS: { key: TabKey; label: string }[] = [
  { key: "account", label: "Account" },
  { key: "notifications", label: "Notifications" },
  { key: "security", label: "Security" },
  { key: "privacy", label: "Privacy" },
];

import { DeleteAccountModal } from "@/components/profile/DeleteAccountModal";
import { InlineDisclosureMenu } from "@/components/ui/inline-disclosure-menu";

// ─── Inline Disclosure Profile Menu ──────────────────────────────────────────
function ProfileMenu() {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const navigate = useNavigate();

  const handleSupport = () => {
    window.location.href =
      "mailto:team.makersflow@gmail.com?subject=Support%20Request&body=Hi%20MakersFlow%20Team%2C%0A%0AI%20need%20help%20with%3A%0A";
  };

  const menuItems = [
    {
      icon: <Mail className="h-5 w-5 text-teal" />,
      label: "Support",
      onClick: handleSupport,
    },
    {
      icon: <Bookmark className="h-5 w-5 text-butter-ink" />,
      label: "Saved Items",
      onClick: () => navigate({ to: "/favorites" }),
    },
    {
      icon: <Settings className="h-5 w-5 text-blue-500" />,
      label: "Account Settings",
      onClick: () => navigate({ to: "/settings" }),
    },
  ];

  return (
    <>
      <InlineDisclosureMenu
        align="right"
        title="Profile Actions"
        menuItems={menuItems}
        showDelete={true}
        onDelete={() => setShowDeleteModal(true)}
      />

      <DeleteAccountModal open={showDeleteModal} onClose={() => setShowDeleteModal(false)} />
    </>
  );
}

function initials(name: string) {
  return name
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

// ─── Page ─────────────────────────────────────────────────────────────────────
function ProfilePage() {
  const { user, loading: authLoading } = useRequireAuth();
  const [tab, setTab] = useState<TabKey>("account");

  const profileQ = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: () => fetchProfile(user!.id),
    enabled: !!user?.id,
  });

  if (!user || authLoading || profileQ.isLoading) {
    return (
      <div className="flex min-h-screen w-full flex-col bg-background md:flex-row">
        <AppSidebar />
        <div className="grid flex-1 place-items-center">
          <Loader2 className="h-[32px] w-[32px] animate-spin text-teal" />
        </div>
      </div>
    );
  }

  const profile: Profile = profileQ.data ?? {
    id: user.id,
    full_name: (user.user_metadata?.full_name as string) ?? null,
    email: user.email ?? null,
    phone: (user.user_metadata?.phone as string) ?? null,
    avatar_url: (user.user_metadata?.avatar_url as string) ?? null,
    grade: null,
    school: null,
    role: null,
  };
  const hasEmail =
    user.app_metadata?.provider === "email" ||
    (Array.isArray(user.identities) && user.identities.some((i) => i.provider === "email"));
  const isGoogle =
    !hasEmail &&
    (user.app_metadata?.provider === "google" ||
      (Array.isArray(user.identities) && user.identities.some((i) => i.provider === "google")));

  return (
    <div className="flex min-h-screen w-full flex-col bg-background md:flex-row">
      <AppSidebar />
      <main className="min-w-0 flex-1 pb-24 md:pb-0">
        <div className="mx-auto max-w-[1040px] px-4 py-6 sm:px-6 lg:py-10">
          {/* Mint header: who you are, at a glance */}
          <header className="relative flex flex-col gap-5 rounded-[24px] border-2 border-navy bg-mint p-6 dark:border-line dark:bg-mint/10 sm:flex-row sm:items-center">
            <div className="grid h-[88px] w-[88px] shrink-0 place-items-center overflow-hidden rounded-full border-2 border-navy bg-turquoise font-display text-3xl font-semibold text-navy">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" />
              ) : (
                initials(profile.full_name ?? profile.email ?? "M")
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-3xl font-bold text-foreground md:text-4xl">
                {profile.full_name || "Your profile"}
              </h1>
              {profile.email && <p className="mt-0.5 text-[15px] text-slate">{profile.email}</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                {profile.grade && (
                  <span className="rounded-full bg-card px-3 py-1.5 text-sm font-semibold text-foreground">
                    {profile.grade}
                  </span>
                )}
                {profile.school && (
                  <span className="rounded-full bg-card px-3 py-1.5 text-sm font-semibold text-foreground">
                    {profile.school}
                  </span>
                )}
                {isGoogle && (
                  <span className="rounded-full bg-card px-3 py-1.5 text-sm font-semibold text-foreground">
                    Signed in with Google
                  </span>
                )}
              </div>
            </div>
            <div className="absolute right-4 top-4 sm:static">
              <ProfileMenu />
            </div>
          </header>

          <div
            role="tablist"
            aria-label="Profile sections"
            className="mt-6 flex w-fit max-w-full gap-1 overflow-x-auto rounded-full bg-cloud p-1.5"
          >
            {TABS.map((t) => {
              const active = tab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(t.key)}
                  className={cn(
                    "focus-ring relative min-h-11 shrink-0 rounded-full px-5 text-sm font-semibold transition-colors",
                    active ? "text-white dark:text-navy" : "text-foreground hover:bg-card",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="profile-tab-pill"
                      className="absolute inset-0 rounded-full bg-navy dark:bg-turquoise"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative">{t.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-6">
            {tab === "account" && (
              <AccountTab
                profile={profile}
                isGoogle={isGoogle}
                onUpdated={() => profileQ.refetch()}
              />
            )}
            {tab === "notifications" && <NotificationsTab />}
            {tab === "security" && <SecurityTab isGoogle={isGoogle} />}
            {tab === "privacy" && <PrivacyTab userId={user.id} />}
          </div>
        </div>
      </main>
    </div>
  );
}