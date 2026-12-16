import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Bell,
  Info,
  CheckCircle2,
  AlertTriangle,
  Megaphone,
  ArrowUpRight,
  Trash2,
  RefreshCw,
  WifiOff,
} from "lucide-react";
import { notificationService, type NotificationItem } from "@/lib/notificationService";
import { AppSidebar } from "@/components/dashboard/AppSidebar";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { markNotificationsAsRead } from "@/lib/notifications";
import { toast } from "sonner";
import { ApiError } from "@/lib/auth/apiClient";

type NotificationType = "info" | "success" | "warning" | "announcement" | string;

type Notification = NotificationItem;

const TYPE_META: Record<string, { icon: typeof Info; label: string; className: string }> = {
  info: { icon: Info, label: "Info", className: "bg-ice text-ice-ink" },
  success: { icon: CheckCircle2, label: "Update", className: "bg-sprout text-sprout-ink" },
  warning: { icon: AlertTriangle, label: "Alert", className: "bg-butter text-butter-ink" },
  announcement: { icon: Megaphone, label: "Announcement", className: "bg-mint text-teal" },
};

const DEFAULT_META = TYPE_META.info;

type LoadError = { message: string; code?: string; offline?: boolean };

/** Turns a failed request into a short, honest message for the page. */
function describeLoadError(err: unknown): LoadError {
  if (err instanceof ApiError) {
    if (err.status === 0) {
      return {
        message: "We can't reach MakersFlow right now. Check your internet connection.",
        offline: true,
      };
    }
    if (err.status === 401 || err.status === 403) {
      return { message: "Your session has ended. Please log in again.", code: String(err.status) };
    }
    if (err.status === 404) {
      return {
        message: "Notifications aren't available at the moment. Please try again later.",
        code: "404",
      };
    }
    return {
      message: "Something went wrong on our side. Please try again in a moment.",
      code: String(err.status),
    };
  }
  return { message: "Something went wrong. Please try again." };
}

export const Route = createFileRoute("/notifications")({
  head: () => ({ meta: [{ title: "Notifications — MakersFlow" }] }),
  component: NotificationsPage,
});

function NotificationsPage() {
  const { user, loading: authLoading } = useRequireAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<LoadError | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setLoading(true);
    setLoadError(null);

    notificationService
      .getMyNotifications()
      .then((data) => {
        if (!active) return;
        setNotifications(data);
        setLoading(false);
        markNotificationsAsRead(user.id, data);
      })
      .catch((err) => {
        if (!active) return;
        console.error("[notifications] Failed to load notifications:", err);
        // Show the failure on the page (with "Try again") instead of an empty
        // list, so "You're all caught up" only appears when it's true.
        setLoadError(describeLoadError(err));
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user, attempt]);

  const handleDeleteNotification = async (id: string) => {
    if (!user) return;
    const previousNotifications = [...notifications];
    setNotifications((prev) => prev.filter((n) => n.id !== id));

    try {
      await notificationService.deleteNotification(id);
      toast.success("Notification removed");
    } catch (error) {
      console.error("[notifications] Delete failed:", error);
      setNotifications(previousNotifications);
      toast.error("Could not delete notification");
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen w-full flex-col bg-background md:flex-row">
        <AppSidebar />
        <div className="grid flex-1 place-items-center">
          <div className="h-[32px] w-[32px] animate-spin rounded-full border-4 border-line border-t-turquoise" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full bg-background">
      <AppSidebar />
      <div className="flex min-w-0 flex-1 flex-col pb-20 md:pb-0">
        <main className="mx-auto w-full max-w-[1040px] space-y-6 px-4 py-6 sm:px-6 lg:py-10">
          <header>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-teal">
              Updates for you
            </p>
            <h1 className="mt-1 font-display text-4xl font-bold text-foreground md:text-5xl">
              Notifications
            </h1>
            <p className="mt-1 text-[15px] text-slate">
              Orders, courses and account alerts sent to you.
            </p>
          </header>

          {loading ? (
            <div className="flex h-[192px] items-center justify-center">
              <div className="h-[32px] w-[32px] animate-spin rounded-full border-4 border-line border-t-turquoise" />
            </div>
          ) : loadError ? (
            <div
              role="alert"
              className="rounded-[24px] border-2 border-line bg-card p-[40px] text-center"
            >
              <div className="mx-auto mb-4 grid h-[72px] w-[72px] place-items-center rounded-[20px] border-2 border-navy bg-peach">
                {loadError.offline ? (
                  <WifiOff className="h-[32px] w-[32px] text-peach-ink" aria-hidden />
                ) : (
                  <Bell className="h-[32px] w-[32px] text-peach-ink" aria-hidden />
                )}
              </div>
              <p className="font-display text-2xl font-semibold text-foreground">
                We couldn't load your notifications
              </p>
              <p className="mx-auto mt-1 max-w-md text-[15px] text-slate">{loadError.message}</p>
              <button
                type="button"
                onClick={() => setAttempt((n) => n + 1)}
                className="focus-ring mt-5 inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-navy bg-orange px-6 font-display text-base font-semibold text-navy shadow-btn btn-press"
              >
                <RefreshCw className="h-4 w-4" aria-hidden />
                Try again
              </button>
              {loadError.code && (
                <p className="mt-3 text-[13px] text-slate">Error code: {loadError.code}</p>
              )}
            </div>
          ) : notifications.length === 0 ? (
            <div className="rounded-[24px] border-2 border-dashed border-line p-[48px] text-center">
              <div className="mx-auto mb-4 grid h-[72px] w-[72px] place-items-center rounded-[20px] border-2 border-navy bg-butter">
                <Bell className="h-[32px] w-[32px] text-butter-ink" aria-hidden />
              </div>
              <p className="font-display text-2xl font-semibold text-foreground">
                You're all caught up
              </p>
              <p className="mt-1 text-[15px] text-slate">New updates will show up here.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {notifications.map((n) => {
                const meta = n.type && TYPE_META[n.type] ? TYPE_META[n.type] : DEFAULT_META;
                const Icon = meta.icon;
                return (
                  <article
                    key={n.id}
                    className={`group relative flex gap-4 rounded-[20px] border-2 bg-card p-5 transition-colors ${n.is_read ? "border-line" : "border-navy dark:border-[var(--mf-shadow)]"}`}
                  >
                    <div
                      className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${meta.className}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1 pr-[32px]">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-lg font-semibold text-foreground">
                          {n.title}
                        </h2>
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold leading-none ${meta.className}`}
                        >
                          {meta.label}
                        </span>
                        {!n.is_read && (
                          <span className="rounded-full bg-orange px-2.5 py-1 text-xs font-semibold leading-none text-navy">
                            New
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-[13px] text-slate">
                        {new Date(n.created_at).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                      {n.body && (
                        <p className="mt-2 whitespace-pre-wrap text-[15px] leading-relaxed text-foreground/85">
                          {n.body}
                        </p>
                      )}
                      {n.link_url && (
                        <a
                          href={n.link_url}
                          className="focus-ring mt-3 inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-teal hover:underline"
                        >
                          View details
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                    <button
                      onClick={() => handleDeleteNotification(n.id)}
                      className="focus-ring absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full text-slate transition-colors hover:bg-peach hover:text-peach-ink"
                      title="Delete notification"
                      aria-label="Delete notification"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}