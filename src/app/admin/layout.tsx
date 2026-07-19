import { type ReactNode } from "react";
import AdminSidebar from "./AdminSidebar";

export const metadata = {
  title: "CMS Admin — Ideal Dry Fruit",
  robots: "noindex,nofollow",
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0f0f0f] flex">
      <AdminSidebar />
      <main className="flex-1 min-w-0 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
