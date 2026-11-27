import Link from "next/link";
import { notFound } from "next/navigation";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ArrowLeft, BookOpen, Layers, ChevronRight, FileText, Video as VideoIcon, FileQuestion } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import dbConnect from "@/lib/db";
import Degree from "@/lib/models/Degree";
import Semester from "@/lib/models/Semester";
import Subject from "@/lib/models/Subject";
import Unit from "@/lib/models/Unit";
import Content from "@/lib/models/Content";
import Book from "@/lib/models/Book";
import QuestionPaper from "@/lib/models/QuestionPaper";
import { Metadata } from "next";
import { generatePageMetadata } from "@/lib/seo-config";
import { generateBreadcrumbSchema, generateLearningResourceSchema } from "@/lib/structured-data";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Library, ExternalLink } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

async function getSubjectData(courseSlug: string, semesterSlug: string, subjectSlug: string) {
    await dbConnect();
    const degree = await Degree.findOne({ slug: courseSlug });
    if (!degree) return null;

    const semester = await Semester.findOne({ slug: semesterSlug, degreeId: degree._id });
    if (!semester) return null;

    const subject = await Subject.findOne({ slug: subjectSlug, semesterId: semester._id }).populate({
        path: 'semesterId',
        populate: { path: 'degreeId' }
    });
    if (!subject) return null;

    const units = await Unit.find({ subjectId: subject._id }).sort({ name: 1 });
    
    const unitsWithCounts = await Promise.all(units.map(async (unit: any) => {
        const [videoCount, pdfCount, noteCount] = await Promise.all([
          Content.countDocuments({ unitId: unit._id, type: "video" }),
          Content.countDocuments({ unitId: unit._id, type: "pdf" }),
          Content.countDocuments({ unitId: unit._id, type: "note" }),
        ]);
        return {
            ...unit.toObject(),
            videoCount,
            pdfCount,
            noteCount,
        }
    }));

    const books = await Book.find({ subjectId: subject._id }).sort({ createdAt: -1 });
    const questionPapers = await QuestionPaper.find({ subjectId: subject._id }).sort({ year: -1 });

    return { subject, units: unitsWithCounts, books, questionPapers };
}

export async function generateMetadata({ params }: { params: Promise<{ course: string; semester: string; subject: string }> }): Promise<Metadata> {
  const { course, semester, subject: subjectSlug } = await params;
  const data = await getSubjectData(course, semester, subjectSlug);

  if (!data) {
    return generatePageMetadata({
      title: "Subject Not Found",
      description: "The requested subject could not be found.",
      path: `/${course}/${semester}/${subjectSlug}`,
      noIndex: true,
    });
  }

  const { subject } = data;
  const semesterName = typeof subject.semesterId === 'object' ? subject.semesterId.name : semester.toUpperCase();
  const degreeName = typeof subject.semesterId === 'object' && typeof subject.semesterId.degreeId === 'object' ? subject.semesterId.degreeId.name : course.toUpperCase();

  return generatePageMetadata({
    title: `${subject.name} - ${semesterName} Notes | ${degreeName}`,
    description: `Comprehensive study materials and core units for ${subject.name} in ${semesterName} of ${degreeName} at CSI Institute of Technology, Thovalai. Access video lectures and PDF resources.`,
    keywords: [
      subject.name,
      "MCA Thovalai",
      "CSIT Thovalai MCA",
      "Subject Notes",
      "Video Lectures",
      "MCA HUB Resources",
      ...data.units.slice(0, 5).map((u: any) => u.name)
    ],
    path: `/${course}/${semester}/${subjectSlug}`,
  });
}

