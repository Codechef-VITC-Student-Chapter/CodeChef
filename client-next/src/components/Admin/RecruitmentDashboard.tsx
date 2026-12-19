"use client";

import React, { useState, useTransition, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import ManageAdminsModal from "./ManageAdminsModal";
import TaskFormManagerModal from "./TaskFormManagerModal";
import {
  Search,
  Download,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  ExternalLink,
  Mail,
  Phone,
  GraduationCap,
  Sparkles,
  Eye,
  X,
  RotateCcw,
  SlidersHorizontal,
  Check,
  AlertTriangle,
  FileSpreadsheet,
  Building,
  UserCheck,
  UserX,
  FileText,
  Save,
  ChevronDown,
  ChevronUp,
  Copy,
  CheckCheck,
  Maximize2,
  Minimize2,
  Trash2,
  ClipboardList,
} from "lucide-react";

const GithubIcon = ({ className = "w-3.5 h-3.5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
  </svg>
);

const LinkedinIcon = ({ className = "w-3.5 h-3.5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.69 1.69 0 1 0 0-3.38 1.69 1.69 0 0 0 0 3.38m1.39 9.74v-8.37H5.07v8.37h2.78z" />
  </svg>
);

// ─── Department config ────────────────────────────────────────────────────────
const DEPARTMENTS = [
  { value: "", label: "All Departments" },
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

// Department-specific column definitions
const DEPT_COLUMNS: Record<string, Array<{ key: string; label: string }>> = {
  competitive_programming: [
    { key: "cpProfile", label: "CP Profile" },
    { key: "linkedin", label: "LinkedIn" },
    { key: "whyCp", label: "Why CP?" },
    { key: "cpExperience", label: "CP Experience" },
    { key: "weeklyContests", label: "Weekly Contests" },
  ],
  projects: [
    { key: "github", label: "GitHub" },
    { key: "linkedin", label: "LinkedIn" },
    { key: "resume", label: "Resume" },
    { key: "whyProjects", label: "Why Projects?" },
    { key: "hackathon1_select", label: "Problem 1" },
    { key: "hackathon1_contribution", label: "Contribution 1" },
    { key: "hackathon1_proposal", label: "Proposal 1" },
    { key: "hackathon2_select", label: "Problem 2" },
    { key: "hackathon2_contribution", label: "Contribution 2" },
    { key: "hackathon2_proposal", label: "Proposal 2" },
  ],
  web_development: [
    { key: "github", label: "GitHub" },
    { key: "linkedin", label: "LinkedIn" },
    { key: "techStack", label: "Tech Stack" },
    { key: "webDevCourse", label: "Course Done?" },
    { key: "whichCourse", label: "Course Details" },
  ],
  design: [
    { key: "designSkills", label: "Design Skills" },
    { key: "whyDesign", label: "Why Design?" },
    { key: "yourWork", label: "Work Details" },
    { key: "designPortfolio", label: "Portfolio" },
  ],
  management: [
    { key: "hostelerORdayscholar", label: "Hosteler/Day Scholar" },
    { key: "otherClub", label: "Other Club" },
    { key: "roleInCurrentClub", label: "Role in Club" },
    { key: "handleSituation", label: "Situation Handling" },
    { key: "strength", label: "Strength" },
    { key: "effectiveComm", label: "Communication" },
  ],
  marketing_and_outreach: [
    { key: "hostelerORdayscholar", label: "Hosteler/Day Scholar" },
    { key: "secureSponsors", label: "Securing Sponsors" },
    { key: "promoteEvent", label: "Promote Event" },
    { key: "moreParticipants", label: "More Participants" },
  ],
  social_media_and_content: [
    { key: "pod", label: "Pod" },
    { key: "niche", label: "Niche" },
    { key: "softwareForVideoEditing", label: "Video Editing Software" },
  ],
  finance: [
    { key: "whyFinance", label: "Why Finance?" },
    { key: "excel", label: "MS Excel?" },
    { key: "financialAwareness", label: "Financial Awareness" },
  ],
};

const COMMON_COLUMNS = [
  { key: "name", label: "Name" },
  { key: "reg_no", label: "Reg No" },
  { key: "vit_email", label: "VIT Email" },
  { key: "phone_no", label: "Phone" },
  { key: "degree", label: "Degree" },
  { key: "branch", label: "Branch" },
  { key: "cgpa", label: "CGPA" },
  { key: "experience", label: "Experience" },
  { key: "whyJoin", label: "Why Join?" },
];

export type EvaluationStatus = "PENDING" | "SHORTLISTED" | "REJECTED";

export interface Applicant {
  _id: string;
  name: string;
  reg_no: string;
  vit_email: string;
  phone_no: string;
  degree: string;
  branch: string;
  experience: string;
  whyJoin: string;
  department: string;
  cgpa: string;
  deptFields: Record<string, unknown>;
  createdAt: string;
  isActive: boolean;
  status?: EvaluationStatus;
  statusUpdatedAt?: string;
  statusUpdatedBy?: string;
  evaluationNotes?: string;
}

interface Admin {
  _id: string;
  email: string;
  department: string;
  isActive: boolean;
  createdAt: string;
}

interface TaskSubmissionAnswer {
  fieldId: string;
  label: string;
  type: string;
  value: string;
}

interface TaskSubmissionFile {
  fieldId: string;
  fieldLabel: string;
  originalName: string;
  mimeType: string;
  size: number;
}

interface TaskSubmission {
  _id: string;
  applicantId: string;
  reg_no: string;
  department: string;
  answers: TaskSubmissionAnswer[];
  files: TaskSubmissionFile[];
  createdAt: string;
}

function formatFileSize(bytes: number): string {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

interface Session {
  email: string;
  role: "super_admin" | "admin";
  department: string | null;
}

// All mutating calls go through Next.js API proxy routes (server-side) to avoid CORS issues.
const PROXY_BASE = "/api/admin";

// ─── URL Sanitizer & Link Detection Helpers ─────────────────────────────────
function formatUrl(url: unknown): string {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

function isUrlLike(val: unknown): boolean {
  if (!val || typeof val !== "string") return false;
  const trimmed = val.trim();
  if (!trimmed || trimmed.includes(" ") || trimmed.length < 4) return false;
  return (
    /^https?:\/\//i.test(trimmed) ||
    /^(?:www\.)?[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+(?:\/[^\s]*)?$/i.test(trimmed)
  );
}

// ─── CSV Export Function ──────────────────────────────────────────────────────
function exportCSV(
  applicants: Applicant[],
  dept: string,
  statusFilter: string
) {
  if (applicants.length === 0) return;
  const deptCols = dept && DEPT_COLUMNS[dept] ? DEPT_COLUMNS[dept] : [];
  const headers = [
    { key: "status", label: "Recruitment Status" },
    ...COMMON_COLUMNS,
    ...deptCols,
    { key: "department", label: "Department" },
    { key: "evaluationNotes", label: "Evaluation Notes" },
    { key: "statusUpdatedBy", label: "Evaluated By" },
    { key: "createdAt", label: "Submitted At" },
  ];

  const rows = applicants.map((a) => {
    const row: Record<string, string> = {};
    row["Recruitment Status"] = a.status || "PENDING";
    for (const col of COMMON_COLUMNS)
      row[col.label] = String(a[col.key as keyof Applicant] ?? "");
    for (const col of deptCols)
      row[col.label] = String(a.deptFields?.[col.key] ?? "");
    row["Department"] = DEPT_LABEL[a.department] || a.department;
    row["Evaluation Notes"] = a.evaluationNotes || "";
    row["Evaluated By"] = a.statusUpdatedBy || "";
    row["Submitted At"] = new Date(a.createdAt).toLocaleString("en-IN");
    return row;
  });

  const headerLabels = headers.map((h) => h.label);
  const csv = [
    headerLabels.join(","),
    ...rows.map((row) =>
      headerLabels
        .map((h) => `"${String(row[h] ?? "").replace(/"/g, '""')}"`)
        .join(",")
    ),
  ].join("\n");

  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `codechef_recruitment_${dept || "all"}_${statusFilter.toLowerCase()}_${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── Status Badge Component ───────────────────────────────────────────────────
function StatusBadge({
  status,
  isDark = false,
}: {
  status?: EvaluationStatus;
  isDark?: boolean;
}) {
  const current = status || "PENDING";
  if (current === "SHORTLISTED") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] border-2 font-bold text-xs uppercase tracking-wider ${
          isDark
            ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-300 shadow-[2px_2px_0px_#022c22]"
            : "border-emerald-950 bg-emerald-100 text-emerald-900 shadow-[2px_2px_0px_#064e3b]"
        }`}
      >
        <CheckCircle2 className={`w-3.5 h-3.5 ${isDark ? "text-emerald-400" : "text-emerald-700"}`} />
        Shortlisted
      </span>
    );
  }
  if (current === "REJECTED") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] border-2 font-bold text-xs uppercase tracking-wider ${
          isDark
            ? "border-rose-500/60 bg-rose-500/15 text-rose-300 shadow-[2px_2px_0px_#4c0519]"
            : "border-rose-950 bg-rose-100 text-rose-900 shadow-[2px_2px_0px_#881337]"
        }`}
      >
        <XCircle className={`w-3.5 h-3.5 ${isDark ? "text-rose-400" : "text-rose-700"}`} />
        Rejected
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] border-2 font-bold text-xs uppercase tracking-wider ${
        isDark
          ? "border-amber-500/60 bg-amber-500/15 text-amber-300 shadow-[2px_2px_0px_#451a03]"
          : "border-amber-950 bg-amber-100 text-amber-900 shadow-[2px_2px_0px_#78350f]"
      }`}
    >
      <Clock className={`w-3.5 h-3.5 ${isDark ? "text-amber-400" : "text-amber-700"}`} />
      Pending
    </span>
  );
}

// ─── Main Recruitment Dashboard Component ─────────────────────────────────────
export default function RecruitmentDashboard({
  initialApplicants,
  total,
  session,
  admins: initialAdmins,
  token,
  activeDept,
  isDark = false,
}: {
  initialApplicants: Applicant[];
  total: number;
  session: Session;
  admins: Admin[];
  token: string;
  activeDept: string;
  isDark?: boolean;
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();

  // State
  const [applicants, setApplicants] = useState<Applicant[]>(initialApplicants);
  const [admins, setAdmins] = useState<Admin[]>(initialAdmins);
  const [selectedDept, setSelectedDept] = useState(activeDept);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | EvaluationStatus>("ALL");
  const [branchFilter, setBranchFilter] = useState<string>("ALL");
  const [taskSubmittedOnly, setTaskSubmittedOnly] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedApplicant, setSelectedApplicant] = useState<Applicant | null>(null);
  const [showAdminsModal, setShowAdminsModal] = useState(false);
  const [showTaskFormModal, setShowTaskFormModal] = useState(false);
  const [taskSubmissions, setTaskSubmissions] = useState<TaskSubmission[]>([]);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [bulkUpdating, setBulkUpdating] = useState(false);
  const [notesDraft, setNotesDraft] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<Applicant | null>(null);
  const [deleting, setDeleting] = useState(false);

  const isSuperAdmin = session.role === "super_admin";
  const dark = isSuperAdmin && isDark;

  // Sync state when server component refreshes (e.g., department switch or router.refresh)
  const [prevInitialApplicants, setPrevInitialApplicants] = useState(initialApplicants);
  if (initialApplicants !== prevInitialApplicants) {
    setPrevInitialApplicants(initialApplicants);
    setApplicants(initialApplicants);
  }

  const [prevActiveDept, setPrevActiveDept] = useState(activeDept);
  if (activeDept !== prevActiveDept) {
    setPrevActiveDept(activeDept);
    setSelectedDept(activeDept);
  }

  // Auto-dismiss toast after 4s
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Fetch task submissions (protected proxy route; strictly read-only)
  useEffect(() => {
    let active = true;
    async function loadTaskSubmissions() {
      try {
        const query =
          isSuperAdmin && selectedDept
            ? `?dept=${encodeURIComponent(selectedDept)}`
            : "";
        const res = await fetch(`${PROXY_BASE}/task-submissions${query}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = await res.json().catch(() => ({}));
        if (active && Array.isArray(data.submissions)) {
          setTaskSubmissions(data.submissions as TaskSubmission[]);
        }
      } catch {
        // Non-blocking: recruitment table remains usable even if task submissions fail to fetch
      }
    }
    loadTaskSubmissions();
    return () => {
      active = false;
    };
  }, [isSuperAdmin, selectedDept]);

  const taskSubmissionsByKey = useMemo(() => {
    const map = new Map<string, TaskSubmission>();
    for (const sub of taskSubmissions) {
      map.set(`${sub.department}:${sub.reg_no.trim().toUpperCase()}`, sub);
    }
    return map;
  }, [taskSubmissions]);

  const selectedTaskSubmission = useMemo(() => {
    if (!selectedApplicant) return null;
    const key = `${selectedApplicant.department}:${selectedApplicant.reg_no
      .trim()
      .toUpperCase()}`;
    return taskSubmissionsByKey.get(key) || null;
  }, [selectedApplicant, taskSubmissionsByKey]);

  // 6 Accordion sections state (default: all expanded for immediate review)
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    academic: true,
    profiles: true,
    motivation: true,
    department: true,
    task: true,
    notes: true,
  });

  const [copiedField, setCopiedField] = useState<string | null>(null);

  function handleCopy(text: string, fieldKey: string) {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedField(fieldKey);
      setTimeout(() => setCopiedField(null), 2000);
    }
  }

  function toggleSection(sectionKey: string) {
    setOpenSections((prev) => ({
      ...prev,
      [sectionKey]: !prev[sectionKey],
    }));
  }

  function setAllSections(open: boolean) {
    setOpenSections({
      academic: open,
      profiles: open,
      motivation: open,
      department: open,
      task: open,
      notes: open,
    });
  }

  // Body scroll lock while drawer is open
  useEffect(() => {
    if (selectedApplicant) {
      const originalStyle = window.getComputedStyle(document.body).overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalStyle;
      };
    }
  }, [selectedApplicant]);

  // Open candidate details drawer and initialize notes
  function openCandidateDrawer(applicant: Applicant) {
    setSelectedApplicant(applicant);
    setNotesDraft(applicant.evaluationNotes || "");
  }

  // Escape key closes delete confirmation overlay first, or drawer
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (deleteConfirm && !deleting) {
          setDeleteConfirm(null);
        } else if (!deleteConfirm) {
          setSelectedApplicant(null);
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [deleteConfirm, deleting]);

  // Columns for current department view
  const deptCols =
    selectedDept && DEPT_COLUMNS[selectedDept]
      ? DEPT_COLUMNS[selectedDept]
      : isSuperAdmin && !selectedDept
      ? []
      : DEPT_COLUMNS[session.department || ""] || [];

  // Extract unique branches for filter dropdown
  const uniqueBranches = useMemo(() => {
    const set = new Set<string>();
    applicants.forEach((a) => {
      if (a.branch && a.branch.trim()) set.add(a.branch.trim());
    });
    return Array.from(set).sort();
  }, [applicants]);

  // Dynamic Statistics Calculations
  const stats = useMemo(() => {
    let shortlisted = 0;
    let rejected = 0;
    let pending = 0;

    applicants.forEach((a) => {
      const st = a.status || "PENDING";
      if (st === "SHORTLISTED") shortlisted++;
      else if (st === "REJECTED") rejected++;
      else pending++;
    });

    return {
      total: applicants.length,
      shortlisted,
      rejected,
      pending,
    };
  }, [applicants]);

  // Department counts for super admin overview
  const deptCounts = useMemo(() => {
    return applicants.reduce<Record<string, number>>((acc, a) => {
      acc[a.department] = (acc[a.department] || 0) + 1;
      return acc;
    }, {});
  }, [applicants]);

  // Filtered applicants
  const filteredApplicants = useMemo(() => {
    let result = applicants;

    // Status filter
    if (statusFilter !== "ALL") {
      result = result.filter((a) => (a.status || "PENDING") === statusFilter);
    }

    // Branch filter
    if (branchFilter !== "ALL") {
      result = result.filter((a) => a.branch === branchFilter);
    }

    // Task submitted filter
    if (taskSubmittedOnly) {
      result = result.filter((a) =>
        taskSubmissionsByKey.has(
          `${a.department}:${a.reg_no.trim().toUpperCase()}`
        )
      );
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((a) => {
        const nameMatch = a.name.toLowerCase().includes(q);
        const regMatch = a.reg_no.toLowerCase().includes(q);
        const emailMatch = a.vit_email.toLowerCase().includes(q);
        const phoneMatch = a.phone_no.toLowerCase().includes(q);
        const deptMatch = (DEPT_LABEL[a.department] || a.department)
          .toLowerCase()
          .includes(q);
        const techMatch = String(a.deptFields?.techStack || "")
          .toLowerCase()
          .includes(q);
        return (
          nameMatch ||
          regMatch ||
          emailMatch ||
          phoneMatch ||
          deptMatch ||
          techMatch
        );
      });
    }

    return result;
  }, [
    applicants,
    statusFilter,
    branchFilter,
    taskSubmittedOnly,
    taskSubmissionsByKey,
    searchQuery,
  ]);

  // Dynamically extract and normalize all portfolio and profile links
  const portfolioLinks = useMemo(() => {
    if (!selectedApplicant) return [];
    const links: Array<{
      label: string;
      url: string;
      className: string;
      icon: React.ReactNode;
    }> = [];

    const deptFields = selectedApplicant.deptFields || {};

    // 1. GitHub
    if (isUrlLike(deptFields.github)) {
      links.push({
        label: "GitHub Profile",
        url: formatUrl(deptFields.github),
        className:
          "border-black bg-slate-100 hover:bg-black hover:text-white text-slate-900",
        icon: <GithubIcon className="w-4 h-4" />,
      });
    }

    // 2. LinkedIn
    if (isUrlLike(deptFields.linkedin)) {
      links.push({
        label: "LinkedIn Profile",
        url: formatUrl(deptFields.linkedin),
        className:
          "border-blue-950 bg-blue-50 text-blue-900 hover:bg-blue-600 hover:text-white",
        icon: <LinkedinIcon className="w-4 h-4" />,
      });
    }

    // 3. Design Portfolio
    if (isUrlLike(deptFields.designPortfolio)) {
      links.push({
        label: "Design Portfolio",
        url: formatUrl(deptFields.designPortfolio),
        className:
          "border-rose-950 bg-rose-50 text-rose-900 hover:bg-rose-600 hover:text-white",
        icon: <Sparkles className="w-4 h-4" />,
      });
    }

    // 4. CP Profile
    if (isUrlLike(deptFields.cpProfile)) {
      links.push({
        label: "CP Profile (CodeChef / LeetCode)",
        url: formatUrl(deptFields.cpProfile),
        className:
          "border-amber-950 bg-amber-50 text-amber-900 hover:bg-amber-600 hover:text-white",
        icon: <ExternalLink className="w-4 h-4" />,
      });
    }

    // 5. Resume
    if (isUrlLike(deptFields.resume)) {
      links.push({
        label: "Resume Document",
        url: formatUrl(deptFields.resume),
        className:
          "border-purple-950 bg-purple-50 text-purple-900 hover:bg-purple-600 hover:text-white",
        icon: <FileText className="w-4 h-4" />,
      });
    }

    // 6. Any other field in deptFields containing a valid link/URL
    const standardKeys = [
      "github",
      "linkedin",
      "designPortfolio",
      "cpProfile",
      "resume",
    ];
    Object.entries(deptFields).forEach(([key, val]) => {
      if (!standardKeys.includes(key) && isUrlLike(val)) {
        const matchedCol = DEPT_COLUMNS[
          selectedApplicant.department
        ]?.find((c) => c.key === key);
        const label = matchedCol?.label || key;
        links.push({
          label: `${label}`,
          url: formatUrl(val),
          className:
            "border-slate-800 bg-slate-50 text-slate-900 hover:bg-slate-800 hover:text-white",
          icon: <ExternalLink className="w-4 h-4" />,
        });
      }
    });

    return links;
  }, [selectedApplicant]);

  // Handle department filter change
  function handleDeptChange(dept: string) {
    setSelectedDept(dept);
    setSelectedIds([]);
    startTransition(() => {
      router.push(`/admin/recruitment${dept ? `?dept=${dept}` : ""}`);
      router.refresh();
    });
  }

  // ─── Single Candidate Evaluation Action ─────────────────────────────────────
  async function handleStatusChange(
    applicantId: string,
    newStatus: EvaluationStatus,
    e?: React.MouseEvent
  ) {
    if (e) e.stopPropagation();
    setUpdatingId(applicantId);

    const previousApplicants = applicants;
    const previousSelected = selectedApplicant;

    // Optimistic UI update
    setApplicants((prev) =>
      prev.map((a) =>
        a._id === applicantId
          ? {
              ...a,
              status: newStatus,
              statusUpdatedAt: new Date().toISOString(),
              statusUpdatedBy: session.email,
            }
          : a
      )
    );

    if (selectedApplicant && selectedApplicant._id === applicantId) {
      setSelectedApplicant((prev) =>
        prev
          ? {
              ...prev,
              status: newStatus,
              statusUpdatedAt: new Date().toISOString(),
              statusUpdatedBy: session.email,
            }
          : null
      );
    }

    try {
      const res = await fetch(`${PROXY_BASE}/applicants/${applicantId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to update status");
      }

      const targetApplicant = previousApplicants.find((a) => a._id === applicantId);
      const name = targetApplicant?.name || "Candidate";
      setToast({
        type: "success",
        message: `${name} marked as ${newStatus} successfully.`,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Network error";
      setApplicants(previousApplicants);
      setSelectedApplicant(previousSelected);
      setToast({ type: "error", message: msg });
      startTransition(() => router.refresh());
    } finally {
      setUpdatingId(null);
    }
  }

  // ─── Save Evaluation Notes ──────────────────────────────────────────────────
  async function handleSaveNotes() {
    if (!selectedApplicant) return;
    setSavingNotes(true);
    try {
      const res = await fetch(
        `${PROXY_BASE}/applicants/${selectedApplicant._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: selectedApplicant.status || "PENDING",
            notes: notesDraft,
          }),
        }
      );

      if (!res.ok) throw new Error("Failed to save evaluation notes");

      setApplicants((prev) =>
        prev.map((a) =>
          a._id === selectedApplicant._id
            ? { ...a, evaluationNotes: notesDraft }
            : a
        )
      );

      setSelectedApplicant((prev) =>
        prev ? { ...prev, evaluationNotes: notesDraft } : null
      );

      setToast({ type: "success", message: "Evaluation notes saved." });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error saving notes";
      setToast({ type: "error", message: msg });
    } finally {
      setSavingNotes(false);
    }
  }

  // ─── Bulk Evaluation Action ─────────────────────────────────────────────────
  async function handleBulkStatusChange(newStatus: EvaluationStatus) {
    if (selectedIds.length === 0) return;
    const count = selectedIds.length;
    if (
      !confirm(
        `Are you sure you want to mark ${count} selected candidate${
          count > 1 ? "s" : ""
        } as ${newStatus}?`
      )
    ) {
      return;
    }

    setBulkUpdating(true);
    const previousApplicants = applicants;

    // Optimistic UI update
    setApplicants((prev) =>
      prev.map((a) =>
        selectedIds.includes(a._id)
          ? {
              ...a,
              status: newStatus,
              statusUpdatedAt: new Date().toISOString(),
              statusUpdatedBy: session.email,
            }
          : a
      )
    );

    try {
      const res = await fetch(`${PROXY_BASE}/applicants/bulk-status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ids: selectedIds, status: newStatus }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to perform bulk update");
      }

      setToast({
        type: "success",
        message: `${count} candidate${count > 1 ? "s" : ""} marked as ${newStatus}.`,
      });
      setSelectedIds([]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Bulk update failed";
      setApplicants(previousApplicants);
      setToast({ type: "error", message: msg });
      startTransition(() => router.refresh());
    } finally {
      setBulkUpdating(false);
    }
  }

  // ─── Selection Helpers ──────────────────────────────────────────────────────
  const allFilteredSelected =
    filteredApplicants.length > 0 &&
    filteredApplicants.every((a) => selectedIds.includes(a._id));

  function toggleSelectAll() {
    if (allFilteredSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredApplicants.map((a) => a._id));
    }
  }

  function toggleSelectOne(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  // ─── Archive / Deactivate ───────────────────────────────────────────────────
  async function handleArchiveApplicant(id: string, e?: React.MouseEvent) {
    if (e) e.stopPropagation();
    if (!confirm("Archive this applicant? They won't appear in the active list."))
      return;

    try {
      const res = await fetch(`${PROXY_BASE}/applicants/${id}/deactivate`, {
        method: "PATCH",
        headers: {},
      });
      if (!res.ok) throw new Error("Failed to archive applicant");

      setApplicants((prev) => prev.filter((a) => a._id !== id));
      if (selectedApplicant?._id === id) setSelectedApplicant(null);
      setToast({ type: "info", message: "Applicant archived successfully." });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error archiving";
      setToast({ type: "error", message: msg });
    }
  }

  // ─── Hard Delete Applicant (Super Admin Only) ─────────────────────────────
  async function handleDeleteApplicant() {
    if (!deleteConfirm) return;
    setDeleting(true);
    try {
      const res = await fetch(`${PROXY_BASE}/applicants/${deleteConfirm._id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to delete applicant");
      }

      setApplicants((prev) => prev.filter((a) => a._id !== deleteConfirm._id));
      setSelectedIds((prev) => prev.filter((id) => id !== deleteConfirm._id));
      if (selectedApplicant?._id === deleteConfirm._id) setSelectedApplicant(null);
      setToast({ type: "success", message: `${deleteConfirm.name} has been permanently deleted.` });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error deleting applicant";
      setToast({ type: "error", message: msg });
    } finally {
      setDeleting(false);
      setDeleteConfirm(null);
    }
  }

  // Helper to safely render cell links or text (ellipsized in table cells, full wrap in drawer)
  function renderCellContent(val: unknown, truncateText = false) {
    if (val === null || val === undefined || val === "") return "—";
    const str = String(val).trim();
    if (isUrlLike(str)) {
      const href = formatUrl(str);
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className={`inline-flex items-center gap-1 font-bold underline transition-colors whitespace-nowrap ${
            dark ? "text-sky-400 hover:text-sky-300" : "text-[#2563EB] hover:text-black"
          }`}
        >
          <span>Open Link</span>
          <ExternalLink className="w-3 h-3 shrink-0" />
        </a>
      );
    }
    if (truncateText) {
      return (
        <span
          title={str}
          className={`block max-w-[170px] sm:max-w-[200px] truncate text-xs ${
            dark ? "text-slate-300" : "text-slate-700"
          }`}
        >
          {str}
        </span>
      );
    }
    return (
      <span className="whitespace-pre-wrap break-words break-all [overflow-wrap:anywhere] min-w-0 max-w-full">
        {str}
      </span>
    );
  }

  return (
    <div className="flex flex-col gap-5 sm:gap-7 pb-16 min-w-0">
      {/* ── Toast Notification ────────────────────────────────────────── */}
      {toast && (
        <div
          className={`fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-6 sm:right-6 sm:max-w-sm z-50 flex items-center justify-between gap-3 px-4 py-3 rounded-[10px] border-2 font-sans text-xs sm:text-sm font-bold ${
            dark
              ? "border-slate-600 bg-[#111827] text-slate-100 shadow-[4px_4px_0px_#020617]"
              : "border-black bg-white shadow-[4px_4px_0px_#000]"
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {toast.type === "success" && (
              <CheckCircle2 className={`w-5 h-5 shrink-0 ${dark ? "text-emerald-400" : "text-emerald-600"}`} />
            )}
            {toast.type === "error" && (
              <XCircle className={`w-5 h-5 shrink-0 ${dark ? "text-rose-400" : "text-rose-600"}`} />
            )}
            {toast.type === "info" && (
              <Sparkles className={`w-5 h-5 shrink-0 ${dark ? "text-sky-400" : "text-blue-600"}`} />
            )}
            <span className="break-words">{toast.message}</span>
          </div>
          <button
            onClick={() => setToast(null)}
            className={`ml-1 shrink-0 ${dark ? "text-slate-400 hover:text-white" : "text-slate-400 hover:text-black"}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ── Page Title Row ────────────────────────────────────────────── */}
      <div
        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-3 border-b-2 ${
          dark ? "border-slate-800" : "border-black/10"
        }`}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
            <h1
              className={`text-3xl sm:text-5xl uppercase tracking-widest font-black leading-none ${
                dark ? "text-slate-50" : "text-black"
              }`}
              style={{ fontFamily: "var(--font-bebas)" }}
            >
              Recruitment Command Center
            </h1>
            <span
              className={`inline-flex items-center gap-1.5 border-2 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-black uppercase tracking-wider ${
                dark
                  ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/40 shadow-[2px_2px_0px_#020617]"
                  : "bg-emerald-100 text-emerald-900 border-emerald-950 shadow-[2px_2px_0px_#064e3b]"
              }`}
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className={`relative inline-flex rounded-full h-2 w-2 ${dark ? "bg-emerald-400" : "bg-emerald-600"}`}></span>
              </span>
              Active Cycle
            </span>
          </div>
          <p className={`text-xs sm:text-sm font-semibold mt-1.5 font-sans ${dark ? "text-slate-400" : "text-slate-600"}`}>
            Review applications, evaluate candidates with instant Shortlist /
            Reject decisions, and manage recruitment selections.
          </p>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
          <button
            onClick={() => setShowTaskFormModal(true)}
            className={`flex-1 sm:flex-none justify-center border-2 rounded-[8px] px-3.5 sm:px-4 py-2 sm:py-2.5 text-xs font-bold uppercase tracking-widest transition-all active:translate-x-0.5 active:translate-y-0.5 cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              dark
                ? "border-slate-500 bg-slate-800 text-sky-300 hover:bg-slate-700 shadow-[3px_3px_0px_#020617]"
                : "border-black bg-white text-[#5878AF] hover:bg-[#ECE9C7] shadow-[3px_3px_0px_rgba(0,0,0,1)] active:shadow-[1px_1px_0px_rgba(0,0,0,1)]"
            }`}
            style={{ fontFamily: "var(--font-bebas)", fontSize: "0.9rem" }}
          >
            <ClipboardList className="w-4 h-4" />
            Task Form Settings
          </button>

          {isSuperAdmin && (
            <button
              onClick={() => setShowAdminsModal(true)}
              className={`flex-1 sm:flex-none justify-center border-2 rounded-[8px] px-3.5 sm:px-4 py-2 sm:py-2.5 text-xs font-bold uppercase tracking-widest bg-[#5878AF] text-white transition-all active:translate-x-0.5 active:translate-y-0.5 cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                dark
                  ? "border-slate-500 hover:bg-[#6A8BC4] shadow-[3px_3px_0px_#020617]"
                  : "border-black hover:bg-[#486390] shadow-[3px_3px_0px_rgba(0,0,0,1)] active:shadow-[1px_1px_0px_rgba(0,0,0,1)]"
              }`}
              style={{ fontFamily: "var(--font-bebas)", fontSize: "0.9rem" }}
            >
              <Users className="w-4 h-4" />
              Manage Admins
            </button>
          )}

          <button
            onClick={() =>
              exportCSV(filteredApplicants, selectedDept, statusFilter)
            }
            className={`flex-1 sm:flex-none justify-center border-2 rounded-[8px] px-3.5 sm:px-4 py-2 sm:py-2.5 text-xs font-bold uppercase tracking-widest transition-all active:translate-x-0.5 active:translate-y-0.5 cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              dark
                ? "border-slate-600 bg-slate-800 text-[#ECE9C7] hover:bg-slate-700 shadow-[3px_3px_0px_#020617]"
                : "border-black bg-[#ECE9C7] text-black hover:bg-[#dedab0] shadow-[3px_3px_0px_rgba(0,0,0,1)] active:shadow-[1px_1px_0px_rgba(0,0,0,1)]"
            }`}
            style={{ fontFamily: "var(--font-bebas)", fontSize: "0.9rem" }}
          >
            <Download className="w-4 h-4" />
            Export CSV ({filteredApplicants.length})
          </button>
        </div>
      </div>

      {/* ── Dynamic Statistics Dashboard ──────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {/* Total Applicants */}
        <button
          onClick={() => setStatusFilter("ALL")}
          className={`border-2 rounded-[12px] p-3 sm:p-4 text-left transition-all cursor-pointer hover:-translate-y-0.5 ${
            dark
              ? `border-slate-700 bg-[#111827] text-slate-100 shadow-[3px_3px_0px_#020617] sm:shadow-[4px_4px_0px_#020617] ${
                  statusFilter === "ALL" ? "ring-4 ring-slate-500/35 bg-[#162033] border-slate-500" : ""
                }`
              : `border-black bg-white shadow-[3px_3px_0px_#000] sm:shadow-[4px_4px_0px_#000] ${
                  statusFilter === "ALL" ? "ring-4 ring-black/20 bg-slate-50 border-black" : ""
                }`
          }`}
        >
          <div className="flex items-center justify-between mb-1.5 sm:mb-2 gap-1">
            <span
              className={`text-xs uppercase tracking-widest font-black truncate ${
                dark ? "text-slate-400" : "text-slate-500"
              }`}
              style={{ fontFamily: "var(--font-bebas)", fontSize: "0.85rem" }}
            >
              Total Applicants
            </span>
            <div
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-[8px] border flex items-center justify-center shrink-0 ${
                dark ? "bg-slate-800 border-slate-600" : "bg-slate-100 border-black"
              }`}
            >
              <Users className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${dark ? "text-slate-200" : "text-slate-800"}`} />
            </div>
          </div>
          <div
            className={`text-3xl sm:text-4xl font-black leading-none ${dark ? "text-white" : "text-black"}`}
            style={{ fontFamily: "var(--font-bebas)" }}
          >
            {stats.total}
          </div>
          <div className={`text-[11px] sm:text-[12px] font-semibold mt-1 flex items-center gap-1 flex-wrap ${dark ? "text-slate-400" : "text-slate-500"}`}>
            <span>All submissions</span>
            {selectedDept && (
              <span className={`font-bold truncate ${dark ? "text-[#ECE9C7]" : "text-black"}`}>
                • {DEPT_LABEL[selectedDept] || selectedDept}
              </span>
            )}
          </div>
        </button>

        {/* Shortlisted Candidates (GREEN) */}
        <button
          onClick={() => setStatusFilter("SHORTLISTED")}
          className={`border-2 rounded-[12px] p-3 sm:p-4 text-left transition-all cursor-pointer hover:-translate-y-0.5 ${
            dark
              ? `border-emerald-500/50 bg-emerald-950/45 text-emerald-100 shadow-[3px_3px_0px_#022c22] sm:shadow-[4px_4px_0px_#022c22] ${
                  statusFilter === "SHORTLISTED" ? "ring-4 ring-emerald-400/30 bg-emerald-950/75" : ""
                }`
              : `border-emerald-950 bg-emerald-50 text-emerald-950 shadow-[3px_3px_0px_#064e3b] sm:shadow-[4px_4px_0px_#064e3b] ${
                  statusFilter === "SHORTLISTED" ? "ring-4 ring-emerald-500/40 bg-emerald-100" : ""
                }`
          }`}
        >
          <div className="flex items-center justify-between mb-1.5 sm:mb-2 gap-1">
            <span
              className={`text-xs uppercase tracking-widest font-black truncate ${
                dark ? "text-emerald-300" : "text-emerald-800"
              }`}
              style={{ fontFamily: "var(--font-bebas)", fontSize: "0.85rem" }}
            >
              Shortlisted
            </span>
            <div
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-[8px] border flex items-center justify-center shrink-0 ${
                dark
                  ? "bg-emerald-500/20 border-emerald-500/60 shadow-[1px_1px_0px_#022c22]"
                  : "bg-emerald-200/80 border-emerald-950 shadow-[1px_1px_0px_#064e3b]"
              }`}
            >
              <CheckCircle2 className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${dark ? "text-emerald-300" : "text-emerald-800"}`} />
            </div>
          </div>
          <div
            className={`text-3xl sm:text-4xl font-black leading-none ${
              dark ? "text-emerald-200" : "text-emerald-950"
            }`}
            style={{ fontFamily: "var(--font-bebas)" }}
          >
            {stats.shortlisted}
          </div>
          <div className={`text-[11px] sm:text-[12px] font-semibold mt-1 truncate ${dark ? "text-emerald-300/80" : "text-emerald-700"}`}>
            {stats.total > 0
              ? `${Math.round((stats.shortlisted / stats.total) * 100)}% of total`
              : "Marked for next round"}
          </div>
        </button>

        {/* Rejected Candidates (RED) */}
        <button
          onClick={() => setStatusFilter("REJECTED")}
          className={`border-2 rounded-[12px] p-3 sm:p-4 text-left transition-all cursor-pointer hover:-translate-y-0.5 ${
            dark
              ? `border-rose-500/50 bg-rose-950/40 text-rose-100 shadow-[3px_3px_0px_#4c0519] sm:shadow-[4px_4px_0px_#4c0519] ${
                  statusFilter === "REJECTED" ? "ring-4 ring-rose-400/30 bg-rose-950/70" : ""
                }`
              : `border-rose-950 bg-rose-50 text-rose-950 shadow-[3px_3px_0px_#881337] sm:shadow-[4px_4px_0px_#881337] ${
                  statusFilter === "REJECTED" ? "ring-4 ring-rose-500/40 bg-rose-100" : ""
                }`
          }`}
        >
          <div className="flex items-center justify-between mb-1.5 sm:mb-2 gap-1">
            <span
              className={`text-xs uppercase tracking-widest font-black truncate ${
                dark ? "text-rose-300" : "text-rose-800"
              }`}
              style={{ fontFamily: "var(--font-bebas)", fontSize: "0.85rem" }}
            >
              Rejected
            </span>
            <div
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-[8px] border flex items-center justify-center shrink-0 ${
                dark
                  ? "bg-rose-500/20 border-rose-500/60 shadow-[1px_1px_0px_#4c0519]"
                  : "bg-rose-200/80 border-rose-950 shadow-[1px_1px_0px_#881337]"
              }`}
            >
              <XCircle className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${dark ? "text-rose-300" : "text-rose-800"}`} />
            </div>
          </div>
          <div
            className={`text-3xl sm:text-4xl font-black leading-none ${
              dark ? "text-rose-200" : "text-rose-950"
            }`}
            style={{ fontFamily: "var(--font-bebas)" }}
          >
            {stats.rejected}
          </div>
          <div className={`text-[11px] sm:text-[12px] font-semibold mt-1 truncate ${dark ? "text-rose-300/80" : "text-rose-700"}`}>
            {stats.total > 0
              ? `${Math.round((stats.rejected / stats.total) * 100)}% disqualified`
              : "Not moving forward"}
          </div>
        </button>

        {/* Pending Reviews (NEUTRAL / AMBER) */}
        <button
          onClick={() => setStatusFilter("PENDING")}
          className={`border-2 rounded-[12px] p-3 sm:p-4 text-left transition-all cursor-pointer hover:-translate-y-0.5 ${
            dark
              ? `border-amber-500/50 bg-amber-950/35 text-amber-100 shadow-[3px_3px_0px_#451a03] sm:shadow-[4px_4px_0px_#451a03] ${
                  statusFilter === "PENDING" ? "ring-4 ring-amber-400/30 bg-amber-950/65" : ""
                }`
              : `border-amber-950 bg-amber-50 text-amber-950 shadow-[3px_3px_0px_#78350f] sm:shadow-[4px_4px_0px_#78350f] ${
                  statusFilter === "PENDING" ? "ring-4 ring-amber-500/40 bg-amber-100" : ""
                }`
          }`}
        >
          <div className="flex items-center justify-between mb-1.5 sm:mb-2 gap-1">
            <span
              className={`text-xs uppercase tracking-widest font-black truncate ${
                dark ? "text-amber-300" : "text-amber-800"
              }`}
              style={{ fontFamily: "var(--font-bebas)", fontSize: "0.85rem" }}
            >
              Pending Reviews
            </span>
            <div
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-[8px] border flex items-center justify-center shrink-0 ${
                dark
                  ? "bg-amber-500/20 border-amber-500/60 shadow-[1px_1px_0px_#451a03]"
                  : "bg-amber-200/80 border-amber-950 shadow-[1px_1px_0px_#78350f]"
              }`}
            >
              <Clock className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${dark ? "text-amber-300" : "text-amber-800"}`} />
            </div>
          </div>
          <div
            className={`text-3xl sm:text-4xl font-black leading-none ${
              dark ? "text-amber-200" : "text-amber-950"
            }`}
            style={{ fontFamily: "var(--font-bebas)" }}
          >
            {stats.pending}
          </div>
          <div className={`text-[11px] sm:text-[12px] font-semibold mt-1 truncate ${dark ? "text-amber-300/80" : "text-amber-700"}`}>
            Awaiting decision
          </div>
        </button>
      </div>

      {/* ── Super Admin Department Breakdown Chips ────────────────────── */}
      {isSuperAdmin && !selectedDept && Object.keys(deptCounts).length > 0 && (
        <div
          className={`border-2 rounded-[12px] p-3 sm:p-4 ${
            dark
              ? "border-slate-700 bg-[#111827] shadow-[4px_4px_0px_#020617]"
              : "border-black bg-white shadow-[4px_4px_0px_#000]"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-1 mb-2.5">
            <span
              className={`text-xs font-black uppercase tracking-wider ${
                dark ? "text-slate-200" : "text-slate-700"
              }`}
              style={{ fontFamily: "var(--font-bebas)", fontSize: "0.9rem" }}
            >
              Filter Quick By Department
            </span>
            <span className={`text-[11px] font-semibold ${dark ? "text-slate-400" : "text-slate-500"}`}>
              Tap a department to isolate applications
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {Object.entries(deptCounts).map(([dept, count]) => (
              <button
                key={dept}
                onClick={() => handleDeptChange(dept)}
                className={`inline-flex items-center gap-1.5 sm:gap-2 border-2 rounded-[8px] px-2.5 sm:px-3 py-1 sm:py-1.5 text-xs font-bold transition-all active:translate-x-0.5 active:translate-y-0.5 cursor-pointer ${
                  dark
                    ? "border-slate-600 bg-slate-800/90 text-slate-100 hover:bg-slate-700 shadow-[2px_2px_0px_#020617]"
                    : "border-black bg-[#F8FAFC] hover:bg-[#ECE9C7] shadow-[2px_2px_0px_#000]"
                }`}
              >
                <span>{DEPT_LABEL[dept] || dept}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-black ${
                    dark ? "bg-[#5878AF] text-white" : "bg-black text-white"
                  }`}
                >
                  {count}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Search, Multi-Filter & Controls Bar ────────────────────────── */}
      <div
        className={`border-2 rounded-[12px] p-3 sm:p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 ${
          dark
            ? "border-slate-700 bg-[#111827] shadow-[4px_4px_0px_#020617]"
            : "border-black bg-white shadow-[4px_4px_0px_#000]"
        }`}
      >
        {/* Left: Search input */}
        <div className="relative w-full lg:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search candidate name, reg no, email, skills..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full pl-9 pr-8 py-2 border-2 rounded-[8px] text-xs sm:text-sm font-sans font-medium focus:outline-none focus:ring-2 focus:ring-[#5878AF] ${
              dark
                ? "border-slate-600 bg-slate-900 text-slate-100 placeholder:text-slate-500 shadow-[2px_2px_0px_#020617]"
                : "border-black shadow-[2px_2px_0px_#000] bg-white"
            }`}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className={`absolute right-3 top-1/2 -translate-y-1/2 ${
                dark ? "text-slate-400 hover:text-white" : "text-slate-400 hover:text-black"
              }`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Right: Multi Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:flex-wrap min-w-0">
          {/* Status Filter Segmented Control */}
          <div
            className={`flex items-center border-2 rounded-[8px] p-0.5 overflow-x-auto max-w-full [scrollbar-width:none] ${
              dark
                ? "border-slate-600 bg-slate-900 shadow-[2px_2px_0px_#020617]"
                : "border-black bg-slate-100 shadow-[2px_2px_0px_#000]"
            }`}
          >
            {(
              [
                { id: "ALL", label: "All" },
                { id: "SHORTLISTED", label: "🟢 Shortlisted" },
                { id: "REJECTED", label: "🔴 Rejected" },
                { id: "PENDING", label: "🟡 Pending" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                onClick={() => setStatusFilter(item.id)}
                className={`px-2.5 py-1 text-xs font-bold rounded-[6px] transition-all cursor-pointer whitespace-nowrap shrink-0 flex-1 sm:flex-none ${
                  statusFilter === item.id
                    ? dark
                      ? "bg-[#5878AF] text-white shadow-sm"
                      : "bg-black text-white shadow-sm"
                    : dark
                    ? "text-slate-300 hover:text-white"
                    : "text-slate-700 hover:text-black"
                }`}
                style={{ fontFamily: "var(--font-bebas)", fontSize: "0.85rem" }}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:flex items-center gap-2.5">
            {/* Department Filter (Super Admin) */}
            {isSuperAdmin && (
              <select
                value={selectedDept}
                onChange={(e) => handleDeptChange(e.target.value)}
                className={`w-full sm:w-auto min-w-0 border-2 rounded-[8px] px-3 py-1.5 text-xs font-bold uppercase tracking-wide focus:outline-none focus:ring-2 focus:ring-[#5878AF] cursor-pointer ${
                  dark
                    ? "border-slate-600 bg-slate-900 text-slate-100 shadow-[2px_2px_0px_#020617]"
                    : "border-black shadow-[2px_2px_0px_#000] bg-white"
                }`}
                style={{ fontFamily: "var(--font-bebas)", fontSize: "0.85rem" }}
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            )}

            {/* Branch Filter */}
            {uniqueBranches.length > 0 && (
              <select
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className={`w-full sm:w-auto min-w-0 border-2 rounded-[8px] px-3 py-1.5 text-xs font-bold uppercase tracking-wide focus:outline-none focus:ring-2 focus:ring-[#5878AF] cursor-pointer ${
                  dark
                    ? "border-slate-600 bg-slate-900 text-slate-100 shadow-[2px_2px_0px_#020617]"
                    : "border-black shadow-[2px_2px_0px_#000] bg-white"
                }`}
                style={{ fontFamily: "var(--font-bebas)", fontSize: "0.85rem" }}
              >
                <option value="ALL">All Branches</option>
                {uniqueBranches.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            )}

            {/* Task Submitted Filter */}
            <button
              type="button"
              onClick={() => setTaskSubmittedOnly((prev) => !prev)}
              aria-pressed={taskSubmittedOnly}
              className={`w-full sm:w-auto inline-flex items-center justify-center gap-1.5 border-2 rounded-[8px] px-3 py-1.5 text-xs font-bold uppercase tracking-wide transition-all cursor-pointer whitespace-nowrap ${
                taskSubmittedOnly
                  ? dark
                    ? "border-[#5878AF] bg-[#5878AF] text-white shadow-[2px_2px_0px_#020617]"
                    : "border-black bg-black text-white shadow-[2px_2px_0px_#000]"
                  : dark
                  ? "border-slate-600 bg-slate-900 text-slate-100 hover:bg-slate-800 shadow-[2px_2px_0px_#020617]"
                  : "border-black bg-white text-black hover:bg-slate-100 shadow-[2px_2px_0px_#000]"
              }`}
              style={{ fontFamily: "var(--font-bebas)", fontSize: "0.85rem" }}
            >
              <ClipboardList className="w-3.5 h-3.5 shrink-0" />
              Task Submitted
            </button>
          </div>
        </div>
      </div>

      {/* ── Bulk Actions Floating Toolbar ─────────────────────────────── */}
      {selectedIds.length > 0 && (
        <div
          className={`sticky top-[68px] sm:top-20 z-30 border-2 rounded-[10px] text-white p-2.5 sm:p-3 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 animate-fade-in ${
            dark
              ? "border-slate-500 bg-slate-900 shadow-[4px_4px_0px_#5878AF]"
              : "border-black bg-black shadow-[4px_4px_0px_#ECE9C7]"
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="text-xs font-black uppercase tracking-wider bg-[#ECE9C7] text-black px-2.5 py-1 rounded-[6px] border border-white">
              {selectedIds.length} Selected
            </span>
            <span className="text-xs text-slate-300 font-semibold hidden sm:inline">
              Apply candidate evaluation decisions in bulk
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => handleBulkStatusChange("SHORTLISTED")}
              disabled={bulkUpdating}
              className="inline-flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs uppercase tracking-wider px-3 py-1.5 rounded-[6px] border border-white shadow-[2px_2px_0px_#000] cursor-pointer disabled:opacity-50"
            >
              <Check className="w-3.5 h-3.5" />
              Shortlist All ({selectedIds.length})
            </button>

            <button
              onClick={() => handleBulkStatusChange("REJECTED")}
              disabled={bulkUpdating}
              className="inline-flex items-center gap-1.5 bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs uppercase tracking-wider px-3 py-1.5 rounded-[6px] border border-white shadow-[2px_2px_0px_#000] cursor-pointer disabled:opacity-50"
            >
              <X className="w-3.5 h-3.5" />
              Reject All ({selectedIds.length})
            </button>

            <button
              onClick={() => handleBulkStatusChange("PENDING")}
              disabled={bulkUpdating}
              className="inline-flex items-center gap-1.5 bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs uppercase tracking-wider px-3 py-1.5 rounded-[6px] border border-slate-500 cursor-pointer disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>

            <button
              onClick={() => setSelectedIds([])}
              className="text-xs text-slate-400 hover:text-white underline ml-2"
            >
              Deselect All
            </button>
          </div>
        </div>
      )}

      {/* ── Redesigned Premium Recruitment Data Table ─────────────────── */}
      <div
        className={`border-2 rounded-[14px] overflow-hidden ${
          dark
            ? "border-slate-700 bg-[#111827] shadow-[6px_6px_0px_#020617]"
            : "border-black bg-white shadow-[6px_6px_0px_#000]"
        }`}
      >
        <div className="overflow-x-auto [-webkit-overflow-scrolling:touch] [overscroll-behavior-x:contain] touch-pan-x">
          <table className="w-full text-left border-collapse text-xs sm:text-sm font-sans">
            {/* Table Header */}
            <thead>
              <tr
                className={`text-white border-b-2 select-none ${
                  dark ? "bg-[#020617] border-slate-700 text-slate-200" : "bg-slate-900 border-black"
                }`}
              >
                <th className="p-3 sm:p-3.5 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={allFilteredSelected}
                    onChange={toggleSelectAll}
                    className={`w-4 h-4 rounded border-2 cursor-pointer ${
                      dark ? "border-slate-500 accent-[#5878AF]" : "border-black accent-black"
                    }`}
                  />
                </th>
                <th
                  className="py-3 sm:py-3.5 px-3 uppercase tracking-wider font-bold text-[13px] whitespace-nowrap"
                  style={{ fontFamily: "var(--font-bebas)" }}
                >
                  Decision Status
                </th>
                <th
                  className="py-3 sm:py-3.5 px-3 uppercase tracking-wider font-bold text-[13px] whitespace-nowrap"
                  style={{ fontFamily: "var(--font-bebas)" }}
                >
                  Candidate Name & Reg No
                </th>
                {(!selectedDept && isSuperAdmin) && (
                  <th
                    className="py-3 sm:py-3.5 px-3 uppercase tracking-wider font-bold text-[13px] whitespace-nowrap"
                    style={{ fontFamily: "var(--font-bebas)" }}
                  >
                    Department
                  </th>
                )}
                <th
                  className="py-3 sm:py-3.5 px-3 uppercase tracking-wider font-bold text-[13px] whitespace-nowrap"
                  style={{ fontFamily: "var(--font-bebas)" }}
                >
                  Contact & Email
                </th>
                <th
                  className="py-3 sm:py-3.5 px-3 uppercase tracking-wider font-bold text-[13px] whitespace-nowrap"
                  style={{ fontFamily: "var(--font-bebas)" }}
                >
                  Academics (Branch/CGPA)
                </th>
                <th
                  className="py-3 sm:py-3.5 px-3 uppercase tracking-wider font-bold text-[13px] whitespace-nowrap"
                  style={{ fontFamily: "var(--font-bebas)" }}
                >
                  Profiles & Links
                </th>
                {deptCols.map((col) => (
                  <th
                    key={col.key}
                    className="py-3 sm:py-3.5 px-3 uppercase tracking-wider font-bold text-[13px] whitespace-nowrap"
                    style={{ fontFamily: "var(--font-bebas)" }}
                  >
                    {col.label}
                  </th>
                ))}
                <th
                  className="py-3 sm:py-3.5 px-3 uppercase tracking-wider font-bold text-[13px] text-right pr-4 whitespace-nowrap"
                  style={{ fontFamily: "var(--font-bebas)" }}
                >
                  Candidate Evaluation Actions
                </th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className={dark ? "divide-y divide-slate-800" : "divide-y-2 divide-black/10"}>
              {filteredApplicants.length === 0 ? (
                <tr>
                  <td
                    colSpan={8 + deptCols.length}
                    className={`p-12 text-center ${dark ? "bg-[#0F172A]" : "bg-slate-50"}`}
                  >
                    <div className="flex flex-col items-center justify-center gap-2 max-w-sm mx-auto">
                      <div
                        className={`w-12 h-12 rounded-full border-2 flex items-center justify-center ${
                          dark ? "bg-slate-800 border-slate-600" : "bg-slate-200 border-black"
                        }`}
                      >
                        <Users className={`w-6 h-6 ${dark ? "text-slate-300" : "text-slate-700"}`} />
                      </div>
                      <h3
                        className={`text-xl uppercase font-black tracking-wider mt-2 ${
                          dark ? "text-slate-100" : "text-black"
                        }`}
                        style={{ fontFamily: "var(--font-bebas)" }}
                      >
                        No Applicants Found
                      </h3>
                      <p className={`text-xs font-medium ${dark ? "text-slate-400" : "text-slate-500"}`}>
                        {searchQuery || statusFilter !== "ALL" || branchFilter !== "ALL" || taskSubmittedOnly
                          ? "Try clearing your filters or search keywords."
                          : "No candidate applications have been recorded in the database yet."}
                      </p>
                      {(searchQuery || statusFilter !== "ALL" || branchFilter !== "ALL" || taskSubmittedOnly) && (
                        <button
                          onClick={() => {
                            setSearchQuery("");
                            setStatusFilter("ALL");
                            setBranchFilter("ALL");
                            setTaskSubmittedOnly(false);
                          }}
                          className={`mt-3 px-3 py-1.5 border-2 rounded-[6px] font-bold text-xs uppercase tracking-wider cursor-pointer ${
                            dark
                              ? "border-slate-500 bg-slate-800 text-[#ECE9C7] hover:bg-slate-700 shadow-[2px_2px_0px_#020617]"
                              : "border-black bg-[#ECE9C7] text-black shadow-[2px_2px_0px_#000]"
                          }`}
                        >
                          Clear Filters
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredApplicants.map((applicant) => {
                  const isShortlisted = applicant.status === "SHORTLISTED";
                  const isRejected = applicant.status === "REJECTED";
                  const isSelected = selectedIds.includes(applicant._id);
                  const isBusy = updatingId === applicant._id;

                  // Row background accent based on evaluation status
                  const rowBg = dark
                    ? isShortlisted
                      ? "bg-emerald-950/25 hover:bg-emerald-950/45 border-l-4 border-l-emerald-500"
                      : isRejected
                      ? "bg-rose-950/25 hover:bg-rose-950/45 border-l-4 border-l-rose-500"
                      : "bg-[#111827] hover:bg-slate-800/75 border-l-4 border-l-slate-600"
                    : isShortlisted
                    ? "bg-emerald-50/40 hover:bg-emerald-100/60 border-l-4 border-l-emerald-600"
                    : isRejected
                    ? "bg-rose-50/40 hover:bg-rose-100/60 border-l-4 border-l-rose-600"
                    : "bg-white hover:bg-slate-50/90 border-l-4 border-l-slate-300";

                  return (
                    <tr
                      key={applicant._id}
                      onClick={() => openCandidateDrawer(applicant)}
                      className={`transition-colors cursor-pointer group ${rowBg} ${
                        isSelected ? (dark ? "bg-amber-950/35" : "bg-amber-50/60") : ""
                      }`}
                    >
                      {/* Checkbox */}
                      <td
                        className="p-3.5 text-center"
                        onClick={(e) => toggleSelectOne(applicant._id, e)}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {}}
                          className={`w-4 h-4 rounded border-2 cursor-pointer ${
                            dark ? "border-slate-500 accent-[#5878AF]" : "border-black accent-black"
                          }`}
                        />
                      </td>

                      {/* Decision Status Badge */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <StatusBadge status={applicant.status} isDark={dark} />
                      </td>

                      {/* Name & Reg No */}
                      <td className="py-3.5 px-3 max-w-[200px]">
                        <div
                          className={`font-bold text-sm transition-colors flex items-center gap-1.5 min-w-0 ${
                            dark
                              ? "text-slate-100 group-hover:text-sky-400"
                              : "text-black group-hover:text-[#2563EB]"
                          }`}
                        >
                          <span className="truncate" title={applicant.name}>{applicant.name}</span>
                          <Eye
                            className={`w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ${
                              dark ? "text-sky-400" : "text-[#2563EB]"
                            }`}
                          />
                        </div>
                        <div
                          className={`inline-block mt-0.5 font-mono text-[11px] font-bold px-1.5 py-0.5 rounded border whitespace-nowrap ${
                            dark
                              ? "text-slate-200 bg-slate-800 border-slate-600"
                              : "text-slate-700 bg-slate-200/80 border-slate-300"
                          }`}
                        >
                          {applicant.reg_no}
                        </div>
                      </td>

                      {/* Department (if all view) */}
                      {!selectedDept && isSuperAdmin && (
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <span
                            className={`text-xs font-bold uppercase tracking-wide border px-2 py-0.5 rounded-[4px] ${
                              dark
                                ? "bg-[#ECE9C7]/15 text-[#ECE9C7] border-[#ECE9C7]/40 shadow-[1px_1px_0px_#020617]"
                                : "bg-[#ECE9C7] text-black border-black shadow-[1px_1px_0px_#000]"
                            }`}
                            style={{ fontFamily: "var(--font-bebas)" }}
                          >
                            {DEPT_LABEL[applicant.department] ||
                              applicant.department}
                          </span>
                        </td>
                      )}

                      {/* Contact & Email */}
                      <td className="py-3.5 px-3 max-w-[220px]">
                        <div
                          className={`text-xs font-medium truncate ${
                            dark ? "text-slate-200" : "text-slate-800"
                          }`}
                          title={applicant.vit_email}
                        >
                          {applicant.vit_email}
                        </div>
                        <div className={`text-[11px] font-mono whitespace-nowrap ${dark ? "text-slate-400" : "text-slate-500"}`}>
                          {applicant.phone_no}
                        </div>
                      </td>

                      {/* Academics */}
                      <td className="py-3.5 px-3 whitespace-nowrap max-w-[190px]">
                        <div
                          className={`text-xs font-semibold truncate ${
                            dark ? "text-slate-200" : "text-slate-800"
                          }`}
                          title={applicant.branch || "—"}
                        >
                          {applicant.branch || "—"}
                        </div>
                        <div className={`text-[11px] font-medium ${dark ? "text-slate-400" : "text-slate-500"}`}>
                          {applicant.degree} • CGPA:{" "}
                          <span className={`font-bold ${dark ? "text-slate-100" : "text-black"}`}>
                            {applicant.cgpa || "—"}
                          </span>
                        </div>
                      </td>

                      {/* Profiles & Links */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          {isUrlLike(applicant.deptFields?.github) && (
                            <a
                              href={formatUrl(applicant.deptFields?.github)}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className={`p-1 rounded border transition-colors ${
                                dark
                                  ? "bg-slate-800 border-slate-600 text-slate-200 hover:bg-slate-700"
                                  : "bg-slate-100 border-black hover:bg-black hover:text-white"
                              }`}
                              title="GitHub Profile"
                            >
                              <GithubIcon className="w-3.5 h-3.5" />
                            </a>
                          )}
                          {isUrlLike(applicant.deptFields?.linkedin) && (
                            <a
                              href={formatUrl(applicant.deptFields?.linkedin)}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className={`p-1 rounded border transition-colors ${
                                dark
                                  ? "bg-sky-950/60 border-sky-500/50 text-sky-300 hover:bg-sky-600 hover:text-white"
                                  : "bg-blue-50 border-blue-900 text-blue-700 hover:bg-blue-700 hover:text-white"
                              }`}
                              title="LinkedIn Profile"
                            >
                              <LinkedinIcon className="w-3.5 h-3.5" />
                            </a>
                          )}
                          {isUrlLike(applicant.deptFields?.designPortfolio) && (
                            <a
                              href={formatUrl(applicant.deptFields?.designPortfolio)}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className={`p-1 rounded border transition-colors ${
                                dark
                                  ? "bg-rose-950/60 border-rose-500/50 text-rose-300 hover:bg-rose-600 hover:text-white"
                                  : "bg-rose-50 border-rose-900 text-rose-700 hover:bg-rose-700 hover:text-white"
                              }`}
                              title="Design Portfolio"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                            </a>
                          )}
                          {isUrlLike(applicant.deptFields?.cpProfile) && (
                            <a
                              href={formatUrl(applicant.deptFields?.cpProfile)}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className={`p-1 rounded border transition-colors ${
                                dark
                                  ? "bg-amber-950/60 border-amber-500/50 text-amber-300 hover:bg-amber-600 hover:text-white"
                                  : "bg-amber-50 border-amber-900 text-amber-800 hover:bg-amber-800 hover:text-white"
                              }`}
                              title="CP Profile"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                          {isUrlLike(applicant.deptFields?.resume) && (
                            <a
                              href={formatUrl(applicant.deptFields?.resume)}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className={`p-1 rounded border transition-colors ${
                                dark
                                  ? "bg-purple-950/60 border-purple-500/50 text-purple-300 hover:bg-purple-600 hover:text-white"
                                  : "bg-purple-50 border-purple-900 text-purple-700 hover:bg-purple-700 hover:text-white"
                              }`}
                              title="Resume Document"
                            >
                              <FileText className="w-3.5 h-3.5" />
                            </a>
                          )}
                          {!isUrlLike(applicant.deptFields?.github) &&
                            !isUrlLike(applicant.deptFields?.linkedin) &&
                            !isUrlLike(applicant.deptFields?.designPortfolio) &&
                            !isUrlLike(applicant.deptFields?.cpProfile) &&
                            !isUrlLike(applicant.deptFields?.resume) && (
                              <span className={`text-xs ${dark ? "text-slate-500" : "text-slate-400"}`}>—</span>
                            )}
                        </div>
                      </td>

                      {/* Department Columns */}
                      {deptCols.map((col) => (
                        <td
                          key={col.key}
                          className={`py-3.5 px-3 max-w-[180px] sm:max-w-[200px] whitespace-nowrap text-xs ${
                            dark ? "text-slate-300" : "text-slate-700"
                          }`}
                        >
                          {renderCellContent(applicant.deptFields?.[col.key], true)}
                        </td>
                      ))}

                      {/* ── Evaluation Action Buttons ── */}
                      <td
                        className="py-3.5 px-3 text-right pr-4 whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1.5">
                          {/* Shortlist Action */}
                          <button
                            onClick={(e) =>
                              handleStatusChange(applicant._id, "SHORTLISTED", e)
                            }
                            disabled={isBusy}
                            title="Shortlist Candidate"
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border-2 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer active:translate-x-0.5 active:translate-y-0.5 ${
                              dark
                                ? `border-emerald-500/60 shadow-[2px_2px_0px_#022c22] ${
                                    isShortlisted
                                      ? "bg-emerald-600 text-white"
                                      : "bg-emerald-500/15 text-emerald-300 hover:bg-emerald-600 hover:text-white"
                                  }`
                                : `border-emerald-950 shadow-[2px_2px_0px_#064e3b] ${
                                    isShortlisted
                                      ? "bg-emerald-600 text-white opacity-90"
                                      : "bg-emerald-50 text-emerald-900 hover:bg-emerald-600 hover:text-white"
                                  }`
                            }`}
                            style={{
                              fontFamily: "var(--font-bebas)",
                              fontSize: "0.85rem",
                            }}
                          >
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                            <span>Shortlist</span>
                          </button>

                          {/* Reject Action */}
                          <button
                            onClick={(e) =>
                              handleStatusChange(applicant._id, "REJECTED", e)
                            }
                            disabled={isBusy}
                            title="Reject Candidate"
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border-2 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer active:translate-x-0.5 active:translate-y-0.5 ${
                              dark
                                ? `border-rose-500/60 shadow-[2px_2px_0px_#4c0519] ${
                                    isRejected
                                      ? "bg-rose-600 text-white"
                                      : "bg-rose-500/15 text-rose-300 hover:bg-rose-600 hover:text-white"
                                  }`
                                : `border-rose-950 shadow-[2px_2px_0px_#881337] ${
                                    isRejected
                                      ? "bg-rose-600 text-white opacity-90"
                                      : "bg-rose-50 text-rose-900 hover:bg-rose-600 hover:text-white"
                                  }`
                            }`}
                            style={{
                              fontFamily: "var(--font-bebas)",
                              fontSize: "0.85rem",
                            }}
                          >
                            <X className="w-3.5 h-3.5 stroke-[3]" />
                            <span>Reject</span>
                          </button>

                          {/* View Candidate Drawer Button */}
                          <button
                            onClick={() => openCandidateDrawer(applicant)}
                            title="View Full Application Details"
                            className={`p-1.5 rounded-[6px] border-2 transition-all cursor-pointer ${
                              dark
                                ? "border-slate-600 bg-slate-800 hover:bg-slate-700 text-slate-200 shadow-[2px_2px_0px_#020617]"
                                : "border-black bg-white hover:bg-[#ECE9C7] shadow-[2px_2px_0px_#000]"
                            }`}
                          >
                            <Eye className={`w-3.5 h-3.5 ${dark ? "text-slate-200" : "text-black"}`} />
                          </button>

                          {/* Delete Button — Super Admin only */}
                          {isSuperAdmin && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setDeleteConfirm(applicant);
                              }}
                              title="Delete Candidate Permanently"
                              className={`p-1.5 rounded-[6px] border-2 transition-all cursor-pointer ${
                                dark
                                  ? "border-rose-500/60 bg-rose-500/15 hover:bg-rose-600 hover:text-white text-rose-300 shadow-[2px_2px_0px_#4c0519]"
                                  : "border-rose-700 bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 shadow-[2px_2px_0px_#881337]"
                              }`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer Bar */}
        <div
          className={`border-t-2 px-4 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1 text-xs font-semibold font-sans ${
            dark
              ? "bg-[#0F172A] border-slate-800 text-slate-400"
              : "bg-slate-50 border-black/10 text-slate-600"
          }`}
        >
          <span>
            Showing <strong className={dark ? "text-slate-100" : "text-black"}>{filteredApplicants.length}</strong> of{" "}
            <strong className={dark ? "text-slate-100" : "text-black"}>{applicants.length}</strong> candidates
          </span>
          <span className={`text-[11px] ${dark ? "text-slate-500" : "text-slate-400"}`}>
            Tap any row to open the complete candidate evaluation drawer
          </span>
        </div>
      </div>

      {/* ── Candidate Details Slide-Over Drawer ───────────────────────── */}
      {selectedApplicant && (
        <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
          {/* Backdrop overlay */}
          <div
            onClick={() => setSelectedApplicant(null)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            aria-hidden="true"
          />

          {/* Drawer container (Full Viewport Height, Independent Scroll) */}
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Candidate details for ${selectedApplicant.name}`}
            className={`relative w-full sm:w-[680px] lg:w-[750px] max-w-full border-l-4 h-[100dvh] h-screen shadow-2xl flex flex-col z-10 overflow-hidden ${
              dark
                ? "bg-[#0B0F19] border-slate-700 text-slate-100"
                : "bg-[#FAFAFA] border-black"
            }`}
          >
            {/* 1. FIXED HEADER (Never scrolls away) */}
            <div
              className={`shrink-0 text-white p-5 sm:p-6 border-b-2 flex items-start justify-between z-20 shadow-md ${
                dark ? "bg-[#020617] border-slate-700" : "bg-slate-950 border-black"
              }`}
            >
              <div className="pr-2">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span
                    className={`text-xs font-black uppercase tracking-wider px-2.5 py-0.5 rounded-[4px] border ${
                      dark
                        ? "bg-[#ECE9C7]/15 text-[#ECE9C7] border-[#ECE9C7]/40 shadow-[1px_1px_0px_#020617]"
                        : "bg-[#ECE9C7] text-black border-black shadow-[1px_1px_0px_#000]"
                    }`}
                    style={{ fontFamily: "var(--font-bebas)" }}
                  >
                    {DEPT_LABEL[selectedApplicant.department] ||
                      selectedApplicant.department}
                  </span>
                  <StatusBadge status={selectedApplicant.status} isDark={dark} />
                </div>
                <h2
                  className="text-3xl sm:text-4xl text-white font-black tracking-widest uppercase leading-tight"
                  style={{ fontFamily: "var(--font-bebas)" }}
                >
                  {selectedApplicant.name}
                </h2>
                <div className="text-xs font-mono text-slate-300 mt-1 flex items-center gap-2 flex-wrap">
                  <span>
                    Reg No: <strong className="text-white">{selectedApplicant.reg_no}</strong>
                  </span>
                  <span>•</span>
                  <span>
                    Applied:{" "}
                    {new Date(selectedApplicant.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedApplicant(null)}
                aria-label="Close candidate details drawer"
                className="p-2 rounded-[8px] bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 2. FIXED DECISION TOOLBAR (Never scrolls away) */}
            <div
              className={`shrink-0 p-3 sm:p-4 border-b-2 flex items-center justify-between gap-2.5 sm:gap-3 flex-wrap z-20 shadow-sm ${
                dark ? "bg-[#111827] border-slate-700" : "bg-slate-100 border-black"
              }`}
            >
              <span
                className={`text-xs font-black uppercase tracking-wider ${
                  dark ? "text-slate-200" : "text-slate-800"
                }`}
                style={{ fontFamily: "var(--font-bebas)", fontSize: "0.95rem" }}
              >
                Candidate Decision:
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() =>
                    handleStatusChange(selectedApplicant._id, "SHORTLISTED")
                  }
                  disabled={updatingId === selectedApplicant._id}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-[8px] border-2 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50 ${
                    dark
                      ? `border-emerald-500/60 shadow-[2px_2px_0px_#022c22] ${
                          selectedApplicant.status === "SHORTLISTED"
                            ? "bg-emerald-600 text-white"
                            : "bg-emerald-500/15 text-emerald-300 hover:bg-emerald-600 hover:text-white"
                        }`
                      : `border-emerald-950 shadow-[2px_2px_0px_#064e3b] ${
                          selectedApplicant.status === "SHORTLISTED"
                            ? "bg-emerald-600 text-white"
                            : "bg-emerald-100 text-emerald-900 hover:bg-emerald-600 hover:text-white"
                        }`
                  }`}
                  style={{ fontFamily: "var(--font-bebas)", fontSize: "0.9rem" }}
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>Shortlist</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleStatusChange(selectedApplicant._id, "REJECTED")
                  }
                  disabled={updatingId === selectedApplicant._id}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-[8px] border-2 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50 ${
                    dark
                      ? `border-rose-500/60 shadow-[2px_2px_0px_#4c0519] ${
                          selectedApplicant.status === "REJECTED"
                            ? "bg-rose-600 text-white"
                            : "bg-rose-500/15 text-rose-300 hover:bg-rose-600 hover:text-white"
                        }`
                      : `border-rose-950 shadow-[2px_2px_0px_#881337] ${
                          selectedApplicant.status === "REJECTED"
                            ? "bg-rose-600 text-white"
                            : "bg-rose-100 text-rose-900 hover:bg-rose-600 hover:text-white"
                        }`
                  }`}
                  style={{ fontFamily: "var(--font-bebas)", fontSize: "0.9rem" }}
                >
                  <X className="w-4 h-4 stroke-[3]" />
                  <span>Reject</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleStatusChange(selectedApplicant._id, "PENDING")
                  }
                  disabled={updatingId === selectedApplicant._id}
                  className={`inline-flex items-center gap-1 px-3 py-2 rounded-[8px] border-2 font-bold text-xs uppercase tracking-wider cursor-pointer disabled:opacity-50 transition-all ${
                    dark
                      ? "border-slate-600 bg-slate-800 hover:bg-slate-700 text-slate-200 shadow-[2px_2px_0px_#020617]"
                      : "border-black bg-white hover:bg-slate-200 text-slate-800 shadow-[2px_2px_0px_#000]"
                  }`}
                  style={{ fontFamily: "var(--font-bebas)", fontSize: "0.85rem" }}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* 3. SCROLLABLE CANDIDATE CONTENT (Only this area scrolls) */}
            <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-4 sm:p-6 flex flex-col gap-4 font-sans [overscroll-behavior:contain]">
              {/* Expand/Collapse All Helper Controls */}
              <div
                className={`flex items-center justify-between gap-2 px-1 text-xs font-semibold shrink-0 ${
                  dark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                <span>Application Breakdown (6 Sections):</span>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setAllSections(true)}
                    className={`inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider hover:underline cursor-pointer ${
                      dark ? "text-slate-200" : "text-black"
                    }`}
                  >
                    <Maximize2 className="w-3 h-3" />
                    Expand All
                  </button>
                  <span>•</span>
                  <button
                    type="button"
                    onClick={() => setAllSections(false)}
                    className={`inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider hover:underline cursor-pointer ${
                      dark ? "text-slate-400 hover:text-slate-200" : "text-slate-500 hover:text-black"
                    }`}
                  >
                    <Minimize2 className="w-3 h-3" />
                    Collapse All
                  </button>
                </div>
              </div>

              {/* ── ACCORDION 1: Academic & Contact Information ── */}
              <div
                className={`shrink-0 w-full border-2 rounded-[12px] overflow-hidden ${
                  dark
                    ? "border-slate-700 bg-[#111827] shadow-[4px_4px_0px_#020617]"
                    : "border-black bg-white shadow-[4px_4px_0px_#000]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleSection("academic")}
                  aria-expanded={openSections.academic}
                  className={`w-full px-5 py-4 flex items-center justify-between text-left transition-colors cursor-pointer select-none ${
                    dark ? "bg-[#111827] hover:bg-slate-800/80" : "bg-white hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <GraduationCap className={`w-4 h-4 shrink-0 ${dark ? "text-sky-400" : "text-[#5878AF]"}`} />
                    <span
                      className={`text-base font-black uppercase tracking-wider ${
                        dark ? "text-slate-100" : "text-black"
                      }`}
                      style={{ fontFamily: "var(--font-bebas)", fontSize: "1.05rem" }}
                    >
                      Academic & Contact Information
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-slate-400 font-semibold hidden sm:inline">
                      {selectedApplicant.reg_no}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        dark ? "text-slate-300" : "text-black"
                      } ${openSections.academic ? "rotate-180" : ""}`}
                    />
                  </div>
                </button>

                {openSections.academic && (
                  <div
                    className={`border-t-2 p-5 ${
                      dark ? "border-slate-800 bg-[#0F172A]" : "border-black/10 bg-[#FAFAFA]"
                    }`}
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                      <div
                        className={`p-3 rounded-[8px] border shadow-sm ${
                          dark ? "bg-[#1E293B]/80 border-slate-700" : "bg-white border-slate-200"
                        }`}
                      >
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                          Full Name
                        </span>
                        <span className={`text-sm font-bold break-words ${dark ? "text-slate-100" : "text-black"}`}>
                          {selectedApplicant.name}
                        </span>
                      </div>

                      <div
                        className={`p-3 rounded-[8px] border shadow-sm ${
                          dark ? "bg-[#1E293B]/80 border-slate-700" : "bg-white border-slate-200"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                            Registration Number
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(selectedApplicant.reg_no, "reg_no")}
                            className={`text-[10px] flex items-center gap-0.5 cursor-pointer ${
                              dark ? "text-slate-400 hover:text-white" : "text-slate-500 hover:text-black"
                            }`}
                          >
                            {copiedField === "reg_no" ? (
                              <CheckCheck className="w-3 h-3 text-emerald-500" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                        <span className={`font-mono text-sm font-bold ${dark ? "text-slate-100" : "text-black"}`}>
                          {selectedApplicant.reg_no}
                        </span>
                      </div>

                      <div
                        className={`p-3 rounded-[8px] border shadow-sm ${
                          dark ? "bg-[#1E293B]/80 border-slate-700" : "bg-white border-slate-200"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                            VIT Email
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(selectedApplicant.vit_email, "email")}
                            className={`text-[10px] flex items-center gap-0.5 cursor-pointer ${
                              dark ? "text-slate-400 hover:text-white" : "text-slate-500 hover:text-black"
                            }`}
                          >
                            {copiedField === "email" ? (
                              <CheckCheck className="w-3 h-3 text-emerald-500" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                        <a
                          href={`mailto:${selectedApplicant.vit_email}`}
                          className={`text-xs font-bold underline break-all ${
                            dark ? "text-sky-400 hover:text-sky-300" : "text-[#2563EB] hover:text-black"
                          }`}
                        >
                          {selectedApplicant.vit_email}
                        </a>
                      </div>

                      <div
                        className={`p-3 rounded-[8px] border shadow-sm ${
                          dark ? "bg-[#1E293B]/80 border-slate-700" : "bg-white border-slate-200"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                            Phone Number
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(selectedApplicant.phone_no, "phone")}
                            className={`text-[10px] flex items-center gap-0.5 cursor-pointer ${
                              dark ? "text-slate-400 hover:text-white" : "text-slate-500 hover:text-black"
                            }`}
                          >
                            {copiedField === "phone" ? (
                              <CheckCheck className="w-3 h-3 text-emerald-500" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <a
                            href={`tel:${selectedApplicant.phone_no}`}
                            className={`text-xs font-bold ${
                              dark ? "text-slate-100 hover:text-sky-400" : "text-black hover:text-[#2563EB]"
                            }`}
                          >
                            {selectedApplicant.phone_no}
                          </a>
                          <a
                            href={`https://wa.me/${selectedApplicant.phone_no.replace(/\D/g, "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] font-bold bg-[#25D366]/20 text-[#128C7E] px-1.5 py-0.5 rounded hover:bg-[#25D366] hover:text-white transition-colors"
                          >
                            WhatsApp ↗
                          </a>
                        </div>
                      </div>

                      <div
                        className={`p-3 rounded-[8px] border shadow-sm ${
                          dark ? "bg-[#1E293B]/80 border-slate-700" : "bg-white border-slate-200"
                        }`}
                      >
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                          Degree & Branch
                        </span>
                        <span className={`text-xs font-bold break-words ${dark ? "text-slate-100" : "text-slate-900"}`}>
                          {selectedApplicant.degree || "B.Tech"} • {selectedApplicant.branch || "—"}
                        </span>
                      </div>

                      <div
                        className={`p-3 rounded-[8px] border shadow-sm ${
                          dark ? "bg-[#1E293B]/80 border-slate-700" : "bg-white border-slate-200"
                        }`}
                      >
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                          CGPA
                        </span>
                        <span className={`text-base font-black ${dark ? "text-white" : "text-black"}`}>
                          {selectedApplicant.cgpa || "—"}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* ── ACCORDION 2: Profiles & Portfolios ── */}
              <div
                className={`shrink-0 w-full border-2 rounded-[12px] overflow-hidden ${
                  dark
                    ? "border-slate-700 bg-[#111827] shadow-[4px_4px_0px_#020617]"
                    : "border-black bg-white shadow-[4px_4px_0px_#000]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleSection("profiles")}
                  aria-expanded={openSections.profiles}
                  className={`w-full px-5 py-4 flex items-center justify-between text-left transition-colors cursor-pointer select-none ${
                    dark ? "bg-[#111827] hover:bg-slate-800/80" : "bg-white hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <ExternalLink className={`w-4 h-4 shrink-0 ${dark ? "text-sky-400" : "text-[#5878AF]"}`} />
                    <span
                      className={`text-base font-black uppercase tracking-wider ${
                        dark ? "text-slate-100" : "text-black"
                      }`}
                      style={{ fontFamily: "var(--font-bebas)", fontSize: "1.05rem" }}
                    >
                      Profiles & Portfolios
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {portfolioLinks.length > 0 && (
                      <span
                        className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded border ${
                          dark
                            ? "bg-slate-800 text-slate-200 border-slate-600"
                            : "bg-slate-100 text-slate-700 border-slate-300"
                        }`}
                      >
                        {portfolioLinks.length} Link{portfolioLinks.length > 1 ? "s" : ""}
                      </span>
                    )}
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        dark ? "text-slate-300" : "text-black"
                      } ${openSections.profiles ? "rotate-180" : ""}`}
                    />
                  </div>
                </button>

                {openSections.profiles && (
                  <div
                    className={`border-t-2 p-5 ${
                      dark ? "border-slate-800 bg-[#0F172A]" : "border-black/10 bg-[#FAFAFA]"
                    }`}
                  >
                    {portfolioLinks.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {portfolioLinks.map((item, idx) => (
                          <div
                            key={idx}
                            className={`p-3.5 rounded-[8px] border shadow-sm flex flex-col justify-between gap-2 ${
                              dark ? "bg-[#1E293B]/80 border-slate-700" : "bg-white border-slate-200"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className={`flex items-center gap-2 font-bold text-xs ${dark ? "text-slate-100" : "text-black"}`}>
                                {item.icon}
                                <span>{item.label}</span>
                              </div>
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex items-center gap-1 text-[11px] font-bold underline shrink-0 ${
                                  dark ? "text-sky-400 hover:text-sky-300" : "text-[#2563EB] hover:text-black"
                                }`}
                              >
                                <span>Open ↗</span>
                              </a>
                            </div>
                            <span
                              className="text-[11px] font-mono text-slate-400 break-all truncate"
                              title={item.url}
                            >
                              {item.url}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div
                        className={`p-4 rounded-[8px] text-center text-xs italic ${
                          dark ? "bg-slate-800/70 text-slate-400" : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        No external profile or portfolio links provided by candidate.
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* ── ACCORDION 3: Motivation & Experience ── */}
              <div
                className={`shrink-0 w-full border-2 rounded-[12px] overflow-hidden ${
                  dark
                    ? "border-slate-700 bg-[#111827] shadow-[4px_4px_0px_#020617]"
                    : "border-black bg-white shadow-[4px_4px_0px_#000]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleSection("motivation")}
                  aria-expanded={openSections.motivation}
                  className={`w-full px-5 py-4 flex items-center justify-between text-left transition-colors cursor-pointer select-none ${
                    dark ? "bg-[#111827] hover:bg-slate-800/80" : "bg-white hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Sparkles className={`w-4 h-4 shrink-0 ${dark ? "text-sky-400" : "text-[#5878AF]"}`} />
                    <span
                      className={`text-base font-black uppercase tracking-wider ${
                        dark ? "text-slate-100" : "text-black"
                      }`}
                      style={{ fontFamily: "var(--font-bebas)", fontSize: "1.05rem" }}
                    >
                      Motivation & Experience
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      dark ? "text-slate-300" : "text-black"
                    } ${openSections.motivation ? "rotate-180" : ""}`}
                  />
                </button>

                {openSections.motivation && (
                  <div
                    className={`border-t-2 p-5 flex flex-col gap-4 font-sans text-xs ${
                      dark ? "border-slate-800 bg-[#0F172A]" : "border-black/10 bg-[#FAFAFA]"
                    }`}
                  >
                    <div>
                      <span className={`font-bold text-xs block mb-1.5 uppercase tracking-wide ${dark ? "text-slate-300" : "text-slate-800"}`}>
                        Why CodeChef VIT Chennai?
                      </span>
                      <div
                        className={`p-4 rounded-[8px] border shadow-sm leading-relaxed font-normal whitespace-pre-wrap break-words break-all [overflow-wrap:anywhere] ${
                          dark
                            ? "bg-[#1E293B]/80 border-slate-700 text-slate-200"
                            : "bg-white border-slate-200 text-slate-800"
                        }`}
                      >
                        {selectedApplicant.whyJoin || (
                          <span className="text-slate-400 italic">No motivation statement provided.</span>
                        )}
                      </div>
                    </div>

                    <div>
                      <span className={`font-bold text-xs block mb-1.5 uppercase tracking-wide ${dark ? "text-slate-300" : "text-slate-800"}`}>
                        Previous Experience / Clubs:
                      </span>
                      <div
                        className={`p-4 rounded-[8px] border shadow-sm leading-relaxed font-normal whitespace-pre-wrap break-words break-all [overflow-wrap:anywhere] ${
                          dark
                            ? "bg-[#1E293B]/80 border-slate-700 text-slate-200"
                            : "bg-white border-slate-200 text-slate-800"
                        }`}
                      >
                        {selectedApplicant.experience || (
                          <span className="text-slate-400 italic">No prior club experience mentioned.</span>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* ── ACCORDION 4: Department Responses ── */}
              <div
                className={`shrink-0 w-full border-2 rounded-[12px] overflow-hidden ${
                  dark
                    ? "border-slate-700 bg-[#111827] shadow-[4px_4px_0px_#020617]"
                    : "border-black bg-white shadow-[4px_4px_0px_#000]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleSection("department")}
                  aria-expanded={openSections.department}
                  className={`w-full px-5 py-4 flex items-center justify-between text-left transition-colors cursor-pointer select-none ${
                    dark ? "bg-[#111827] hover:bg-slate-800/80" : "bg-white hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Building className={`w-4 h-4 shrink-0 ${dark ? "text-sky-400" : "text-[#5878AF]"}`} />
                    <span
                      className={`text-base font-black uppercase tracking-wider ${
                        dark ? "text-slate-100" : "text-black"
                      }`}
                      style={{ fontFamily: "var(--font-bebas)", fontSize: "1.05rem" }}
                    >
                      Department Responses ({DEPT_LABEL[selectedApplicant.department] || selectedApplicant.department})
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      dark ? "text-slate-300" : "text-black"
                    } ${openSections.department ? "rotate-180" : ""}`}
                  />
                </button>

                {openSections.department && (
                  <div
                    className={`border-t-2 p-5 flex flex-col gap-3 font-sans ${
                      dark ? "border-slate-800 bg-[#0F172A]" : "border-black/10 bg-[#FAFAFA]"
                    }`}
                  >
                    {selectedApplicant.deptFields &&
                    Object.keys(selectedApplicant.deptFields).length > 0 ? (
                      Object.entries(selectedApplicant.deptFields).map(([key, value]) => {
                        const matchedCol = DEPT_COLUMNS[
                          selectedApplicant.department
                        ]?.find((c) => c.key === key);
                        const label = matchedCol?.label || key;

                        return (
                          <div key={key} className="text-xs">
                            <span className={`font-bold block mb-1 uppercase tracking-wide ${dark ? "text-slate-300" : "text-slate-800"}`}>
                              {label}
                            </span>
                            <div
                              className={`p-3.5 rounded-[8px] border shadow-sm leading-relaxed whitespace-pre-wrap break-words break-all [overflow-wrap:anywhere] ${
                                dark
                                  ? "bg-[#1E293B]/80 border-slate-700 text-slate-200"
                                  : "bg-white border-slate-200 text-slate-800"
                              }`}
                            >
                              {renderCellContent(value)}
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div
                        className={`p-4 rounded-[8px] text-center text-xs italic ${
                          dark ? "bg-slate-800/70 text-slate-400" : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        No department-specific responses recorded for this candidate.
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* ── ACCORDION 5: Task Submission ── */}
              <div
                className={`shrink-0 w-full border-2 rounded-[12px] overflow-hidden ${
                  dark
                    ? "border-slate-700 bg-[#111827] shadow-[4px_4px_0px_#020617]"
                    : "border-black bg-white shadow-[4px_4px_0px_#000]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleSection("task")}
                  aria-expanded={openSections.task}
                  className={`w-full px-5 py-4 flex items-center justify-between text-left transition-colors cursor-pointer select-none ${
                    dark ? "bg-[#111827] hover:bg-slate-800/80" : "bg-white hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ClipboardList
                      className={`w-4 h-4 shrink-0 ${dark ? "text-emerald-400" : "text-[#5878AF]"}`}
                    />
                    <span
                      className={`text-base font-black uppercase tracking-wider truncate ${
                        dark ? "text-slate-100" : "text-black"
                      }`}
                      style={{ fontFamily: "var(--font-bebas)", fontSize: "1.05rem" }}
                    >
                      Task Submission
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded border ${
                        selectedTaskSubmission
                          ? dark
                            ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/50"
                            : "bg-emerald-100 text-emerald-900 border-emerald-800"
                          : dark
                          ? "bg-slate-800 text-slate-400 border-slate-600"
                          : "bg-slate-100 text-slate-600 border-slate-300"
                      }`}
                    >
                      {selectedTaskSubmission ? "Submitted" : "Not Submitted"}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        dark ? "text-slate-300" : "text-black"
                      } ${openSections.task ? "rotate-180" : ""}`}
                    />
                  </div>
                </button>

                {openSections.task && (
                  <div
                    className={`border-t-2 p-5 flex flex-col gap-3 font-sans ${
                      dark ? "border-slate-800 bg-[#0F172A]" : "border-black/10 bg-[#FAFAFA]"
                    }`}
                  >
                    {selectedTaskSubmission ? (
                      <>
                        <div
                          className={`text-[11px] font-mono ${
                            dark ? "text-slate-400" : "text-slate-500"
                          }`}
                        >
                          Submitted on{" "}
                          {new Date(selectedTaskSubmission.createdAt).toLocaleString("en-IN")}
                        </div>

                        {(selectedTaskSubmission.answers || []).map((ans) => (
                          <div key={ans.fieldId} className="text-xs">
                            <span
                              className={`font-bold block mb-1 uppercase tracking-wide ${
                                dark ? "text-slate-300" : "text-slate-800"
                              }`}
                            >
                              {ans.label}
                            </span>
                            <div
                              className={`p-3.5 rounded-[8px] border shadow-sm leading-relaxed whitespace-pre-wrap break-words [overflow-wrap:anywhere] ${
                                dark
                                  ? "bg-[#1E293B]/80 border-slate-700 text-slate-200"
                                  : "bg-white border-slate-200 text-slate-800"
                              }`}
                            >
                              {renderCellContent(ans.value)}
                            </div>
                          </div>
                        ))}

                        {(selectedTaskSubmission.files || []).map((file) => (
                          <div key={file.fieldId} className="text-xs">
                            <span
                              className={`font-bold block mb-1 uppercase tracking-wide ${
                                dark ? "text-slate-300" : "text-slate-800"
                              }`}
                            >
                              {file.fieldLabel || "Attached PDF"}
                            </span>
                            <div
                              className={`p-3.5 rounded-[8px] border shadow-sm flex flex-wrap items-center justify-between gap-3 ${
                                dark
                                  ? "bg-[#1E293B]/80 border-slate-700 text-slate-200"
                                  : "bg-white border-slate-200 text-slate-800"
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <FileText className="w-5 h-5 text-rose-500 shrink-0" />
                                <div className="min-w-0">
                                  <p className="font-bold text-xs truncate">
                                    {file.originalName}
                                  </p>
                                  <p className="text-[11px] font-mono text-slate-400">
                                    PDF • {formatFileSize(file.size)}
                                  </p>
                                </div>
                              </div>
                              <a
                                href={`/api/admin/task-submissions/${encodeURIComponent(
                                  selectedTaskSubmission._id
                                )}/files/${encodeURIComponent(file.fieldId)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border-2 text-xs font-bold uppercase tracking-wider transition-colors shrink-0 ${
                                  dark
                                    ? "border-sky-500/60 bg-sky-500/15 text-sky-300 hover:bg-sky-600 hover:text-white"
                                    : "border-black bg-[#ECE9C7] text-black hover:bg-[#5878AF] hover:text-white shadow-[2px_2px_0px_#000]"
                                }`}
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                                <span>View PDF</span>
                              </a>
                            </div>
                          </div>
                        ))}
                      </>
                    ) : (
                      <div
                        className={`p-4 rounded-[8px] text-center text-xs italic ${
                          dark ? "bg-slate-800/70 text-slate-400" : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        This candidate has not submitted the department task yet.
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* ── ACCORDION 6: Internal Evaluation Notes ── */}
              <div
                className={`shrink-0 w-full border-2 rounded-[12px] overflow-hidden ${
                  dark
                    ? "border-slate-700 bg-[#111827] shadow-[4px_4px_0px_#020617]"
                    : "border-black bg-white shadow-[4px_4px_0px_#000]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleSection("notes")}
                  aria-expanded={openSections.notes}
                  className={`w-full px-5 py-4 flex items-center justify-between text-left transition-colors cursor-pointer select-none ${
                    dark
                      ? "bg-[#1E293B] hover:bg-slate-800"
                      : "bg-[#ECE9C7]/50 hover:bg-[#ECE9C7]/70"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <FileText className={`w-4 h-4 shrink-0 ${dark ? "text-[#ECE9C7]" : "text-black"}`} />
                    <span
                      className={`text-base font-black uppercase tracking-wider ${
                        dark ? "text-slate-100" : "text-black"
                      }`}
                      style={{ fontFamily: "var(--font-bebas)", fontSize: "1.05rem" }}
                    >
                      Internal Evaluation Notes
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {selectedApplicant.statusUpdatedBy && (
                      <span
                        className={`text-[11px] font-mono font-medium hidden sm:inline ${
                          dark ? "text-slate-300" : "text-slate-700"
                        }`}
                      >
                        By: {selectedApplicant.statusUpdatedBy}
                      </span>
                    )}
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        dark ? "text-slate-300" : "text-black"
                      } ${openSections.notes ? "rotate-180" : ""}`}
                    />
                  </div>
                </button>

                {openSections.notes && (
                  <div
                    className={`border-t-2 p-5 ${
                      dark ? "border-slate-800 bg-[#0F172A]" : "border-black/10 bg-[#FAF7E8]"
                    }`}
                  >
                    <p className={`text-xs mb-2 font-medium ${dark ? "text-slate-400" : "text-slate-600"}`}>
                      Add internal evaluation feedback, technical round assessment, or interviewer remarks:
                    </p>
                    <textarea
                      value={notesDraft}
                      onChange={(e) => setNotesDraft(e.target.value)}
                      placeholder="Type internal evaluation notes here..."
                      rows={4}
                      className={`w-full p-3.5 border-2 rounded-[8px] text-xs sm:text-sm font-sans focus:outline-none focus:ring-2 focus:ring-[#5878AF] ${
                        dark
                          ? "border-slate-600 bg-slate-900 text-slate-100 placeholder:text-slate-500 shadow-[2px_2px_0px_#020617]"
                          : "border-black bg-white shadow-[2px_2px_0px_#000]"
                      }`}
                    />
                    <div className="flex items-center justify-between gap-3 mt-3 flex-wrap">
                      <span className={`text-[11px] font-medium ${dark ? "text-slate-400" : "text-slate-500"}`}>
                        {selectedApplicant.statusUpdatedAt ? (
                          <>
                            Last evaluated by{" "}
                            <strong className={dark ? "text-slate-200" : undefined}>{selectedApplicant.statusUpdatedBy || "admin"}</strong> on{" "}
                            {new Date(selectedApplicant.statusUpdatedAt).toLocaleString("en-IN")}
                          </>
                        ) : (
                          "Notes persist to MongoDB and appear in CSV exports."
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={handleSaveNotes}
                        disabled={savingNotes}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] border-2 text-white text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50 transition-all ${
                          dark
                            ? "border-slate-500 bg-[#5878AF] hover:bg-[#6A8BC4] shadow-[2px_2px_0px_#020617]"
                            : "border-black bg-black hover:bg-slate-800 shadow-[2px_2px_0px_#000]"
                        }`}
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>{savingNotes ? "Saving Notes..." : "Save Notes"}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Archive / Delete Candidate Actions */}
              <div className="pt-2 pb-6 flex items-center justify-between gap-4 flex-wrap shrink-0">
                {isSuperAdmin ? (
                  <button
                    type="button"
                    onClick={() => setDeleteConfirm(selectedApplicant)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      dark
                        ? "border-rose-500/60 bg-rose-500/15 hover:bg-rose-600 hover:text-white text-rose-300 shadow-[2px_2px_0px_#4c0519]"
                        : "border-rose-700 bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 shadow-[2px_2px_0px_#881337]"
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete Candidate Permanently
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={(e) => handleArchiveApplicant(selectedApplicant._id, e)}
                  className={`text-xs font-bold underline flex items-center gap-1 cursor-pointer ${
                    dark ? "text-rose-400 hover:text-rose-300" : "text-rose-700 hover:text-rose-900"
                  }`}
                >
                  Archive candidate from active recruitment list
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Confirmation Overlay (Super Admin Only) ─────────────── */}
      {deleteConfirm && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
          onClick={() => !deleting && setDeleteConfirm(null)}
        >
          <div
            className={`w-full max-w-md border-2 rounded-[16px] p-6 flex flex-col gap-5 ${
              dark
                ? "bg-[#111827] border-slate-600 text-slate-100 shadow-[8px_8px_0px_#020617]"
                : "bg-white border-black shadow-[8px_8px_0px_rgba(0,0,0,1)]"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Icon + Title */}
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-[10px] border-2 flex items-center justify-center shrink-0 ${
                  dark
                    ? "bg-rose-500/15 border-rose-500/60 shadow-[2px_2px_0px_#4c0519]"
                    : "bg-rose-100 border-rose-700 shadow-[2px_2px_0px_#881337]"
                }`}
              >
                <Trash2 className={`w-6 h-6 ${dark ? "text-rose-400" : "text-rose-700"}`} />
              </div>
              <div>
                <h2
                  className={`text-2xl uppercase tracking-widest font-black leading-tight ${
                    dark ? "text-slate-100" : "text-black"
                  }`}
                  style={{ fontFamily: "var(--font-bebas)" }}
                >
                  Delete Candidate?
                </h2>
                <p className={`text-xs font-medium font-sans mt-0.5 ${dark ? "text-slate-400" : "text-slate-500"}`}>
                  This action is permanent and cannot be undone.
                </p>
              </div>
            </div>

            {/* Candidate Info */}
            <div
              className={`border-2 rounded-[10px] px-4 py-3 ${
                dark
                  ? "border-rose-500/50 bg-rose-950/35 shadow-[2px_2px_0px_#020617]"
                  : "border-black bg-rose-50 shadow-[2px_2px_0px_#000]"
              }`}
            >
              <p className={`text-sm font-bold font-sans ${dark ? "text-slate-100" : "text-black"}`}>{deleteConfirm.name}</p>
              <p className={`text-xs font-mono mt-0.5 ${dark ? "text-slate-300" : "text-slate-600"}`}>
                {deleteConfirm.reg_no} · {deleteConfirm.vit_email}
              </p>
              <p className={`text-xs font-sans mt-0.5 ${dark ? "text-slate-400" : "text-slate-500"}`}>
                Dept: {DEPT_LABEL[deleteConfirm.department] || deleteConfirm.department}
              </p>
            </div>

            {/* Warning */}
            <div
              className={`flex items-start gap-2 border-2 rounded-[8px] px-3 py-2.5 ${
                dark ? "border-amber-500/50 bg-amber-950/35" : "border-amber-500 bg-amber-50"
              }`}
            >
              <AlertTriangle className={`w-4 h-4 shrink-0 mt-0.5 ${dark ? "text-amber-400" : "text-amber-600"}`} />
              <p className={`text-xs font-semibold font-sans ${dark ? "text-amber-200" : "text-amber-800"}`}>
                All application data, evaluation notes, and status history for this candidate will be permanently removed from the database.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 justify-end">
              <button
                type="button"
                onClick={() => setDeleteConfirm(null)}
                disabled={deleting}
                className={`border-2 rounded-[8px] px-5 py-2 text-sm font-bold uppercase tracking-wider transition-colors active:translate-x-0.5 active:translate-y-0.5 disabled:opacity-50 cursor-pointer ${
                  dark
                    ? "border-slate-600 bg-slate-800 hover:bg-slate-700 text-slate-100 shadow-[2px_2px_0px_#020617]"
                    : "border-black bg-white hover:bg-slate-100 text-black shadow-[2px_2px_0px_rgba(0,0,0,1)] active:shadow-[1px_1px_0px_rgba(0,0,0,1)]"
                }`}
                style={{ fontFamily: "var(--font-bebas)", fontSize: "0.9rem" }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteApplicant}
                disabled={deleting}
                className="inline-flex items-center gap-2 border-2 border-rose-700 rounded-[8px] px-5 py-2 text-sm font-bold uppercase tracking-wider bg-rose-600 text-white hover:bg-rose-700 transition-colors shadow-[2px_2px_0px_#881337] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_#881337] disabled:opacity-60 cursor-pointer"
                style={{ fontFamily: "var(--font-bebas)", fontSize: "0.9rem" }}
              >
                <Trash2 className="w-4 h-4" />
                {deleting ? "Deleting..." : "Yes, Delete Permanently"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Task Form Settings Modal (Super Admin & Dept Admin) ──────── */}
      {showTaskFormModal && (
        <TaskFormManagerModal
          isSuperAdmin={isSuperAdmin}
          userDepartment={session.department}
          initialDept={selectedDept || session.department || "web_development"}
          onClose={() => setShowTaskFormModal(false)}
          isDark={dark}
        />
      )}

      {/* ── Manage Admins Modal (Super Admin Only) ────────────────────── */}
      {showAdminsModal && (
        <ManageAdminsModal
          admins={admins}
          token={token}
          onClose={() => setShowAdminsModal(false)}
          onAdminsChange={(updated) => setAdmins(updated)}
          isDark={dark}
        />
      )}
    </div>
  );
}
