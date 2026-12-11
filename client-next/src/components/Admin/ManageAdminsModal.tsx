"use client";

import { useState } from "react";

const DEPARTMENTS = [
  { value: "competitive_programming", label: "Technical (CP)" },
  { value: "projects", label: "Projects" },
  { value: "web_development", label: "Web Development" },
  { value: "design", label: "Design" },
  { value: "management", label: "Event Management" },
  { value: "marketing_and_outreach", label: "Marketing & Outreach" },
  { value: "social_media_and_content", label: "Social Media & Content" },
  { value: "finance", label: "Finance" },
];

const DEPT_LABEL: Record<string, string> = {
  competitive_programming: "Technical (CP)",
  projects: "Projects",
  web_development: "Web Development",
  design: "Design",
  management: "Event Management",
  marketing_and_outreach: "Marketing & Outreach",
  social_media_and_content: "Social Media & Content",
  finance: "Finance",
};

interface Admin {
  _id: string;
  email: string;
  department: string;
  isActive: boolean;
  createdAt: string;
}

interface Props {
  admins: Admin[];
  token?: string;
  onClose: () => void;
  onAdminsChange: (admins: Admin[]) => void;
  isDark?: boolean;
}

const ADMIN_API_BASE = "/api/admin";

export default function ManageAdminsModal({
  admins,
  onClose,
  onAdminsChange,
  isDark = false,
}: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState(DEPARTMENTS[0].value);
  const [submitting, setSubmitting] = useState(false);
  const [toggling, setToggling] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [toggleError, setToggleError] = useState("");

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");
    if (!email || !password || !department) {
      setFormError("All fields are required.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${ADMIN_API_BASE}/admins/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password, department }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(data.error || "Failed to create admin.");
        return;
      }
      const newAdmin: Admin = data;
      const updated = [newAdmin, ...admins];
      onAdminsChange(updated);
      setEmail("");
      setPassword("");
      setDepartment(DEPARTMENTS[0].value);
      setFormSuccess(`Admin ${newAdmin.email} created successfully!`);
    } catch {
      setFormError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggle(id: string) {
    setToggling(id);
    setToggleError("");
    try {
      const res = await fetch(`${ADMIN_API_BASE}/admins/${id}/toggle`, {
        method: "PATCH",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || typeof data.isActive !== "boolean") {
        setToggleError(data.error || "Failed to update admin status.");
        return;
      }
      const updated = admins.map((a) =>
        a._id === id ? { ...a, isActive: data.isActive } : a
      );
      onAdminsChange(updated);
    } catch {
      setToggleError("Network error while updating admin status.");
    } finally {
      setToggling(null);
    }
  }

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center px-4 ${
        isDark ? "bg-black/75 backdrop-blur-sm" : "bg-black/50"
      }`}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className={`w-full max-w-2xl border-2 rounded-[16px] flex flex-col max-h-[90vh] overflow-hidden ${
          isDark
            ? "bg-[#111827] border-slate-600 text-slate-100 shadow-[8px_8px_0px_#020617]"
            : "bg-white border-black shadow-[8px_8px_0px_rgba(0,0,0,1)]"
        }`}
      >
        {/* Header */}
        <div
          className={`flex items-center justify-between px-6 py-4 border-b-2 ${
            isDark ? "border-slate-700 bg-[#1E293B]" : "border-black"
          }`}
          style={isDark ? undefined : { backgroundColor: "#ECE9C7" }}
        >
          <h2
            className={`text-2xl uppercase tracking-widest ${
              isDark ? "text-slate-100" : "text-black"
            }`}
            style={{ fontFamily: "var(--font-bebas)" }}
          >
            Manage Admins
          </h2>
          <button
            onClick={onClose}
            className={`border-2 rounded-[8px] px-3 py-1 text-sm font-bold uppercase tracking-wide transition-colors active:translate-x-0.5 active:translate-y-0.5 cursor-pointer ${
              isDark
                ? "border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700 shadow-[2px_2px_0px_#020617]"
                : "border-black hover:bg-white shadow-[2px_2px_0px_rgba(0,0,0,1)] active:shadow-[1px_1px_0px_rgba(0,0,0,1)]"
            }`}
            style={{ fontFamily: "var(--font-bebas)" }}
          >
            ✕ Close
          </button>
        </div>

        <div className="overflow-y-auto flex-1 px-6 py-5 flex flex-col gap-6">
          {/* ── Add New Admin ───────────────────────────────────── */}
          <div>
            <h3
              className={`text-lg uppercase tracking-widest mb-4 ${
                isDark ? "text-slate-100" : "text-black"
              }`}
              style={{ fontFamily: "var(--font-bebas)" }}
            >
              Add New Admin
            </h3>
            <form onSubmit={handleRegister} className="flex flex-col gap-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label
                    className={`text-xs font-bold uppercase tracking-wider font-sans ${
                      isDark ? "text-slate-300" : "text-black"
                    }`}
                  >
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@example.com"
                    className={`border-2 rounded-[8px] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#5878AF] font-sans ${
                      isDark
                        ? "border-slate-600 bg-slate-900 text-slate-100 placeholder:text-slate-500 shadow-[3px_3px_0px_#020617]"
                        : "border-black text-black shadow-[3px_3px_0px_rgba(0,0,0,1)]"
                    }`}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    className={`text-xs font-bold uppercase tracking-wider font-sans ${
                      isDark ? "text-slate-300" : "text-black"
                    }`}
                  >
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 8 characters"
                    className={`border-2 rounded-[8px] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#5878AF] font-sans ${
                      isDark
                        ? "border-slate-600 bg-slate-900 text-slate-100 placeholder:text-slate-500 shadow-[3px_3px_0px_#020617]"
                        : "border-black text-black shadow-[3px_3px_0px_rgba(0,0,0,1)]"
                    }`}
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label
                  className={`text-xs font-bold uppercase tracking-wider font-sans ${
                    isDark ? "text-slate-300" : "text-black"
                  }`}
                >
                  Department
                </label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className={`border-2 rounded-[8px] px-3 py-2 text-sm font-bold uppercase tracking-wide focus:outline-none focus:ring-2 focus:ring-[#5878AF] ${
                    isDark
                      ? "border-slate-600 bg-slate-900 text-slate-100 shadow-[3px_3px_0px_#020617]"
                      : "border-black bg-white shadow-[3px_3px_0px_rgba(0,0,0,1)]"
                  }`}
                  style={{ fontFamily: "var(--font-bebas)", fontSize: "0.85rem" }}
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d.value} value={d.value}>{d.label}</option>
                  ))}
                </select>
              </div>

              {formError && (
                <div
                  className={`border-2 rounded-[8px] px-3 py-2 ${
                    isDark ? "border-red-500/70 bg-red-950/50" : "border-red-500 bg-red-50"
                  }`}
                >
                  <p className={`text-sm font-sans ${isDark ? "text-red-300" : "text-red-600"}`}>{formError}</p>
                </div>
              )}
              {formSuccess && (
                <div
                  className={`border-2 rounded-[8px] px-3 py-2 ${
                    isDark ? "border-emerald-500/70 bg-emerald-950/50" : "border-green-500 bg-green-50"
                  }`}
                >
                  <p className={`text-sm font-sans ${isDark ? "text-emerald-300" : "text-green-700"}`}>{formSuccess}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className={`self-start border-2 rounded-[8px] px-6 py-2 text-sm font-bold uppercase tracking-widest bg-[#5878AF] text-white transition-colors active:translate-x-0.5 active:translate-y-0.5 disabled:opacity-50 cursor-pointer ${
                  isDark
                    ? "border-slate-500 hover:bg-[#6A8BC4] shadow-[3px_3px_0px_#020617]"
                    : "border-black hover:bg-[#486390] shadow-[3px_3px_0px_rgba(0,0,0,1)] active:shadow-[1px_1px_0px_rgba(0,0,0,1)]"
                }`}
                style={{ fontFamily: "var(--font-bebas)", fontSize: "0.9rem" }}
              >
                {submitting ? "Creating..." : "+ Create Admin"}
              </button>
            </form>
          </div>

          {/* ── Existing Admins ─────────────────────────────────── */}
          <div>
            <h3
              className={`text-lg uppercase tracking-widest mb-3 ${
                isDark ? "text-slate-100" : "text-black"
              }`}
              style={{ fontFamily: "var(--font-bebas)" }}
            >
              Existing Admins ({admins.length})
            </h3>
            {toggleError && (
              <div
                className={`border-2 rounded-[8px] px-3 py-2 mb-3 ${
                  isDark ? "border-red-500/70 bg-red-950/50" : "border-red-500 bg-red-50"
                }`}
              >
                <p className={`text-sm font-sans ${isDark ? "text-red-300" : "text-red-600"}`}>{toggleError}</p>
              </div>
            )}
            {admins.length === 0 ? (
              <div
                className={`border-2 rounded-[10px] px-4 py-6 text-center font-sans text-sm ${
                  isDark ? "border-slate-700 text-slate-400 bg-slate-900/60" : "border-black text-gray-400"
                }`}
              >
                No admins created yet.
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {admins.map((admin) => (
                  <div
                    key={admin._id}
                    className={`border-2 rounded-[10px] px-4 py-3 flex items-center justify-between gap-3 ${
                      isDark
                        ? "border-slate-700 shadow-[2px_2px_0px_#020617]"
                        : "border-black shadow-[2px_2px_0px_rgba(0,0,0,1)]"
                    }`}
                    style={{
                      backgroundColor: isDark
                        ? admin.isActive
                          ? "#1E293B"
                          : "#0F172A"
                        : admin.isActive
                        ? "#fff"
                        : "#f5f5f5",
                    }}
                  >
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span
                        className={`text-sm font-bold font-sans truncate ${
                          isDark ? "text-slate-100" : "text-black"
                        }`}
                      >
                        {admin.email}
                      </span>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-xs border px-2 py-0.5 rounded-[4px] uppercase tracking-wide font-bold ${
                            isDark
                              ? "border-[#ECE9C7]/40 bg-[#ECE9C7]/15 text-[#ECE9C7]"
                              : "border-black"
                          }`}
                          style={
                            isDark
                              ? { fontFamily: "var(--font-bebas)", fontSize: "0.7rem" }
                              : { backgroundColor: "#ECE9C7", fontFamily: "var(--font-bebas)", fontSize: "0.7rem" }
                          }
                        >
                          {DEPT_LABEL[admin.department] || admin.department}
                        </span>
                        <span
                          className={`text-xs font-bold font-sans ${
                            admin.isActive
                              ? isDark
                                ? "text-emerald-400"
                                : "text-green-600"
                              : isDark
                              ? "text-slate-500"
                              : "text-gray-400"
                          }`}
                        >
                          {admin.isActive ? "● Active" : "○ Inactive"}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleToggle(admin._id)}
                      disabled={toggling === admin._id}
                      className={`border-2 rounded-[8px] px-4 py-1.5 text-xs font-bold uppercase tracking-wide transition-colors active:translate-x-0.5 active:translate-y-0.5 disabled:opacity-50 whitespace-nowrap cursor-pointer ${
                        isDark
                          ? admin.isActive
                            ? "border-rose-500/60 bg-rose-950/60 hover:bg-rose-900 text-rose-300 shadow-[2px_2px_0px_#020617]"
                            : "border-emerald-500/60 bg-emerald-950/60 hover:bg-emerald-900 text-emerald-300 shadow-[2px_2px_0px_#020617]"
                          : `border-black shadow-[2px_2px_0px_rgba(0,0,0,1)] active:shadow-[1px_1px_0px_rgba(0,0,0,1)] ${
                              admin.isActive
                                ? "bg-red-50 hover:bg-red-100 text-red-700"
                                : "bg-green-50 hover:bg-green-100 text-green-700"
                            }`
                      }`}
                      style={{ fontFamily: "var(--font-bebas)", fontSize: "0.75rem" }}
                    >
                      {toggling === admin._id ? "..." : admin.isActive ? "Deactivate" : "Activate"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
