import React from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminContentWrapper from "@/components/admin/AdminContentWrapper";
import { AuthProvider } from "@/components/admin/AuthContext";
import { SidebarProvider } from "@/components/admin/SidebarContext";
import { FeedbackHost } from "@/components/ui/feedback";

export const metadata = {
  title: "Panel Admin",
  description: "Panel admin JD Music Entertainment",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }) {
  return (
    <AuthProvider>
      <SidebarProvider>
        <div className="flex min-h-screen overflow-x-hidden bg-ivory font-sans text-ink">
          <AdminSidebar />

          {/* Main Content Area */}
          <AdminContentWrapper>
            {children}
          </AdminContentWrapper>
        </div>
        <FeedbackHost />
      </SidebarProvider>
    </AuthProvider>
  );
}
