"use client";

import { useState } from "react";
import Image from "next/image";
import { Moon, Sun } from "lucide-react";
import RecruitmentDashboard, { type Applicant } from "./RecruitmentDashboard";
import LogoutButton from "./LogoutButton";

interface Admin {
  _id: string;
  email: string;
  department: string;
  isActive: boolean;
  createdAt: string;
}

interface Session {
  email: string;
  role: "super_admin" | "admin";
  department: string | null;
}

export default function RecruitmentPageShell({
  initialApplicants,
  total,
  session,
  admins,
  token,
  activeDept,
}: {
  initialApplicants: Applicant[];
  total: number;
  session: Session;
  admins: Admin[];
  token: string;
  activeDept: string;
}) {
  // Strictly super-admin only; defaults to white mode (false)
  const [isDark, setIsDark] = useState(false);
  const isSuperAdmin = session.role === "super_admin";
  const darkMode = isSuperAdmin && isDark;

  return (
    <main
      className={`min-h-screen w-full overflow-x-hidden transition-colors duration-200 ${
        darkMode
          ? "bg-[#0B0F19] bg-[radial-gradient(#1E293B_1px,transparent_1px)] [background-size:24px_24px] text-slate-100"
          : "bg-[#FAFAFA] bg-[radial-gradient(#CBD5E1_1px,transparent_1px)] [background-size:24px_24px] text-slate-900"
      }`}
    >
      {/* ── Top Navigation Bar ────────────────────────────────────────── */}
      <header
        className={`border-b-2 px-3 sm:px-8 py-3 sm:py-3.5 flex items-center justify-between gap-2 backdrop-blur-md sticky top-0 z-40 transition-colors duration-200 ${
          darkMode
            ? "border-slate-700/80 bg-[#0F172A]/95 shadow-[0_4px_20px_rgba(0,0,0,0.45)]"
            : "border-black bg-white/95 shadow-[0_2px_0px_rgba(0,0,0,0.06)]"
        }`}
      >
        <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
          <div
            className={`relative w-8 h-8 sm:w-10 sm:h-10 border-2 rounded-[8px] bg-[#5878AF] p-1 flex items-center justify-center overflow-hidden shrink-0 ${
              darkMode
                ? "border-slate-500 shadow-[2px_2px_0px_#020617]"
                : "border-black shadow-[2px_2px_0px_#000]"
            }`}
          >
            <Image
              src="/images/mascot_hat.png"
              alt="CodeChef Mascot"
              width={36}
              height={36}
              className="object-contain"
              priority
            />
          </div>

          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <span
                className={`text-lg sm:text-2xl tracking-widest font-black leading-none ${
                  darkMode ? "text-slate-100" : "text-black"
                }`}
                style={{ fontFamily: "var(--font-bebas)" }}
              >
                CODECHEF
              </span>
              <span
                className={`text-[9px] sm:text-[10px] font-black tracking-wider uppercase border px-1.5 py-0.5 rounded-[4px] whitespace-nowrap ${
                  darkMode
                    ? "bg-[#ECE9C7]/15 text-[#ECE9C7] border-[#ECE9C7]/40 shadow-[1px_1px_0px_#020617]"
                    : "bg-[#ECE9C7] text-black border-black shadow-[1px_1px_0px_#000]"
                }`}
              >
                VIT CHENNAI
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span
                className={`text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase font-sans truncate ${
                  darkMode ? "text-slate-400" : "text-slate-500"
                }`}
              >
                Admin Command Center
              </span>
              <span
                className={`md:hidden text-[10px] border px-1.5 py-0 rounded-[4px] uppercase tracking-wider font-bold whitespace-nowrap ${
                  darkMode
                    ? "border-[#ECE9C7]/40 bg-[#ECE9C7]/15 text-[#ECE9C7]"
                    : session.role === "super_admin"
                    ? "border-black bg-[#ECE9C7] text-black"
                    : "border-black bg-[#E0E7FF] text-[#3730A3]"
                }`}
                style={{ fontFamily: "var(--font-bebas)" }}
              >
                {session.role === "super_admin"
                  ? "⭐ Super"
                  : session.department?.replace(/_/g, " ")}
              </span>
            </div>
          </div>

          <div
            className={`hidden md:flex items-center gap-2 pl-3 border-l-2 ${
              darkMode ? "border-slate-700" : "border-slate-300"
            }`}
          >
            <span
              className={`text-xs border-2 px-2.5 py-0.5 rounded-[6px] uppercase tracking-wider font-bold whitespace-nowrap ${
                darkMode
                  ? "border-[#ECE9C7]/40 bg-[#ECE9C7]/15 text-[#ECE9C7] shadow-[2px_2px_0px_#020617]"
                  : session.role === "super_admin"
                  ? "border-black bg-[#ECE9C7] text-black shadow-[2px_2px_0px_#000]"
                  : "border-black bg-[#E0E7FF] text-[#3730A3] shadow-[2px_2px_0px_#000]"
              }`}
              style={{ fontFamily: "var(--font-bebas)", fontSize: "0.85rem" }}
            >
              {session.role === "super_admin"
                ? "⭐ Super Admin"
                : `Dept Admin · ${session.department?.replace(/_/g, " ")}`}
            </span>
            <span
              className={`text-xs font-mono font-medium px-2 py-0.5 rounded border truncate max-w-[220px] ${
                darkMode
                  ? "text-slate-300 bg-slate-800/90 border-slate-700"
                  : "text-slate-600 bg-slate-100 border-slate-300"
              }`}
            >
              {session.email}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {isSuperAdmin && (
            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={darkMode ? "Switch to white mode" : "Switch to dark mode"}
              title={darkMode ? "Switch to White Mode" : "Switch to Dark Mode"}
              className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold border-2 rounded-[8px] px-2.5 sm:px-3.5 py-1.5 uppercase tracking-wider transition-all cursor-pointer active:translate-x-0.5 active:translate-y-0.5 whitespace-nowrap ${
                darkMode
                  ? "border-amber-400/50 bg-slate-800 text-amber-300 hover:bg-slate-700 shadow-[2px_2px_0px_#020617]"
                  : "border-black bg-slate-900 text-amber-300 hover:bg-slate-800 shadow-[2px_2px_0px_rgba(0,0,0,1)] active:shadow-[1px_1px_0px_rgba(0,0,0,1)]"
              }`}
              style={{ fontFamily: "var(--font-bebas)", fontSize: "0.85rem" }}
            >
              {darkMode ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span className="hidden sm:inline">White Mode</span>
                  <span className="sm:hidden">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span className="hidden sm:inline">Dark Mode</span>
                  <span className="sm:hidden">Dark</span>
                </>
              )}
            </button>
          )}

          {isSuperAdmin && (
            <a
              href="/admin"
              className={`hidden sm:inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold border-2 rounded-[8px] px-3.5 py-1.5 uppercase tracking-wider transition-all active:translate-x-0.5 active:translate-y-0.5 ${
                darkMode
                  ? "text-slate-100 border-slate-600 bg-slate-800 hover:bg-slate-700 shadow-[2px_2px_0px_#020617]"
                  : "text-black border-black bg-white hover:bg-[#ECE9C7] shadow-[2px_2px_0px_rgba(0,0,0,1)] active:shadow-[1px_1px_0px_rgba(0,0,0,1)]"
              }`}
              style={{ fontFamily: "var(--font-bebas)", fontSize: "0.85rem" }}
            >
              ← Core Members
            </a>
          )}
          <LogoutButton isDark={darkMode} />
        </div>
      </header>

      {/* ── Main Dashboard Container ──────────────────────────────────── */}
      <div className="max-w-[1480px] mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8">
        <RecruitmentDashboard
          initialApplicants={initialApplicants}
          total={total}
          session={session}
          admins={admins}
          token={token}
          activeDept={activeDept}
          isDark={darkMode}
        />
      </div>
    </main>
  );
}
