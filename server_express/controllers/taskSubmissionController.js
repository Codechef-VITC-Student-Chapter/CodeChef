const mongoose = require("mongoose");
const Applicant = require("../models/Applicant");
const TaskFormConfig = require("../models/TaskFormConfig");
const TaskSubmission = require("../models/TaskSubmission");
const {
  DEFAULT_DEPARTMENTS,
  ALLOWED_FIELD_TYPES,
  VALID_DEPARTMENTS,
  getDefaultConfigForDepartment,
} = require("../utils/taskFormDefaults");

const MAX_PDF_BYTES = 5 * 1024 * 1024; // 5 MB

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeRegNo(raw) {
  return typeof raw === "string" ? raw.trim().toUpperCase() : "";
}

function isValidUrl(val) {
  if (!val || typeof val !== "string") return false;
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

function sanitizeFilename(name) {
  const base = typeof name === "string" ? name.trim() : "submission.pdf";
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, "_").replace(/_+/g, "_");
  return cleaned.toLowerCase().endsWith(".pdf") ? cleaned : `${cleaned}.pdf`;
}

function sanitizeFieldId(raw, fallbackIndex) {
  const cleaned =
    typeof raw === "string"
      ? raw
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9_]+/g, "_")
          .replace(/^_+|_+$/g, "")
      : "";
  return cleaned || `field_${fallbackIndex + 1}`;
}

async function resolveConfig(department) {
  const existing = await TaskFormConfig.findOne({ department }).lean();
  if (!existing) {
    return getDefaultConfigForDepartment(department);
  }
  const fields = Array.isArray(existing.fields)
    ? [...existing.fields].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    : [];
  return {
    _id: existing._id,
    department: existing.department,
    isOpen: existing.isOpen !== false,
    title: existing.title || getDefaultConfigForDepartment(department).title,
    description: existing.description || "",
    fields,
    updatedBy: existing.updatedBy || "",
    updatedAt: existing.updatedAt,
  };
}

