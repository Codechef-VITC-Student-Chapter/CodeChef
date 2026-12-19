const mongoose = require("mongoose");

const submittedFileSchema = new mongoose.Schema(
  {
    fieldId: { type: String, required: true, trim: true },
    fieldLabel: { type: String, default: "", trim: true },
    originalName: { type: String, required: true, trim: true },
    mimeType: { type: String, default: "application/pdf" },
    size: { type: Number, required: true },
    dataBase64: { type: String, required: true },
  },
  { _id: false }
);

const submittedAnswerSchema = new mongoose.Schema(
  {
    fieldId: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    type: { type: String, required: true, trim: true },
    value: { type: String, default: "" },
  },
  { _id: false }
);

const taskSubmissionSchema = new mongoose.Schema(
  {
    applicantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Applicant",
      required: true,
    },
    reg_no: { type: String, required: true, trim: true, uppercase: true },
    department: { type: String, required: true, trim: true },
    answers: { type: [submittedAnswerSchema], default: [] },
    files: { type: [submittedFileSchema], default: [] },
  },
  { timestamps: true }
);

// Strictly enforce one task submission per candidate per department
taskSubmissionSchema.index({ reg_no: 1, department: 1 }, { unique: true });
taskSubmissionSchema.index({ department: 1, createdAt: -1 });
taskSubmissionSchema.index({ applicantId: 1 });

module.exports = mongoose.model("TaskSubmission", taskSubmissionSchema);
