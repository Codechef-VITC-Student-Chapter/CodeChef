const mongoose = require("mongoose");
const { ALLOWED_FIELD_TYPES } = require("../utils/taskFormDefaults");

const taskFieldSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    type: { type: String, enum: ALLOWED_FIELD_TYPES, required: true },
    required: { type: Boolean, default: true },
    placeholder: { type: String, default: "", trim: true },
    helperText: { type: String, default: "", trim: true },
    options: { type: [String], default: [] },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const taskFormConfigSchema = new mongoose.Schema(
  {
    department: { type: String, required: true, unique: true, trim: true },
    isOpen: { type: Boolean, default: true },
    title: { type: String, default: "Department Task Submission", trim: true },
    description: { type: String, default: "", trim: true },
    fields: { type: [taskFieldSchema], default: [] },
    updatedBy: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("TaskFormConfig", taskFormConfigSchema);