export default async function SubjectDetailsPage({
  params,
}: {
  params: Promise<{ course: string; semester: string; subject: string }>;
}) {
  const { course, semester, subject: subjectSlug } = await params;
  const data = await getSubjectData(course, semester, subjectSlug);

  if (!data) return notFound();

  const { subject, units, books, questionPapers } = data;
  const semesterName = typeof subject.semesterId === 'object' ? subject.semesterId.name : semester.toUpperCase();
  const degreeName = typeof subject.semesterId === 'object' && typeof subject.semesterId.degreeId === 'object' ? subject.semesterId.degreeId.name : course.toUpperCase();

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: degreeName, url: `/${course}` },
    { name: semesterName, url: `/${course}/${semester}` },
    { name: subject.name, url: `/${course}/${semester}/${subjectSlug}` },
  ]);

  const learningResourceSchema = generateLearningResourceSchema({
    name: `${subject.name} - ${semesterName} | ${degreeName}`,
    description: `Comprehensive units and topics for ${subject.name}.`,
    url: `/${course}/${semester}/${subjectSlug}`,
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(learningResourceSchema),
        }}
      />
    <div className="min-h-screen bg-background">
       {/* Header */}
      <div className="px-6 pt-6 sm:pt-8 pb-4 sm:pb-6 border-b border-[#e2eae6] bg-white">
        <div className="max-w-6xl mx-auto">
          <Breadcrumbs 
            items={[
              { label: degreeName, href: `/${course}` },
              { label: semesterName, href: `/${course}/${semester}` },
              { label: subject.name, href: `/${course}/${semester}/${subjectSlug}`, current: true }
            ]}
            className="mb-4"
          />
          <div className="flex flex-col gap-1">
             <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1c2421]">{subject.name}</h1>
             <p className="text-sm font-semibold text-[#687771]">Select a unit to view topics and resources.</p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-6">
        <Tabs defaultValue="units" className="w-full space-y-6">
          <TabsList className="w-full justify-start h-auto p-0 bg-transparent border-b border-[#e2eae6] rounded-none gap-2 sm:gap-4">
            <TabsTrigger 
              value="units" 
              className="relative h-11 rounded-none border-b-2 border-transparent bg-transparent px-2 sm:px-3 pb-3 pt-2 font-bold text-[#687771] shadow-none transition-none data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:shadow-none"
            >
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Layers className="h-4 w-4" />
                <span>Core Units</span>
                <span className="ml-0.5 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-bold text-primary">
                  {units.length}
                </span>
              </div>
            </TabsTrigger>
            <TabsTrigger 
              value="books" 
              className="relative h-11 rounded-none border-b-2 border-transparent bg-transparent px-2 sm:px-3 pb-3 pt-2 font-bold text-[#687771] shadow-none transition-none data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:shadow-none disabled:opacity-50"
              disabled={!books || books.length === 0}
            >
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Library className="h-4 w-4" />
                <span>Reference Books</span>
                {books && books.length > 0 && (
                  <span className="ml-0.5 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-bold text-primary">
                    {books.length}
                  </span>
                )}
              </div>
            </TabsTrigger>
            <TabsTrigger 
              value="papers" 
              className="relative h-11 rounded-none border-b-2 border-transparent bg-transparent px-2 sm:px-3 pb-3 pt-2 font-bold text-[#687771] shadow-none transition-none data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:shadow-none disabled:opacity-50"
              disabled={!questionPapers || questionPapers.length === 0}
            >
              <div className="flex items-center gap-1.5 sm:gap-2">
                <FileQuestion className="h-4 w-4" />
                <span>Question Papers</span>
                {questionPapers && questionPapers.length > 0 && (
                  <span className="ml-0.5 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-bold text-primary">
                    {questionPapers.length}
                  </span>
                )}
              </div>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="units" className="mt-4 animate-in fade-in slide-in-from-bottom-3 duration-500 outline-none">
            {units.length === 0 ? (
              <div className="text-center py-16 border rounded-2xl border-dashed border-[#e2eae6] bg-white">
                <Layers className="h-10 w-10 mx-auto mb-3 opacity-25 text-primary" />
                <p className="text-sm font-semibold text-[#687771]">No units added for this subject yet.</p>
              </div>
            ) : (
            <div className="space-y-px overflow-hidden rounded-2xl border border-[#e2eae6] bg-white shadow-sm shadow-primary/5">
              {units.map((unit: any, idx: number) => (
                <Link 
                  key={unit._id.toString()} 
                  href={`/${course}/${semester}/${subjectSlug}/unit/${unit._id.toString()}`}
                  className={cn(
                    "flex items-center justify-between p-4.5 transition-all duration-200 hover:bg-primary/5 group",
                    idx !== units.length - 1 && "border-b border-[#e2eae6]"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                      <Layers className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-[#1c2421] group-hover:text-primary transition-colors">{unit.name}</h3>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="flex items-center gap-1 text-[11px] font-semibold text-[#687771]">
                          <VideoIcon className="h-3 w-3 text-primary" /> {unit.videoCount} Videos
                        </span>
                        <span className="flex items-center gap-1 text-[11px] font-semibold text-[#687771]">
                          <FileText className="h-3 w-3 text-primary" /> {unit.pdfCount + unit.noteCount} Materials
                        </span>
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#687771]/30 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                </Link>
              ))}
            </div>
            )}
          </TabsContent>

          {books && books.length > 0 && (
            <TabsContent value="books" className="mt-4 animate-in fade-in slide-in-from-bottom-3 duration-500 outline-none">
              <div className="space-y-px overflow-hidden rounded-2xl border border-[#e2eae6] bg-white shadow-sm shadow-primary/5">
                {books.map((book: any, idx: number) => (
                  <a 
                    key={book._id.toString()} 
                    href={book.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className={cn(
                      "flex items-center justify-between p-4.5 transition-all duration-200 hover:bg-primary/5 group",
                      idx !== books.length - 1 && "border-b border-[#e2eae6]"
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                        <Library className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-[#1c2421] group-hover:text-primary transition-colors">{book.title}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="h-5 px-1.5 text-[10px] uppercase font-bold tracking-wider border-primary/20 text-primary bg-primary/5">
                            PDF Book
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <ExternalLink className="h-4 w-4 text-[#687771]/30 group-hover:text-primary transition-all" />
                  </a>
                ))}
              </div>
            </TabsContent>
          )}

          {questionPapers && questionPapers.length > 0 && (
            <TabsContent value="papers" className="mt-4 animate-in fade-in slide-in-from-bottom-3 duration-500 outline-none">
              <div className="space-y-px overflow-hidden rounded-2xl border border-[#e2eae6] bg-white shadow-sm shadow-primary/5">
                {questionPapers.map((paper: any, idx: number) => (
                  <a 
                    key={paper._id.toString()} 
                    href={paper.link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className={cn(
                      "flex items-center justify-between p-4.5 transition-all duration-200 hover:bg-primary/5 group",
                      idx !== questionPapers.length - 1 && "border-b border-[#e2eae6]"
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                        <FileQuestion className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-[#1c2421] group-hover:text-primary transition-colors">{paper.title}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="h-5 px-1.5 text-[10px] uppercase font-bold tracking-wider border-primary/20 text-primary bg-primary/5">
                            {paper.year}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <ExternalLink className="h-4 w-4 text-[#687771]/30 group-hover:text-primary transition-all" />
                  </a>
                ))}
              </div>
            </TabsContent>
          )}
        </Tabs>
      </div>
    </div>
    </>
  );
}
