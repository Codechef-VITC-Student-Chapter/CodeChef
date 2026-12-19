const DEFAULT_DEPARTMENTS = [
  { value: "competitive_programming", label: "Technical (CP)" },
  { value: "projects", label: "Projects" },
  { value: "web_development", label: "Web Development" },
  { value: "design", label: "Design" },
  { value: "management", label: "Event Management" },
  { value: "marketing_and_outreach", label: "Marketing & Outreach" },
  { value: "social_media_and_content", label: "Social Media & Content" },
  { value: "finance", label: "Finance" },
];

const ALLOWED_FIELD_TYPES = ["text", "textarea", "url", "select", "file_pdf"];

const VALID_DEPARTMENTS = new Set(DEFAULT_DEPARTMENTS.map((d) => d.value));

function getDefaultFields() {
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
      order: 0,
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
      order: 1,
    },
    {
      id: "github_link",
      label: "GitHub Link of your project (Make it public)",
      type: "url",
      required: true,
      placeholder: "https://github.com/your-username/your-repo",
      helperText: "Ensure the repository is set to public so leads can review it.",
      options: [],
      order: 2,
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
      order: 3,
    },
  ];
}

function getDefaultConfigForDepartment(department) {
  const deptMeta = DEFAULT_DEPARTMENTS.find((d) => d.value === department);
  return {
    department,
    isOpen: true,
    title: deptMeta
      ? `${deptMeta.label} — Task Submission`
      : "Department Task Submission",
    description:
      "Submit your assigned recruitment task below. Only candidates registered for the selected department can proceed and submit once.",
    fields: getDefaultFields(),
  };
}

module.exports = {
  DEFAULT_DEPARTMENTS,
  ALLOWED_FIELD_TYPES,
  VALID_DEPARTMENTS,
  getDefaultFields,
  getDefaultConfigForDepartment,
};
