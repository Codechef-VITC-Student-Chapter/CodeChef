"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Footer from "@/components/Footer/Footer";
import {
  CheckCircle2,
  AlertCircle,
  Lock,
  Upload,
  FileText,
  X,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";

const CornerBrackets = ({ color = "#000000" }: { color?: string }) => (
  <>
    <div
      style={{ borderColor: color }}
      className="absolute top-2.5 left-2.5 w-3.5 h-3.5 border-t-[2.5px] border-l-[2.5px] pointer-events-none"
    />
    <div
      style={{ borderColor: color }}
      className="absolute top-2.5 right-2.5 w-3.5 h-3.5 border-t-[2.5px] border-r-[2.5px] pointer-events-none"
    />
    <div
      style={{ borderColor: color }}
      className="absolute bottom-2.5 left-2.5 w-3.5 h-3.5 border-b-[2.5px] border-l-[2.5px] pointer-events-none"
    />
    <div
      style={{ borderColor: color }}
      className="absolute bottom-2.5 right-2.5 w-3.5 h-3.5 border-b-[2.5px] border-r-[2.5px] pointer-events-none"
    />
  </>
);

const MAX_PDF_BYTES = 5 * 1024 * 1024; // 5 MB

type FieldType = "text" | "textarea" | "url" | "select" | "file_pdf";

interface DeptSummary {
  value: string;
  label: string;
  isOpen: boolean;
  title: string;
}

interface TaskField {
  id: string;
  label: string;
  type: FieldType;
  required: boolean;
  placeholder?: string;
  helperText?: string;
  options?: string[];
  order?: number;
}

interface TaskFormConfig {
  department: string;
  isOpen: boolean;
  title: string;
  description: string;
  fields: TaskField[];
}

interface SelectedPdf {
  originalName: string;
  mimeType: string;
  size: number;
  dataBase64: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function isValidUrl(val: string): boolean {
  const trimmed = val.trim();
  if (!trimmed || trimmed.includes(" ")) return false;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    return (
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      Boolean(parsed.hostname && parsed.hostname.includes("."))
    );
  } catch {
    return false;
  }
}

function TaskSubmissionContent() {
  const searchParams = useSearchParams();
  const initialDeptParam = searchParams.get("dept") || "";

  const [pageLoading, setPageLoading] = useState(true);
  const [departments, setDepartments] = useState<DeptSummary[]>([]);
  const [loadError, setLoadError] = useState("");

  // Step 1: Verification state
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [regNo, setRegNo] = useState("");
  const [selectedDept, setSelectedDept] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [verifyFeedback, setVerifyFeedback] = useState<{
    type: "error" | "warning";
    message: string;
  } | null>(null);

  // Step 2: Dynamic form state
  const [activeConfig, setActiveConfig] = useState<TaskFormConfig | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<Record<string, SelectedPdf | null>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedAt, setSubmittedAt] = useState<string | null>(null);

  useEffect(() => {
    async function loadDepartments() {
      try {
        const res = await fetch("/api/task-submission/configs", { cache: "no-store" });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || "Unable to load task submission form.");
        }
        const list = Array.isArray(data.departments) ? (data.departments as DeptSummary[]) : [];
        setDepartments(list);

        if (initialDeptParam && list.some((d) => d.value === initialDeptParam)) {
          setSelectedDept(initialDeptParam);
        }
      } catch (err: unknown) {
        setLoadError(
          err instanceof Error ? err.message : "Failed to load task submission status."
        );
      } finally {
        setPageLoading(false);
      }
    }
    loadDepartments();
  }, [initialDeptParam]);

  const selectedDeptMeta = departments.find((d) => d.value === selectedDept);
  const isSelectedDeptClosed = Boolean(selectedDeptMeta && !selectedDeptMeta.isOpen);

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setVerifyFeedback(null);

    const cleanReg = regNo.trim().toUpperCase();
    if (!cleanReg) {
      setVerifyFeedback({
        type: "error",
        message: "Please enter your registration number.",
      });
      return;
    }
    if (!selectedDept) {
      setVerifyFeedback({
        type: "error",
        message: "Please select your department.",
      });
      return;
    }

    setVerifying(true);
    try {
      const res = await fetch("/api/task-submission/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reg_no: cleanReg, department: selectedDept }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.allowed || !data.config) {
        setVerifyFeedback({
          type: data.code === "ALREADY_SUBMITTED" ? "warning" : "error",
          message:
            data.message ||
            data.error ||
            "Could not verify your registration number for this department.",
        });
        return;
      }

      setRegNo(cleanReg);
      setActiveConfig(data.config as TaskFormConfig);
      setAnswers({});
      setFiles({});
      setFieldErrors({});
      setSubmitError("");
      setStep(2);
    } catch {
      setVerifyFeedback({
        type: "error",
        message: "Network error while verifying your registration. Please try again.",
      });
    } finally {
      setVerifying(false);
    }
  }

  function handleAnswerChange(fieldId: string, value: string) {
    setAnswers((prev) => ({ ...prev, [fieldId]: value }));
    if (fieldErrors[fieldId]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[fieldId];
        return next;
      });
    }
  }

  function handlePdfChange(fieldId: string, file: File | null) {
    if (!file) {
      setFiles((prev) => ({ ...prev, [fieldId]: null }));
      return;
    }

    const isPdf =
      file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setFieldErrors((prev) => ({
        ...prev,
        [fieldId]: "Only PDF (.pdf) files are allowed.",
      }));
      return;
    }
    if (file.size > MAX_PDF_BYTES) {
      setFieldErrors((prev) => ({
        ...prev,
        [fieldId]: `File is too large (${formatBytes(file.size)}). Maximum allowed size is 5 MB.`,
      }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      setFiles((prev) => ({
        ...prev,
        [fieldId]: {
          originalName: file.name,
          mimeType: "application/pdf",
          size: file.size,
          dataBase64: base64,
        },
      }));
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[fieldId];
        return next;
      });
    };
    reader.onerror = () => {
      setFieldErrors((prev) => ({
        ...prev,
        [fieldId]: "Failed to read the selected PDF file. Please try again.",
      }));
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!activeConfig) return;

    setSubmitError("");
    const newErrors: Record<string, string> = {};

    for (const field of activeConfig.fields) {
      if (field.type === "file_pdf") {
        if (field.required && !files[field.id]) {
          newErrors[field.id] = "Please upload a PDF file.";
        }
      } else {
        const val = (answers[field.id] || "").trim();
        if (field.required && !val) {
          newErrors[field.id] = "This field is required.";
        } else if (val && field.type === "url" && !isValidUrl(val)) {
          newErrors[field.id] = "Please enter a valid URL (e.g. https://github.com/user/repo).";
        }
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setFieldErrors(newErrors);
      setSubmitError("Please fix the highlighted fields before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const payloadFiles: Record<string, SelectedPdf> = {};
      for (const [k, v] of Object.entries(files)) {
        if (v) payloadFiles[k] = v;
      }

      const res = await fetch("/api/task-submission/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reg_no: regNo.trim().toUpperCase(),
          department: activeConfig.department,
          answers,
          files: payloadFiles,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSubmitError(data.error || "Failed to submit task. Please try again.");
        return;
      }

      setSubmittedAt(data.createdAt || new Date().toISOString());
      setStep(3);
    } catch {
      setSubmitError("Network error while submitting your task. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (pageLoading) {
    return (
      <div className="min-h-screen bg-[#4A6FA5] text-white flex flex-col items-center justify-center gap-4 px-4">
        <div className="w-12 h-12 border-4 border-[#ECE9C7] border-t-transparent rounded-full animate-spin" />
        <p
          className="text-2xl tracking-widest text-[#ECE9C7] uppercase text-center"
          style={{ fontFamily: "var(--font-bebas)" }}
        >
          Loading Task Submission Portal...
        </p>
      </div>
    );
  }

  const inputClass =
    "mt-1.5 block w-full px-3 py-2.5 border-2 border-black rounded-[8px] bg-white text-black font-sans placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm shadow-[3px_3px_0px_rgba(0,0,0,1)]";

  return (
    <div className="min-h-screen bg-[#4A6FA5] text-white flex flex-col relative overflow-x-hidden">
      {/* Header matching /recruitment */}
      <div className="flex flex-col items-center justify-center pt-20 sm:pt-24 pb-6 sm:pb-8 px-4 relative select-none z-10">
        <h1
          className="text-[84px] sm:text-[130px] md:text-[150px] font-normal leading-none tracking-[0.05em] text-white uppercase text-center"
          style={{ fontFamily: "var(--font-bebas)" }}
        >
          CODECHEF
        </h1>
        <span
          className="text-[44px] sm:text-[78px] md:text-[96px] font-normal leading-none text-transparent uppercase text-center"
          style={{
            fontFamily: "var(--font-bebas)",
            WebkitTextStroke: "2px #FFFFFF",
          }}
        >
          TASK SUBMISSION
        </span>
      </div>

      {/* Main Card Container */}
      <div className="max-w-4xl w-[92%] mx-auto mb-20 sm:mb-24 z-10 flex-grow">
        <div className="relative bg-[#ECE9C7] border-[3px] border-black rounded-[8px] p-5 sm:p-8 shadow-[8px_8px_0px_rgba(0,0,0,1)] text-black">
          <CornerBrackets color="#000000" />

          <h2
            className="text-black text-2xl sm:text-4xl font-normal uppercase leading-tight tracking-wider text-center border-b-2 border-black/10 pb-3 sm:pb-4"
            style={{ fontFamily: "var(--font-bebas)" }}
          >
            {step === 2 && activeConfig
              ? activeConfig.title
              : "Recruitment Task Submission Form"}
          </h2>

          <p className="font-sans text-xs sm:text-sm font-semibold text-neutral-700 text-center mt-3 mb-6">
            {step === 2 && activeConfig?.description
              ? activeConfig.description
              : "Enter your registered VIT Registration Number and select your applied department to unlock and submit your task."}
          </p>

          {loadError && (
            <div className="mb-6 p-4 border-2 border-black rounded-[8px] bg-red-100 text-red-800 shadow-[3px_3px_0px_#000] font-sans text-xs sm:text-sm font-bold flex items-center gap-2">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{loadError}</span>
            </div>
          )}

          {/* Step Indicator */}
          <div className="mb-8 px-4 sm:px-10 select-none">
            <div className="flex items-center justify-between relative">
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-[2px] bg-black/25 z-0" />
              {[
                { label: "Verify", stepNum: 1 },
                { label: "Task Details", stepNum: 2 },
                { label: "Submitted", stepNum: 3 },
              ].map((s) => (
                <div key={s.stepNum} className="flex flex-col items-center z-10 relative">
                  <div
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-black flex items-center justify-center text-base sm:text-lg transition-all shadow-[2px_2px_0px_rgba(0,0,0,1)] ${
                      step === s.stepNum
                        ? "bg-[#5878AF] text-white scale-110"
                        : step > s.stepNum
                        ? "bg-emerald-500 text-white"
                        : "bg-white text-black"
                    }`}
                    style={{ fontFamily: "var(--font-bebas)" }}
                  >
                    {step > s.stepNum ? "✓" : s.stepNum}
                  </div>
                  <span className="text-[10px] sm:text-xs font-bold text-black font-sans uppercase mt-1 bg-[#ECE9C7] px-1.5 py-0.5 rounded border border-black shadow-[1px_1px_0px_rgba(0,0,0,1)] whitespace-nowrap">
                    {s.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* ── STEP 1: Verify Registration Number + Department ── */}
          {step === 1 && (
            <form onSubmit={handleVerify} className="flex flex-col gap-4">
              <div>
                <label
                  htmlFor="task_reg_no"
                  className="text-sm font-bold text-black flex items-center font-sans uppercase tracking-wider"
                >
                  Registration Number <span className="text-red-600 ml-1">*</span>
                </label>
                <input
                  id="task_reg_no"
                  type="text"
                  value={regNo}
                  onChange={(e) => {
                    setRegNo(e.target.value.toUpperCase());
                    if (verifyFeedback) setVerifyFeedback(null);
                  }}
                  placeholder="e.g. 24BCE1234"
                  required
                  className={inputClass}
                />
                <p className="text-[11px] font-medium text-neutral-600 mt-1 font-sans">
                  Use the exact registration number you submitted in the recruitment form.
                </p>
              </div>

              <div>
                <label
                  htmlFor="task_department"
                  className="text-sm font-bold text-black flex items-center font-sans uppercase tracking-wider"
                >
                  Select Department <span className="text-red-600 ml-1">*</span>
                </label>
                <select
                  id="task_department"
                  value={selectedDept}
                  onChange={(e) => {
                    setSelectedDept(e.target.value);
                    if (verifyFeedback) setVerifyFeedback(null);
                  }}
                  required
                  className={inputClass}
                >
                  <option value="">Select your applied department</option>
                  {departments.map((dept) => (
                    <option key={dept.value} value={dept.value}>
                      {dept.label} {dept.isOpen ? "" : "(Closed)"}
                    </option>
                  ))}
                </select>
              </div>

              {isSelectedDeptClosed && (
                <div className="p-4 border-2 border-black rounded-[8px] bg-red-100 text-red-900 shadow-[3px_3px_0px_#000] font-sans text-xs sm:text-sm font-bold flex items-start gap-2.5">
                  <Lock className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                  <div>
                    Task submissions for{" "}
                    <span className="underline">{selectedDeptMeta?.label}</span> are currently closed.
                    Please contact your department lead if you believe this is a mistake.
                  </div>
                </div>
              )}

              {verifyFeedback && (
                <div
                  className={`p-4 border-2 border-black rounded-[8px] shadow-[3px_3px_0px_#000] font-sans text-xs sm:text-sm font-bold flex items-start gap-2.5 ${
                    verifyFeedback.type === "warning"
                      ? "bg-yellow-100 text-yellow-900"
                      : "bg-red-100 text-red-900"
                  }`}
                >
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <span>{verifyFeedback.message}</span>
                </div>
              )}

              <div className="mt-4 flex justify-end">
                <button
                  type="submit"
                  disabled={verifying || isSelectedDeptClosed}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#5878AF] text-white border-2 border-black rounded-[8px] px-7 py-2.5 text-base tracking-widest uppercase transition-all shadow-[3px_3px_0px_rgba(0,0,0,1)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_rgba(0,0,0,1)] hover:bg-[#486390] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  style={{ fontFamily: "var(--font-bebas)" }}
                >
                  {verifying ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      <span>Verify & Continue</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* ── STEP 2: Dynamic Department Task Form ── */}
          {step === 2 && activeConfig && (
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              {/* Verified Identity Strip */}
              <div className="bg-emerald-100 border-2 border-black rounded-[8px] px-4 py-3 shadow-[3px_3px_0px_#000] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-950 font-sans">
                  <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
                  <span>
                    Verified: <strong className="font-mono">{regNo}</strong> •{" "}
                    {selectedDeptMeta?.label || activeConfig.department}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setSubmitError("");
                    setFieldErrors({});
                  }}
                  className="text-xs font-bold underline text-emerald-900 hover:text-black cursor-pointer"
                >
                  Change
                </button>
              </div>

              {submitError && (
                <div className="p-4 border-2 border-black rounded-[8px] bg-red-100 text-red-900 shadow-[3px_3px_0px_#000] font-sans text-xs sm:text-sm font-bold flex items-start gap-2.5">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              {/* Dynamic Fields */}
              <div className="flex flex-col gap-5">
                {activeConfig.fields.map((field) => {
                  const err = fieldErrors[field.id];
                  const selectedFile = files[field.id];

                  return (
                    <div
                      key={field.id}
                      className="bg-white/60 border-2 border-black/15 rounded-[8px] p-4"
                    >
                      <label
                        htmlFor={`field_${field.id}`}
                        className="text-xs sm:text-sm font-bold text-black font-sans leading-snug block"
                      >
                        {field.label}
                        {field.required ? (
                          <span className="text-red-600 ml-1">*</span>
                        ) : (
                          <span className="text-neutral-500 font-normal text-xs ml-1.5">
                            (Optional)
                          </span>
                        )}
                      </label>

                      {field.helperText && (
                        <p className="text-[11px] font-medium text-neutral-600 mt-1 font-sans">
                          {field.helperText}
                        </p>
                      )}

                      {field.type === "text" && (
                        <input
                          id={`field_${field.id}`}
                          type="text"
                          value={answers[field.id] || ""}
                          onChange={(e) => handleAnswerChange(field.id, e.target.value)}
                          placeholder={field.placeholder || "Your answer"}
                          className={inputClass}
                        />
                      )}

                      {field.type === "url" && (
                        <input
                          id={`field_${field.id}`}
                          type="url"
                          value={answers[field.id] || ""}
                          onChange={(e) => handleAnswerChange(field.id, e.target.value)}
                          placeholder={field.placeholder || "https://..."}
                          className={inputClass}
                        />
                      )}

                      {field.type === "textarea" && (
                        <textarea
                          id={`field_${field.id}`}
                          rows={4}
                          value={answers[field.id] || ""}
                          onChange={(e) => handleAnswerChange(field.id, e.target.value)}
                          placeholder={field.placeholder || "Write your detailed answer here..."}
                          className={`${inputClass} resize-y`}
                        />
                      )}

                      {field.type === "select" && (
                        <select
                          id={`field_${field.id}`}
                          value={answers[field.id] || ""}
                          onChange={(e) => handleAnswerChange(field.id, e.target.value)}
                          className={inputClass}
                        >
                          <option value="">Select an option</option>
                          {(field.options || []).map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      )}

                      {field.type === "file_pdf" && (
                        <div className="mt-2">
                          {selectedFile ? (
                            <div className="flex items-center justify-between gap-3 bg-white border-2 border-black rounded-[8px] px-3.5 py-2.5 shadow-[3px_3px_0px_#000]">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <FileText className="w-5 h-5 text-red-600 shrink-0" />
                                <div className="min-w-0">
                                  <p className="text-xs sm:text-sm font-bold text-black truncate">
                                    {selectedFile.originalName}
                                  </p>
                                  <p className="text-[11px] text-neutral-500 font-mono">
                                    PDF • {formatBytes(selectedFile.size)}
                                  </p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handlePdfChange(field.id, null)}
                                className="p-1.5 rounded-[6px] border border-black bg-rose-50 text-rose-700 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer shrink-0"
                                title="Remove PDF"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <label
                              htmlFor={`field_${field.id}`}
                              className="flex flex-col items-center justify-center gap-1.5 border-2 border-dashed border-black rounded-[8px] bg-white hover:bg-slate-50 px-4 py-5 cursor-pointer transition-colors shadow-[3px_3px_0px_rgba(0,0,0,1)]"
                            >
                              <Upload className="w-5 h-5 text-[#5878AF]" />
                              <span className="text-xs sm:text-sm font-bold text-black font-sans">
                                Click to upload PDF
                              </span>
                              <span className="text-[11px] text-neutral-500 font-sans">
                                PDF format only • Max 5 MB
                              </span>
                              <input
                                id={`field_${field.id}`}
                                type="file"
                                accept="application/pdf,.pdf"
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0] || null;
                                  handlePdfChange(field.id, f);
                                  e.target.value = "";
                                }}
                              />
                            </label>
                          )}
                        </div>
                      )}

                      {err && (
                        <p className="text-red-600 text-xs font-semibold mt-1.5 font-sans">
                          {err}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-col-reverse sm:flex-row justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-1.5 bg-white text-black border-2 border-black rounded-[8px] px-6 py-2.5 text-base tracking-widest uppercase transition-all shadow-[3px_3px_0px_rgba(0,0,0,1)] active:translate-x-0.5 active:translate-y-0.5 hover:bg-slate-100 disabled:opacity-50 cursor-pointer"
                  style={{ fontFamily: "var(--font-bebas)" }}
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 bg-[#5878AF] text-white border-2 border-black rounded-[8px] px-8 py-2.5 text-base tracking-widest uppercase transition-all shadow-[3px_3px_0px_rgba(0,0,0,1)] active:translate-x-0.5 active:translate-y-0.5 hover:bg-[#486390] disabled:opacity-50 cursor-pointer"
                  style={{ fontFamily: "var(--font-bebas)" }}
                >
                  {submitting ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <span>Submit Task</span>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* ── STEP 3: Confirmation Screen ── */}
          {step === 3 && (
            <div className="bg-emerald-50 border-2 border-black rounded-[10px] p-6 sm:p-8 text-center shadow-[4px_4px_0px_#000] flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-full bg-emerald-500 border-2 border-black flex items-center justify-center shadow-[2px_2px_0px_#000]">
                <CheckCircle2 className="w-8 h-8 text-white" />
              </div>
              <h3
                className="text-3xl sm:text-4xl text-emerald-950 uppercase tracking-wider leading-tight"
                style={{ fontFamily: "var(--font-bebas)" }}
              >
                Task Submitted Successfully!
              </h3>
              <p className="font-sans text-xs sm:text-sm font-semibold text-emerald-900 max-w-md leading-relaxed">
                Your submission for{" "}
                <strong>{selectedDeptMeta?.label || selectedDept}</strong> under
                registration number <strong className="font-mono">{regNo}</strong> has
                been recorded. Your department lead can now review it directly in the
                recruitment dashboard.
              </p>
              {submittedAt && (
                <p className="text-[11px] font-mono text-emerald-800 mt-1">
                  Submitted on {new Date(submittedAt).toLocaleString("en-IN")}
                </p>
              )}
              <p className="text-[11px] font-sans text-neutral-600 mt-2">
                Note: Only one submission is allowed per candidate per department.
              </p>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default function TaskSubmissionPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#4A6FA5] text-white flex flex-col items-center justify-center gap-4 px-4">
          <div className="w-12 h-12 border-4 border-[#ECE9C7] border-t-transparent rounded-full animate-spin" />
          <p
            className="text-2xl tracking-widest text-[#ECE9C7] uppercase"
            style={{ fontFamily: "var(--font-bebas)" }}
          >
            Loading Task Submission Portal...
          </p>
        </div>
      }
    >
      <TaskSubmissionContent />
    </Suspense>
  );
}
