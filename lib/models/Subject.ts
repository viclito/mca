import mongoose, { Schema, model, models } from "mongoose";

const SubjectSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    slug: {
      type: String,
      required: true,
    },
    semesterId: {
      type: Schema.Types.ObjectId,
      ref: "Semester",
      required: true,
    },
  },
  { timestamps: true }
);

SubjectSchema.index({ semesterId: 1 });
SubjectSchema.index({ semesterId: 1, slug: 1 }, { unique: true });

const Subject = models.Subject || model("Subject", SubjectSchema);

export default Subject;
