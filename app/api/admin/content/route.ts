import { NextResponse } from "next/server";
import Content from "@/lib/models/Content";
import dbConnect from "@/lib/db";
import { auth } from "@/auth";
import { logger, Logger } from "@/lib/logger";
import Unit from "@/lib/models/Unit";
import Subject from "@/lib/models/Subject";
import Semester from "@/lib/models/Semester";
import Degree from "@/lib/models/Degree";
import { withLogging } from "@/lib/api-helper";

// Ensure all models are loaded for populate to work
const models = { Unit, Subject, Semester, Degree, Content };

export const GET = withLogging(async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const unitId = searchParams.get("unitId");
    const subjectId = searchParams.get("subjectId");
    const semesterId = searchParams.get("semesterId");
    const degreeId = searchParams.get("degreeId");

    console.log('[Content API] Connecting to database...');
    const dbConnection = await Promise.race([
      dbConnect(),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Database connection timeout')), 10000)
      )
    ]);
    console.log('[Content API] Database connected successfully');

    let query: any = {};

    if (unitId) {
        query.unitId = unitId;
    } else if (subjectId) {
        console.log('[Content API] Filtering by subjectId:', subjectId);
        const units = await Unit.find({ subjectId }).select("_id");
        query.unitId = { $in: units.map(u => u._id) };
    } else if (semesterId) {
        console.log('[Content API] Filtering by semesterId:', semesterId);
        const subjects = await Subject.find({ semesterId }).select("_id");
        const units = await Unit.find({ subjectId: { $in: subjects.map(s => s._id) } }).select("_id");
        query.unitId = { $in: units.map(u => u._id) };
    } else if (degreeId) {
        console.log('[Content API] Filtering by degreeId:', degreeId);
        const semesters = await Semester.find({ degreeId }).select("_id");
        const subjects = await Subject.find({ semesterId: { $in: semesters.map(s => s._id) } }).select("_id");
        const units = await Unit.find({ subjectId: { $in: subjects.map(s => s._id) } }).select("_id");
        query.unitId = { $in: units.map(u => u._id) };
    }

    console.log('[Content API] Fetching content with query:', JSON.stringify(query));
    const content = await Content.find(query)
        .select("title type url unitId createdAt")
        .populate({
            path: 'unitId',
            select: 'name subjectId',
            populate: {
                 path: 'subjectId',
                 select: 'name semesterId',
                 populate: {
                     path: 'semesterId',
                     select: 'name degreeId',
                     populate: { path: 'degreeId', select: 'name' }
                 }
            }
        })
        .sort({ createdAt: -1 })
        .lean();

    console.log('[Content API] Successfully fetched', content.length, 'items');
    return NextResponse.json(content);
  } catch (error: any) {
    console.error('[Content API ERROR]:', error);
    console.error('[Content API ERROR Stack]:', error.stack);
    console.error('[Content API ERROR Message]:', error.message);
    return NextResponse.json({ 
      message: "Internal Server Error", 
      error: process.env.NODE_ENV === 'development' ? error.message : undefined 
    }, { status: 500 });
  }
});

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { title, type, url, unitId } = await req.json();
    if (!title || !type || !url || !unitId) {
      return NextResponse.json({ message: "All fields are required" }, { status: 400 });
    }

    await dbConnect();

    const newContent = await Content.create({
      title,
      type,
      url,
      unitId
    });

    await logger.info("Content Created", { 
        user: session.user.id, 
        category: "ADMIN",
        details: { title, type, unitId, contentId: newContent._id } 
    });

    return NextResponse.json(newContent, { status: 201 });
  } catch (error: any) {
    console.error('[Content POST Error]:', error);
    return NextResponse.json({ 
        message: "Internal Server Error", 
        error: error.message 
    }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ message: "ID is required" }, { status: 400 });
    }

    await dbConnect();
    await Content.findByIdAndDelete(id);

    await logger.info("Content Deleted", { 
        user: session.user.id, 
        category: "ADMIN",
        details: { contentId: id } 
    });

    return NextResponse.json({ message: "Content deleted successfully" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id, title, type, url, unitId } = await req.json();
    if (!id || !title || !type || !url || !unitId) {
      return NextResponse.json({ message: "All fields are required" }, { status: 400 });
    }

    await dbConnect();

    // Fetch original content BEFORE update
    const originalContent = await Content.findById(id).lean();
    if (!originalContent) {
        return NextResponse.json({ message: "Content not found" }, { status: 404 });
    }

    const content = await Content.findByIdAndUpdate(
      id,
      { title, type, url, unitId },
      { new: true }
    ).populate('unitId');

    // Calculate changes
    // We manually construct the 'new' object for comparison to avoid Mongoose document complexity in diffing
    const changes = Logger.getDiff(originalContent, { title, type, url, unitId });

    await logger.info("Content Updated", { 
        user: session.user.id, 
        category: "ADMIN",
        details: { 
            contentId: id, 
            unitId, 
            resourceName: originalContent.title,
            changes: changes || "No changes detected" 
        } 
    });

    return NextResponse.json(content);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
