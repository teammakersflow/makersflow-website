import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProfileTab } from "./ProfileTab";
import { NotificationsTab } from "./NotificationsTab";
import { BillingTab } from "./BillingTab";
import { SecurityTab } from "./SecurityTab";
import { AppSidebar } from "@/components/dashboard/AppSidebar";

export function StudentSettings() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background md:flex-row">
      <AppSidebar />
      <div className="flex min-w-0 flex-1 flex-col pb-20 md:pb-0">
        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-[32px] lg:px-10">
          <div className="mb-6">
            <h1 className="font-display text-4xl font-bold text-foreground">Settings</h1>
            <p className="mt-1 text-sm text-slate">Manage your account settings and preferences</p>
          </div>

          <Tabs defaultValue="profile" className="flex flex-col gap-6 lg:flex-row">
            {/* Mobile: Horizontal scroll tabs */}
            <TabsList className="h-auto w-full flex-row justify-start gap-1 overflow-x-auto rounded-[20px] border-2 border-line bg-card p-2 lg:w-56 lg:flex-col lg:overflow-x-visible">
              <TabsTrigger
                value="profile"
                className="min-h-11 shrink-0 justify-start rounded-xl px-4 py-2.5 font-semibold lg:w-full lg:text-left data-[state=active]:bg-mint data-[state=active]:text-foreground data-[state=active]:shadow-[inset_3px_0_0_var(--color-turquoise,#51E4DE)]"
              >
                Profile
              </TabsTrigger>
              <TabsTrigger
                value="notifications"
                className="min-h-11 shrink-0 justify-start rounded-xl px-4 py-2.5 font-semibold lg:w-full lg:text-left data-[state=active]:bg-mint data-[state=active]:text-foreground data-[state=active]:shadow-[inset_3px_0_0_var(--color-turquoise,#51E4DE)]"
              >
                Notifications
              </TabsTrigger>
              <TabsTrigger
                value="billing"
                className="min-h-11 shrink-0 justify-start rounded-xl px-4 py-2.5 font-semibold lg:w-full lg:text-left data-[state=active]:bg-mint data-[state=active]:text-foreground data-[state=active]:shadow-[inset_3px_0_0_var(--color-turquoise,#51E4DE)]"
              >
                Billing
              </TabsTrigger>
              <TabsTrigger
                value="security"
                className="min-h-11 shrink-0 justify-start rounded-xl px-4 py-2.5 font-semibold lg:w-full lg:text-left data-[state=active]:bg-mint data-[state=active]:text-foreground data-[state=active]:shadow-[inset_3px_0_0_var(--color-turquoise,#51E4DE)]"
              >
                Security
              </TabsTrigger>
            </TabsList>

            <div className="flex-1">
              <TabsContent value="profile" className="mt-0">
                <ProfileTab />
              </TabsContent>
              <TabsContent value="notifications" className="mt-0">
                <NotificationsTab />
              </TabsContent>
              <TabsContent value="billing" className="mt-0">
                <BillingTab />
              </TabsContent>
              <TabsContent value="security" className="mt-0">
                <SecurityTab />
              </TabsContent>
            </div>
          </Tabs>
        </main>
      </div>
    </div>
  );
}