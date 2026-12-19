"use client";

import React, { useState, useEffect } from "react";
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Save,
  Copy,
  CheckCheck,
  ExternalLink,
  RotateCcw,
  Lock,
  Unlock,
  ClipboardList,
} from "lucide-react";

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

type FieldType = "text" | "textarea" | "url" | "select" | "file_pdf";

const FIELD_TYPES: Array<{ value: FieldType; label: string }> = [
  { value: "textarea", label: "Paragraph (Textarea)" },
  { value: "text", label: "Short Text" },
  { value: "url", label: "URL / GitHub Link" },
  { value: "select", label: "Dropdown (Select)" },
  { value: "file_pdf", label: "PDF File Upload" },
];

export interface TaskFormField {
  id: string;
  label: string;
  type: FieldType;
  required: boolean;
  placeholder: string;
  helperText: string;
  options: string[];
  order?: number;
}

export interface TaskFormConfig {
  department: string;
  isOpen: boolean;
  title: string;
  description: string;
  fields: TaskFormField[];
  updatedBy?: string;
  updatedAt?: string;
}

function makeDefaultFields(): TaskFormField[] {
  return [
    {
      id: "problem_understanding",
      label:
        "As per the given problem statement given by your Lead, what have you understood after reading the statement?",
      type: "textarea",
      required: true,
      placeholder:
        "Explain your understanding of the problem statement in your own words...",
      helperText: "",
      options: [],
    },
    {
      id: "solution_logic",
      label:
        "As per your understanding, what solution have you found out (web-based)? Tell the logic you have applied.",
      type: "textarea",
      required: true,
      placeholder:
        "Describe your proposed/implemented web-based solution, architecture, and logic...",
      helperText: "",
      options: [],
    },
    {
      id: "github_link",
      label: "GitHub Link of your project (Make it public)",
      type: "url",
      required: true,
      placeholder: "https://github.com/your-username/your-repo",
      helperText: "Ensure the repository is set to public so leads can review it.",
      options: [],
    },
    {
      id: "explanation_pdf",
      label:
        "PDF file for your explanation (if any; usage of AI is allowed to some extent, but not for text/paragraph generation)",
      type: "file_pdf",
      required: false,
      placeholder: "",
      helperText: "Optional. PDF only, max 5 MB.",
      options: [],
    },
  ];
}

function slugifyId(label: string, idx: number): string {
  const cleaned = label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 32);
  return cleaned || `field_${idx + 1}`;
}

