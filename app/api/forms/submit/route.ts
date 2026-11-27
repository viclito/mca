import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Submission from "@/lib/models/Submission";
import Form from "@/lib/models/Form";
import User from "@/lib/models/User";
import { auth } from "@/auth";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    await dbConnect();
    const body = await req.json();
    const { formId, responses } = body;
    const studentId = session.user.id;

    if (!formId || !responses) {
      return new NextResponse("Missing required fields", { status: 400 });
    }

    const form = await Form.findById(formId);
    if (!form) {
      return new NextResponse("Form not found", { status: 404 });
    }
    if (form.status !== "active") {
      return new NextResponse("This form is no longer accepting responses.", { status: 403 });
    }

    // Check for existing submission
    const existingSubmission = await Submission.findOne({ formId, studentId });
    if (existingSubmission) {
      return new NextResponse("You have already submitted this form.", { status: 409 });
    }

    // Fetch user to get name (snapshotting the name at time of submission)
    const user = await User.findById(studentId);
    if (!user) return new NextResponse("User not found", { status: 404 });

    const submission = await Submission.create({
      formId,
      studentId,
      studentName: user.name,
      responses,
    });

    return NextResponse.json(submission);
  } catch (error: any) {
    if (error.code === 11000) {
        return new NextResponse("You have already submitted this form.", { status: 409 });
    }
    console.error("Error submitting form:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