// Public: List all departments with their open/closed status for the task form dropdown
const getPublicConfigsSummary = async (_req, res) => {
  try {
    const saved = await TaskFormConfig.find({})
      .select("department isOpen title")
      .lean();
    const map = new Map(saved.map((c) => [c.department, c]));

    const departments = DEFAULT_DEPARTMENTS.map((d) => {
      const cfg = map.get(d.value);
      return {
        value: d.value,
        label: d.label,
        isOpen: cfg ? cfg.isOpen !== false : true,
        title: cfg?.title || `${d.label} — Task Submission`,
      };
    });

    return res.status(200).json({ departments });
  } catch (err) {
    console.error("Get public task configs summary error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

// Public: Get full form config for a specific department
const getPublicConfigByDept = async (req, res) => {
  try {
    const { dept } = req.params;
    if (!VALID_DEPARTMENTS.has(dept)) {
      return res.status(400).json({ error: "Invalid department" });
    }
    const config = await resolveConfig(dept);
    return res.status(200).json({
      department: config.department,
      isOpen: config.isOpen,
      title: config.title,
      description: config.description,
      fields: config.fields,
    });
  } catch (err) {
    console.error("Get public task config error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

// Public: Verify candidate reg_no exists in that department's recruitment DB, form is open, and not already submitted
// READ-ONLY against Applicant & TaskSubmission (zero DB modifications)
const verifyCandidate = async (req, res) => {
  try {
    const cleanRegNo = normalizeRegNo(req.body?.reg_no);
    const department = typeof req.body?.department === "string" ? req.body.department.trim() : "";

    if (!cleanRegNo) {
      return res.status(400).json({
        allowed: false,
        code: "MISSING_REG_NO",
        message: "Please enter your registration number.",
      });
    }
    if (!VALID_DEPARTMENTS.has(department)) {
      return res.status(400).json({
        allowed: false,
        code: "INVALID_DEPARTMENT",
        message: "Please select a valid department.",
      });
    }

    const config = await resolveConfig(department);
    if (!config.isOpen) {
      return res.status(403).json({
        allowed: false,
        code: "FORM_CLOSED",
        message: "Task submissions for this department are currently closed.",
      });
    }

    const applicant = await Applicant.findOne({
      reg_no: new RegExp(`^${escapeRegex(cleanRegNo)}$`, "i"),
      department,
      isActive: true,
    })
      .select("_id")
      .lean();

    if (!applicant) {
      return res.status(404).json({
        allowed: false,
        code: "NOT_REGISTERED",
        message:
          "Your registration number was not found in the recruitment database for the selected department. Please check your registration number and department.",
      });
    }

    const existingSubmission = await TaskSubmission.findOne({
      reg_no: cleanRegNo,
      department,
    })
      .select("_id createdAt")
      .lean();

    if (existingSubmission) {
      return res.status(409).json({
        allowed: false,
        code: "ALREADY_SUBMITTED",
        message:
          "You have already submitted the task for this department. Multiple submissions are not allowed.",
        submittedAt: existingSubmission.createdAt,
      });
    }

    return res.status(200).json({
      allowed: true,
      code: "VERIFIED",
      message: "Verified! You may proceed to submit your task.",
      config: {
        department: config.department,
        isOpen: config.isOpen,
        title: config.title,
        description: config.description,
        fields: config.fields,
      },
    });
  } catch (err) {
    console.error("Verify candidate error:", err);
    return res.status(500).json({
      allowed: false,
      code: "SERVER_ERROR",
      message: "Internal Server Error",
    });
  }
};

// Public: Submit a task response (strictly verified against Applicant & TaskFormConfig, once per reg_no + department)
const submitTask = async (req, res) => {
  try {
    const cleanRegNo = normalizeRegNo(req.body?.reg_no);
    const department = typeof req.body?.department === "string" ? req.body.department.trim() : "";
    const rawAnswers = req.body?.answers && typeof req.body.answers === "object" ? req.body.answers : {};
    const rawFiles = req.body?.files && typeof req.body.files === "object" ? req.body.files : {};

    if (!cleanRegNo || !VALID_DEPARTMENTS.has(department)) {
      return res.status(400).json({
        error: "Valid registration number and department are required.",
      });
    }

    const config = await resolveConfig(department);
    if (!config.isOpen) {
      return res.status(403).json({
        error: "Task submissions for this department are currently closed.",
      });
    }

    const applicant = await Applicant.findOne({
      reg_no: new RegExp(`^${escapeRegex(cleanRegNo)}$`, "i"),
      department,
      isActive: true,
    })
      .select("_id")
      .lean();

    if (!applicant) {
      return res.status(403).json({
        error:
          "Your registration number is not registered under the selected department.",
      });
    }

    const alreadySubmitted = await TaskSubmission.findOne({
      reg_no: cleanRegNo,
      department,
    })
      .select("_id")
      .lean();

    if (alreadySubmitted) {
      return res.status(409).json({
        error: "You have already submitted the task for this department.",
      });
    }

    const answersToSave = [];
    const filesToSave = [];

    for (const field of config.fields) {
      if (field.type === "file_pdf") {
        const fileObj = rawFiles[field.id];
        const hasFile =
          fileObj &&
          typeof fileObj === "object" &&
          typeof fileObj.dataBase64 === "string" &&
          fileObj.dataBase64.trim().length > 0;

        if (!hasFile) {
          if (field.required) {
            return res.status(400).json({
              error: `Please upload a PDF file for: "${field.label}"`,
            });
          }
          continue;
        }

        const base64Clean = fileObj.dataBase64
          .replace(/^data:application\/pdf;base64,/i, "")
          .trim();

        const fileBuffer = Buffer.from(base64Clean, "base64");
        if (!fileBuffer.length) {
          return res.status(400).json({
            error: `Invalid PDF file uploaded for: "${field.label}"`,
          });
        }
        if (fileBuffer.length > MAX_PDF_BYTES) {
          return res.status(400).json({
            error: `PDF file for "${field.label}" exceeds the 5 MB limit.`,
          });
        }
        // Check PDF magic bytes: "%PDF-"
        const header = fileBuffer.subarray(0, 5).toString("ascii");
        if (header !== "%PDF-") {
          return res.status(400).json({
            error: `Only valid PDF files are allowed for: "${field.label}"`,
          });
        }

        const safeName = sanitizeFilename(fileObj.originalName);
        filesToSave.push({
          fieldId: field.id,
          fieldLabel: field.label,
          originalName: safeName,
          mimeType: "application/pdf",
          size: fileBuffer.length,
          dataBase64: base64Clean,
        });
      } else {
        const rawVal = rawAnswers[field.id];
        const strVal = typeof rawVal === "string" ? rawVal.trim() : "";

        if (field.required && !strVal) {
          return res.status(400).json({
            error: `This field is required: "${field.label}"`,
          });
        }
        if (strVal && field.type === "url" && !isValidUrl(strVal)) {
          return res.status(400).json({
            error: `Please provide a valid URL for: "${field.label}"`,
          });
        }
        if (
          strVal &&
          field.type === "select" &&
          Array.isArray(field.options) &&
          field.options.length > 0 &&
          !field.options.includes(strVal)
        ) {
          return res.status(400).json({
            error: `Please select a valid option for: "${field.label}"`,
          });
        }

        answersToSave.push({
          fieldId: field.id,
          label: field.label,
          type: field.type,
          value: strVal,
        });
      }
    }

    const submission = await TaskSubmission.create({
      applicantId: applicant._id,
      reg_no: cleanRegNo,
      department,
      answers: answersToSave,
      files: filesToSave,
    });

    return res.status(201).json({
      _id: submission._id,
      reg_no: submission.reg_no,
      department: submission.department,
      createdAt: submission.createdAt,
      message: "Task submitted successfully!",
    });
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({
        error: "You have already submitted the task for this department.",
      });
    }
    console.error("Submit task error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

// Protected (Admin / Super Admin): Get task form configs
const getAdminConfigs = async (req, res) => {
  try {
    const { role, department } = req.adminUser;
    const deptList =
      role === "super_admin"
        ? DEFAULT_DEPARTMENTS.map((d) => d.value)
        : [department].filter(Boolean);

    const configs = await Promise.all(deptList.map((d) => resolveConfig(d)));
    return res.status(200).json({ configs });
  } catch (err) {
    console.error("Get admin task configs error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

// Protected (Admin for own dept / Super Admin for any dept): Update task form config
const updateAdminConfig = async (req, res) => {
  try {
    const { dept } = req.params;
    const { role, department, email } = req.adminUser;

    if (!VALID_DEPARTMENTS.has(dept)) {
      return res.status(400).json({ error: "Invalid department" });
    }
    if (role !== "super_admin" && dept !== department) {
      return res.status(403).json({
        error: "Forbidden: You can only configure the task form for your assigned department.",
      });
    }

    const { isOpen, title, description, fields } = req.body || {};

    if (!Array.isArray(fields) || fields.length === 0) {
      return res.status(400).json({ error: "At least one form field is required." });
    }

    const seenIds = new Set();
    const sanitizedFields = [];

    for (let i = 0; i < fields.length; i++) {
      const f = fields[i];
      if (!f || typeof f !== "object") {
        return res.status(400).json({ error: `Invalid field at position ${i + 1}.` });
      }
      const label = typeof f.label === "string" ? f.label.trim() : "";
      if (!label) {
        return res.status(400).json({ error: `Field #${i + 1} must have a label.` });
      }
      const type = typeof f.type === "string" ? f.type.trim() : "";
      if (!ALLOWED_FIELD_TYPES.includes(type)) {
        return res.status(400).json({
          error: `Field "${label}" has an invalid type "${type}".`,
        });
      }

      let id = sanitizeFieldId(f.id, i);
      let suffix = 2;
      while (seenIds.has(id)) {
        id = `${sanitizeFieldId(f.id, i)}_${suffix}`;
        suffix++;
      }
      seenIds.add(id);

      const options =
        type === "select" && Array.isArray(f.options)
          ? f.options
              .map((opt) => (typeof opt === "string" ? opt.trim() : ""))
              .filter(Boolean)
          : [];

      if (type === "select" && options.length === 0) {
        return res.status(400).json({
          error: `Dropdown field "${label}" must have at least one option.`,
        });
      }

      sanitizedFields.push({
        id,
        label,
        type,
        required: Boolean(f.required),
        placeholder: typeof f.placeholder === "string" ? f.placeholder.trim() : "",
        helperText: typeof f.helperText === "string" ? f.helperText.trim() : "",
        options,
        order: i,
      });
    }

    const defaultCfg = getDefaultConfigForDepartment(dept);
    const updated = await TaskFormConfig.findOneAndUpdate(
      { department: dept },
      {
        $set: {
          department: dept,
          isOpen: typeof isOpen === "boolean" ? isOpen : true,
          title:
            typeof title === "string" && title.trim()
              ? title.trim()
              : defaultCfg.title,
          description: typeof description === "string" ? description.trim() : "",
          fields: sanitizedFields,
          updatedBy: email || "admin",
        },
      },
      { upsert: true, new: true, runValidators: true }
    ).lean();

    return res.status(200).json({
      config: updated,
      message: "Task form settings saved successfully.",
    });
  } catch (err) {
    console.error("Update admin task config error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

// Protected (Admin / Super Admin): Get task submissions (metadata only, no base64 PDF blob)
const getAdminSubmissions = async (req, res) => {
  try {
    const { role, department } = req.adminUser;
    const { dept } = req.query;

    const filter = {};
    if (role === "super_admin") {
      if (dept && typeof dept === "string" && VALID_DEPARTMENTS.has(dept)) {
        filter.department = dept;
      }
    } else {
      filter.department = department;
    }

    const submissions = await TaskSubmission.find(filter)
      .select("-files.dataBase64")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({ submissions });
  } catch (err) {
    console.error("Get admin task submissions error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

// Protected (Admin / Super Admin): Download/view uploaded PDF file from a task submission
const getSubmissionFile = async (req, res) => {
  try {
    const { id, fieldId } = req.params;
    const { role, department } = req.adminUser;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid submission ID" });
    }

    const submission = await TaskSubmission.findById(id).lean();
    if (!submission) {
      return res.status(404).json({ error: "Submission not found" });
    }

    if (role !== "super_admin" && submission.department !== department) {
      return res.status(403).json({
        error: "Forbidden: You can only access files for your assigned department.",
      });
    }

    const file = (submission.files || []).find((f) => f.fieldId === fieldId);
    if (!file || !file.dataBase64) {
      return res.status(404).json({ error: "File not found" });
    }

    const buffer = Buffer.from(file.dataBase64, "base64");
    const safeName = sanitizeFilename(file.originalName);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename="${safeName}"`);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Length", String(buffer.length));
    return res.status(200).send(buffer);
  } catch (err) {
    console.error("Get submission file error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

module.exports = {
  getPublicConfigsSummary,
  getPublicConfigByDept,
  verifyCandidate,
  submitTask,
  getAdminConfigs,
  updateAdminConfig,
  getAdminSubmissions,
  getSubmissionFile,
};
