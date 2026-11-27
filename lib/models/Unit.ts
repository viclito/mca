import mongoose, { Schema, model, models } from "mongoose";

const UnitSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    slug: {
      type: String,
      required: true,
    },
    subjectId: {
      type: Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
    },
  },
  { timestamps: true }
);

UnitSchema.index({ subjectId: 1 });
UnitSchema.index({ subjectId: 1, slug: 1 }, { unique: true });

const Unit = models.Unit || model("Unit", UnitSchema);

export default Unit;