export default function TaskFormManagerModal({
  isSuperAdmin,
  userDepartment,
  initialDept,
  onClose,
  isDark = false,
}: {
  isSuperAdmin: boolean;
  userDepartment: string | null;
  initialDept?: string;
  onClose: () => void;
  isDark?: boolean;
}) {
  const allowedDepts = isSuperAdmin
    ? DEPARTMENTS
    : DEPARTMENTS.filter((d) => d.value === userDepartment);

  const defaultSelectedDept =
    allowedDepts.find((d) => d.value === initialDept)?.value ||
    allowedDepts[0]?.value ||
    "web_development";

  const [configs, setConfigs] = useState<Record<string, TaskFormConfig>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [activeDept, setActiveDept] = useState(defaultSelectedDept);

  // Local editable draft for activeDept
  const [draftIsOpen, setDraftIsOpen] = useState(true);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftDescription, setDraftDescription] = useState("");
  const [draftFields, setDraftFields] = useState<TaskFormField[]>([]);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);

  function loadDraftFromConfig(cfg: TaskFormConfig) {
    setDraftIsOpen(cfg.isOpen !== false);
    setDraftTitle(cfg.title || "");
    setDraftDescription(cfg.description || "");
    setDraftFields(
      (cfg.fields || []).map((f) => ({
        id: f.id,
        label: f.label,
        type: f.type,
        required: Boolean(f.required),
        placeholder: f.placeholder || "",
        helperText: f.helperText || "",
        options: Array.isArray(f.options) ? [...f.options] : [],
      }))
    );
    setSaveError("");
    setSaveSuccess("");
  }

  useEffect(() => {
    let active = true;
    async function fetchConfigs() {
      setLoading(true);
      setLoadError("");
      try {
        const res = await fetch("/api/admin/task-forms", { cache: "no-store" });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || "Failed to load task form configurations.");
        }
        if (!active) return;

        const map: Record<string, TaskFormConfig> = {};
        for (const cfg of (data.configs || []) as TaskFormConfig[]) {
          map[cfg.department] = cfg;
        }
        setConfigs(map);

        const initialCfg = map[defaultSelectedDept];
        if (initialCfg) {
          loadDraftFromConfig(initialCfg);
        }
      } catch (err: unknown) {
        if (!active) return;
        setLoadError(
          err instanceof Error ? err.message : "Failed to load task form settings."
        );
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchConfigs();
    return () => {
      active = false;
    };
  }, [defaultSelectedDept]);

  function handleSelectDept(dept: string) {
    setActiveDept(dept);
    const cfg = configs[dept];
    if (cfg) {
      loadDraftFromConfig(cfg);
    }
  }

  function handleFieldChange(
    index: number,
    patch: Partial<TaskFormField>
  ) {
    setDraftFields((prev) =>
      prev.map((f, idx) => (idx === index ? { ...f, ...patch } : f))
    );
    setSaveSuccess("");
  }

  function handleAddField() {
    const newId = `custom_field_${Date.now().toString(36)}`;
    setDraftFields((prev) => [
      ...prev,
      {
        id: newId,
        label: "New Field Question",
        type: "text",
        required: false,
        placeholder: "",
        helperText: "",
        options: [],
      },
    ]);
    setSaveSuccess("");
  }

  function handleRemoveField(index: number) {
    if (draftFields.length <= 1) return;
    setDraftFields((prev) => prev.filter((_, idx) => idx !== index));
    setSaveSuccess("");
  }

  function handleMoveField(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= draftFields.length) return;
    setDraftFields((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setSaveSuccess("");
  }

  function handleResetDefaults() {
    const meta = DEPARTMENTS.find((d) => d.value === activeDept);
    setDraftTitle(
      meta ? `${meta.label} — Task Submission` : "Department Task Submission"
    );
    setDraftDescription(
      "Submit your assigned recruitment task below. Only candidates registered for the selected department can proceed and submit once."
    );
    setDraftFields(makeDefaultFields());
    setSaveSuccess("");
    setSaveError("");
  }

  async function handleSave() {
    setSaveError("");
    setSaveSuccess("");

    if (draftFields.length === 0) {
      setSaveError("At least one field is required.");
      return;
    }

    const preparedFields = draftFields.map((f, i) => ({
      id: f.id || slugifyId(f.label, i),
      label: f.label.trim(),
      type: f.type,
      required: Boolean(f.required),
      placeholder: f.placeholder.trim(),
      helperText: f.helperText.trim(),
      options:
        f.type === "select"
          ? f.options.map((o) => o.trim()).filter(Boolean)
          : [],
    }));

    for (let i = 0; i < preparedFields.length; i++) {
      if (!preparedFields[i].label) {
        setSaveError(`Field #${i + 1} must have a label/question.`);
        return;
      }
      if (
        preparedFields[i].type === "select" &&
        preparedFields[i].options.length === 0
      ) {
        setSaveError(
          `Dropdown field "${preparedFields[i].label}" needs at least one option.`
        );
        return;
      }
    }

    setSaving(true);
    try {
      const res = await fetch(
        `/api/admin/task-form/${encodeURIComponent(activeDept)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            isOpen: draftIsOpen,
            title: draftTitle.trim(),
            description: draftDescription.trim(),
            fields: preparedFields,
          }),
        }
      );

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to save task form settings.");
      }

      if (data.config) {
        setConfigs((prev) => ({
          ...prev,
          [activeDept]: data.config as TaskFormConfig,
        }));
      }
      setSaveSuccess("Task form settings saved and live for candidates!");
    } catch (err: unknown) {
      setSaveError(
        err instanceof Error ? err.message : "Failed to save settings."
      );
    } finally {
      setSaving(false);
    }
  }

  const sharePath = `/recruitment/task-submmission?dept=${activeDept}`;
  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${sharePath}`
      : sharePath;

  function handleCopyShareLink() {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  }

  const activeDeptLabel =
    DEPARTMENTS.find((d) => d.value === activeDept)?.label || activeDept;

  const inputBase = isDark
    ? "w-full border-2 border-slate-600 rounded-[8px] px-3 py-2 text-xs sm:text-sm bg-slate-900 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#5878AF]"
    : "w-full border-2 border-black rounded-[8px] px-3 py-2 text-xs sm:text-sm bg-white text-black placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#5878AF]";

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center px-3 sm:px-4 py-4 ${
        isDark ? "bg-black/75 backdrop-blur-sm" : "bg-black/55 backdrop-blur-sm"
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full max-w-3xl border-2 rounded-[16px] flex flex-col max-h-[92vh] overflow-hidden ${
          isDark
            ? "bg-[#111827] border-slate-600 text-slate-100 shadow-[8px_8px_0px_#020617]"
            : "bg-white border-black text-black shadow-[8px_8px_0px_rgba(0,0,0,1)]"
        }`}
      >
        {/* Header */}
        <div
          className={`flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b-2 shrink-0 ${
            isDark ? "border-slate-700 bg-[#1E293B]" : "border-black bg-[#ECE9C7]"
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <ClipboardList
              className={`w-5 h-5 shrink-0 ${isDark ? "text-[#ECE9C7]" : "text-black"}`}
            />
            <div className="min-w-0">
              <h2
                className="text-xl sm:text-2xl uppercase tracking-widest leading-none truncate"
                style={{ fontFamily: "var(--font-bebas)" }}
              >
                Task Submission Form Settings
              </h2>
              <p
                className={`text-[11px] font-sans mt-0.5 truncate ${
                  isDark ? "text-slate-400" : "text-neutral-700"
                }`}
              >
                Open/close submissions and customize fields per department.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className={`border-2 rounded-[8px] px-3 py-1 text-sm font-bold uppercase tracking-wide transition-colors cursor-pointer shrink-0 ${
              isDark
                ? "border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700"
                : "border-black bg-white/70 hover:bg-white shadow-[2px_2px_0px_#000]"
            }`}
            style={{ fontFamily: "var(--font-bebas)" }}
          >
            ✕ Close
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 flex flex-col gap-5 font-sans">
          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3">
              <div className="w-8 h-8 border-4 border-[#5878AF] border-t-transparent rounded-full animate-spin" />
              <p className="text-xs font-semibold text-slate-400">
                Loading task form settings...
              </p>
            </div>
          ) : loadError ? (
            <div className="p-4 border-2 border-red-500 rounded-[8px] bg-red-50 text-red-700 text-sm font-bold">
              {loadError}
            </div>
          ) : (
            <>
              {/* Department Selector + Open/Closed Toggle */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <div>
                  <label
                    className={`text-xs font-bold uppercase tracking-wider block mb-1.5 ${
                      isDark ? "text-slate-300" : "text-black"
                    }`}
                  >
                    Department
                  </label>
                  {isSuperAdmin ? (
                    <select
                      value={activeDept}
                      onChange={(e) => handleSelectDept(e.target.value)}
                      className={inputBase}
                    >
                      {allowedDepts.map((d) => (
                        <option key={d.value} value={d.value}>
                          {d.label} {configs[d.value]?.isOpen === false ? "(Closed)" : "(Open)"}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div
                      className={`border-2 rounded-[8px] px-3 py-2 text-sm font-bold ${
                        isDark
                          ? "border-slate-600 bg-slate-800 text-[#ECE9C7]"
                          : "border-black bg-[#ECE9C7]/60 text-black"
                      }`}
                    >
                      {activeDeptLabel}
                    </div>
                  )}
                </div>

                <div>
                  <label
                    className={`text-xs font-bold uppercase tracking-wider block mb-1.5 ${
                      isDark ? "text-slate-300" : "text-black"
                    }`}
                  >
                    Form Status ({activeDeptLabel})
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftIsOpen((prev) => !prev);
                      setSaveSuccess("");
                    }}
                    className={`w-full inline-flex items-center justify-center gap-2 border-2 rounded-[8px] px-4 py-2 text-xs sm:text-sm font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      draftIsOpen
                        ? isDark
                          ? "border-emerald-500/70 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
                          : "border-emerald-950 bg-emerald-100 text-emerald-900 shadow-[2px_2px_0px_#064e3b] hover:bg-emerald-200"
                        : isDark
                        ? "border-rose-500/70 bg-rose-500/20 text-rose-300 hover:bg-rose-500/30"
                        : "border-rose-950 bg-rose-100 text-rose-900 shadow-[2px_2px_0px_#881337] hover:bg-rose-200"
                    }`}
                  >
                    {draftIsOpen ? (
                      <>
                        <Unlock className="w-4 h-4" />
                        <span>Open — Accepting Submissions (Click to Close)</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        <span>Closed — Blocked (Click to Reopen)</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Shareable Form URL */}
              <div
                className={`border-2 rounded-[10px] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                  isDark
                    ? "border-slate-700 bg-[#0F172A]"
                    : "border-black/20 bg-slate-50"
                }`}
              >
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Shareable Submission Link
                  </span>
                  <span
                    className={`text-xs font-mono truncate block ${
                      isDark ? "text-sky-400" : "text-[#2563EB]"
                    }`}
                  >
                    {shareUrl}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border-2 text-xs font-bold cursor-pointer transition-colors ${
                      isDark
                        ? "border-slate-600 bg-slate-800 text-slate-200 hover:bg-slate-700"
                        : "border-black bg-white hover:bg-[#ECE9C7]"
                    }`}
                  >
                    {copiedLink ? (
                      <>
                        <CheckCheck className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                  <a
                    href={sharePath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-[6px] border-2 text-xs font-bold transition-colors ${
                      isDark
                        ? "border-slate-600 bg-[#5878AF] text-white hover:bg-[#6A8BC4]"
                        : "border-black bg-[#5878AF] text-white hover:bg-[#486390]"
                    }`}
                  >
                    <span>Open</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Form Title & Description */}
              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label
                    className={`text-xs font-bold uppercase tracking-wider block mb-1 ${
                      isDark ? "text-slate-300" : "text-black"
                    }`}
                  >
                    Form Heading
                  </label>
                  <input
                    type="text"
                    value={draftTitle}
                    onChange={(e) => {
                      setDraftTitle(e.target.value);
                      setSaveSuccess("");
                    }}
                    placeholder="e.g. Web Development — Task Submission"
                    className={inputBase}
                  />
                </div>
                <div>
                  <label
                    className={`text-xs font-bold uppercase tracking-wider block mb-1 ${
                      isDark ? "text-slate-300" : "text-black"
                    }`}
                  >
                    Instructions / Problem Statement Summary
                  </label>
                  <textarea
                    rows={2}
                    value={draftDescription}
                    onChange={(e) => {
                      setDraftDescription(e.target.value);
                      setSaveSuccess("");
                    }}
                    placeholder="Optional instructions or link to the problem statement..."
                    className={inputBase}
                  />
                </div>
              </div>

              {/* Configurable Fields List */}
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3
                      className="text-lg uppercase tracking-wider leading-none"
                      style={{ fontFamily: "var(--font-bebas)" }}
                    >
                      Submission Fields ({draftFields.length})
                    </h3>
                    <p
                      className={`text-[11px] mt-0.5 ${
                        isDark ? "text-slate-400" : "text-slate-500"
                      }`}
                    >
                      Registration Number & Department verification always appear first automatically.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleResetDefaults}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border-2 text-xs font-bold cursor-pointer ${
                        isDark
                          ? "border-slate-600 bg-slate-800 text-slate-300 hover:bg-slate-700"
                          : "border-black bg-slate-100 text-slate-800 hover:bg-slate-200"
                      }`}
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Default Fields</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleAddField}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-[6px] border-2 text-xs font-bold cursor-pointer ${
                        isDark
                          ? "border-emerald-500/70 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
                          : "border-black bg-emerald-500 text-white hover:bg-emerald-600 shadow-[2px_2px_0px_#000]"
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Field</span>
                    </button>
                  </div>
                </div>

                {draftFields.map((field, index) => (
                  <div
                    key={field.id}
                    className={`border-2 rounded-[10px] p-3.5 flex flex-col gap-3 ${
                      isDark
                        ? "border-slate-700 bg-[#0F172A]"
                        : "border-black bg-[#FAF9F2] shadow-[3px_3px_0px_#000]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-black uppercase tracking-wider px-2 py-0.5 rounded border ${
                          isDark
                            ? "border-slate-600 bg-slate-800 text-slate-300"
                            : "border-black bg-[#ECE9C7] text-black"
                        }`}
                      >
                        Field #{index + 1}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleMoveField(index, -1)}
                          disabled={index === 0}
                          title="Move Up"
                          className={`p-1 rounded border cursor-pointer disabled:opacity-30 ${
                            isDark
                              ? "border-slate-600 bg-slate-800 text-slate-200"
                              : "border-black bg-white"
                          }`}
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveField(index, 1)}
                          disabled={index === draftFields.length - 1}
                          title="Move Down"
                          className={`p-1 rounded border cursor-pointer disabled:opacity-30 ${
                            isDark
                              ? "border-slate-600 bg-slate-800 text-slate-200"
                              : "border-black bg-white"
                          }`}
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveField(index)}
                          disabled={draftFields.length <= 1}
                          title="Remove Field"
                          className={`p-1 rounded border cursor-pointer disabled:opacity-30 ${
                            isDark
                              ? "border-rose-500/60 bg-rose-500/15 text-rose-300 hover:bg-rose-600 hover:text-white"
                              : "border-rose-700 bg-rose-50 text-rose-700 hover:bg-rose-600 hover:text-white"
                          }`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                        Field Name / Question Label
                      </label>
                      <input
                        type="text"
                        value={field.label}
                        onChange={(e) =>
                          handleFieldChange(index, { label: e.target.value })
                        }
                        className={inputBase}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                      <div>
                        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                          Input Type
                        </label>
                        <select
                          value={field.type}
                          onChange={(e) =>
                            handleFieldChange(index, {
                              type: e.target.value as FieldType,
                            })
                          }
                          className={inputBase}
                        >
                          {FIELD_TYPES.map((t) => (
                            <option key={t.value} value={t.value}>
                              {t.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                          Placeholder
                        </label>
                        <input
                          type="text"
                          value={field.placeholder}
                          onChange={(e) =>
                            handleFieldChange(index, {
                              placeholder: e.target.value,
                            })
                          }
                          placeholder="Optional placeholder"
                          className={inputBase}
                        />
                      </div>

                      <label className="inline-flex items-center gap-2 py-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={field.required}
                          onChange={(e) =>
                            handleFieldChange(index, {
                              required: e.target.checked,
                            })
                          }
                          className="w-4 h-4 accent-[#5878AF] cursor-pointer"
                        />
                        <span className="text-xs font-bold uppercase tracking-wider">
                          Required Field
                        </span>
                      </label>
                    </div>

                    <div>
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                        Helper Note (Optional)
                      </label>
                      <input
                        type="text"
                        value={field.helperText}
                        onChange={(e) =>
                          handleFieldChange(index, {
                            helperText: e.target.value,
                          })
                        }
                        placeholder="e.g. Make sure repo is public"
                        className={inputBase}
                      />
                    </div>

                    {field.type === "select" && (
                      <div>
                        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                          Dropdown Options (comma separated)
                        </label>
                        <input
                          type="text"
                          value={field.options.join(", ")}
                          onChange={(e) =>
                            handleFieldChange(index, {
                              options: e.target.value.split(","),
                            })
                          }
                          placeholder="Option 1, Option 2, Option 3"
                          className={inputBase}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div
          className={`px-4 sm:px-6 py-3.5 border-t-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0 ${
            isDark ? "border-slate-700 bg-[#0F172A]" : "border-black bg-slate-50"
          }`}
        >
          <div className="min-w-0">
            {saveError && (
              <p className="text-xs font-bold text-rose-500">{saveError}</p>
            )}
            {saveSuccess && (
              <p className="text-xs font-bold text-emerald-500">{saveSuccess}</p>
            )}
            {!saveError && !saveSuccess && (
              <p className="text-[11px] text-slate-400">
                Changes apply immediately to{" "}
                <code className="font-mono">/recruitment/task-submmission</code>
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className={`border-2 rounded-[8px] px-4 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer ${
                isDark
                  ? "border-slate-600 bg-slate-800 text-slate-200 hover:bg-slate-700"
                  : "border-black bg-white hover:bg-slate-100"
              }`}
              style={{ fontFamily: "var(--font-bebas)", fontSize: "0.85rem" }}
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || loading}
              className={`inline-flex items-center gap-1.5 border-2 rounded-[8px] px-5 py-2 text-xs font-bold uppercase tracking-wider bg-[#5878AF] text-white cursor-pointer disabled:opacity-50 ${
                isDark
                  ? "border-slate-500 hover:bg-[#6A8BC4]"
                  : "border-black hover:bg-[#486390] shadow-[2px_2px_0px_#000]"
              }`}
              style={{ fontFamily: "var(--font-bebas)", fontSize: "0.85rem" }}
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? "Saving..." : "Save Form Settings"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
