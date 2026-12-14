/**
 * MakersFlow Notification Service
 * Canonical data layer for student notifications via NestJS backend.
 *
 * Student routes on the backend (src/notifications/notifications.controller.ts):
 *   GET    /notifications/my            → my notifications
 *   GET    /notifications/unread-count  → { count }
 *   PATCH  /notifications/my/:id/read   → mark one as read
 *   DELETE /notifications/my/:id        → delete one of mine
 * Everything else under /notifications/:id is admin-only, so calling e.g.
 * /notifications/me used to land on the admin "find one" route and fail.
 */

import { apiClient } from "@/lib/auth/apiClient";

export interface NotificationItem {
  id: string;
  user_id: string;
  type: string;
  title: string;
  body: string | null;
  is_read: boolean;
  action_url?: string | null;
  link_url?: string | null;
  created_at: string;
}

export const notificationService = {
  /**
   * Fetches personal notifications belonging to the authenticated student via GET /notifications/my.
   * Student identity is derived exclusively from JWT.
   */
  async getMyNotifications(): Promise<NotificationItem[]> {
    try {
      const res = await apiClient.get<NotificationItem[]>("/notifications/my");
      const list = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res)
          ? (res as unknown as NotificationItem[])
          : [];

      return list.map((item: any) => ({
        id: String(item.id),
        user_id: String(item.user_id),
        type: item.type || "info",
        title: item.title || "Notification",
        body: item.body ?? null,
        is_read: Boolean(item.is_read),
        action_url: item.action_url ?? null,
        link_url: item.link_url ?? item.action_url ?? null,
        created_at: item.created_at || new Date().toISOString(),
      }));
    } catch (error) {
      console.error("[notificationService] getMyNotifications error:", error);
      throw error;
    }
  },

  /**
   * Fetches unread notification count via GET /notifications/unread-count.
   */
  async getUnreadCount(): Promise<number> {
    try {
      const res = await apiClient.get<{ count?: number; unreadCount?: number }>(
        "/notifications/unread-count",
      );
      const raw = res?.data !== undefined ? res.data : (res as any);
      // The backend returns { count }; older builds used { unreadCount }.
      if (typeof raw?.count === "number") {
        return raw.count;
      }
      if (typeof raw?.unreadCount === "number") {
        return raw.unreadCount;
      }
      if (typeof raw === "number") {
        return raw;
      }
      return 0;
    } catch (error) {
      console.error("[notificationService] getUnreadCount error:", error);
      return 0;
    }
  },

  /**
   * Marks a single notification as read via PATCH /notifications/my/:id/read.
   */
  async markAsRead(notificationId: string): Promise<void> {
    if (!notificationId) return;
    try {
      await apiClient.patch(`/notifications/my/${notificationId}/read`);
    } catch (error) {
      console.error(`[notificationService] markAsRead error for ${notificationId}:`, error);
      throw error;
    }
  },

  /**
   * Marks all of the student's unread notifications as read.
   * The backend has no "read all" route, so this marks each unread one via
   * PATCH /notifications/my/:id/read. Pass the list you already loaded to
   * avoid fetching it again.
   */
  async markAllAsRead(
    loaded?: NotificationItem[],
  ): Promise<{ success: boolean; updatedCount: number }> {
    try {
      const list = loaded ?? (await this.getMyNotifications());
      const unread = list.filter((n) => !n.is_read);
      const results = await Promise.allSettled(unread.map((n) => this.markAsRead(n.id)));
      const updatedCount = results.filter((r) => r.status === "fulfilled").length;
      return { success: updatedCount === unread.length, updatedCount };
    } catch (error) {
      console.error("[notificationService] markAllAsRead error:", error);
      throw error;
    }
  },

  /**
   * Deletes a student's own notification via DELETE /notifications/my/:id.
   */
  async deleteNotification(notificationId: string): Promise<void> {
    if (!notificationId) return;
    try {
      await apiClient.delete(`/notifications/my/${notificationId}`);
    } catch (error) {
      console.error(`[notificationService] deleteNotification error for ${notificationId}:`, error);
      throw error;
    }
  },
};