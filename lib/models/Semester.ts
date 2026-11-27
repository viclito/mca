import mongoose, { Schema, model, models } from "mongoose";

const SemesterSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    slug: {
      type: String,
      required: true,
    },
    degreeId: {
      type: Schema.Types.ObjectId,
      ref: "Degree",
      required: true,
    },
  },
  { timestamps: true }
);

SemesterSchema.index({ degreeId: 1 });
SemesterSchema.index({ degreeId: 1, slug: 1 }, { unique: true });

const Semester = models.Semester || model("Semester", SemesterSchema);

export default Semester;
