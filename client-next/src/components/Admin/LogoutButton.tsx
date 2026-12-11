"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LogoutButton({ isDark = false }: { isDark?: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  }

  return (
    <button
      onClick={handleLogout}
      disabled={loading}
      className={`text-xs sm:text-sm font-medium border rounded-md px-3 sm:px-4 py-1.5 transition-colors disabled:opacity-50 whitespace-nowrap cursor-pointer ${
        isDark
          ? "text-slate-200 border-slate-600 bg-slate-800/80 hover:bg-slate-700"
          : "text-gray-700 border-gray-300 hover:bg-gray-50"
      }`}
    >
      {loading ? "Logging out..." : "Logout"}
    </button>
  );
}
