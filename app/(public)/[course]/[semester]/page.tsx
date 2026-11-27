import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from "@/components/ui/card";
import { ArrowLeft, BookOpen, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import dbConnect from "@/lib/db";
import Semester from "@/lib/models/Semester";
import Subject from "@/lib/models/Subject";
import Unit from "@/lib/models/Unit";
import { Metadata } from "next";
import { generatePageMetadata } from "@/lib/seo-config";
import { generateBreadcrumbSchema, generateCourseSchema } from "@/lib/structured-data";
import Degree from "@/lib/models/Degree";
import { Breadcrumbs } from "@/components/Breadcrumbs";

async function getSemesterData(courseSlug: string, semesterSlug: string) {
    await dbConnect();
    const degree = await Degree.findOne({ slug: courseSlug });
    if (!degree) return null;

    const semester = await Semester.findOne({ slug: semesterSlug, degreeId: degree._id }).populate('degreeId');
    if (!semester) return null;

    const subjects = await Subject.find({ semesterId: semester._id }).sort({ name: 1 });
    
    const subjectsWithCounts = await Promise.all(subjects.map(async (sub: any) => {
        const unitCount = await Unit.countDocuments({ subjectId: sub._id });
        return {
            ...sub.toObject(),
            unitCount
        }
    }));

    return { semester, subjects: subjectsWithCounts };
}

export async function generateMetadata({ params }: { params: Promise<{ course: string; semester: string }> }): Promise<Metadata> {
  const { course, semester } = await params;
  const data = await getSemesterData(course, semester);

  if (!data) {
    return generatePageMetadata({
      title: "Semester Not Found",
      description: "The requested semester could not be found.",
      path: `/${course}/${semester}`,
      noIndex: true,
    });
  }

  const { semester: semesterData } = data;
  const degreeName = typeof semesterData.degreeId === 'object' ? semesterData.degreeId.name : course.toUpperCase();

  return generatePageMetadata({
    title: `${semesterData.name} - ${degreeName} | Study Materials`,
    description: `Access comprehensive study materials, notes, and resources for ${semesterData.name} of ${degreeName} at CSI Institute of Technology. Including subjects like ${data.subjects.slice(0, 3).map((s: any) => s.name).join(', ')}.`,
    keywords: [
      semesterData.name,
      degreeName,
      "MCA Thovalai",
      "CSIT Thovalai MCA",
      "Semester Notes",
      "Study Materials",
      ...data.subjects.slice(0, 5).map((s: any) => s.name)
    ],
    path: `/${course}/${semester}`,
  });
}

export default async function SemesterDetailsPage({
  params,
}: {
  params: Promise<{ course: string; semester: string }>;
}) {
  const { course, semester } = await params;
  const data = await getSemesterData(course, semester);

  if (!data) return notFound();

  const { semester: semesterData, subjects } = data;
  const degreeName = typeof semesterData.degreeId === 'object' ? semesterData.degreeId.name : course.toUpperCase();

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: degreeName, url: `/${course}` },
    { name: semesterData.name, url: `/${course}/${semester}` },
  ]);

  const courseSchema = generateCourseSchema({
    name: `${semesterData.name} - ${degreeName}`,
    description: `Detailed study materials and resources for ${semesterData.name} of ${degreeName}.`,
    url: `/${course}/${semester}`,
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
          __html: JSON.stringify(courseSchema),
        }}
      />
    <div className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header Bar with Breadcrumbs */}
        <div className="bg-white rounded-2xl shadow-sm shadow-primary/5 border border-[#dfe7f2] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <Breadcrumbs 
              items={[
                { label: degreeName, href: `/${course}` },
                { label: semesterData.name, href: `/${course}/${semester}`, current: true }
              ]}
              className="mb-2"
            />
            <h1 className="text-2xl font-bold text-[#0e1f3b]">{semesterData.name} Overview</h1>
          </div>
          <div className="inline-flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-xs font-bold text-primary">
            <BookOpen className="h-4 w-4" />
            <span>{subjects.length} Core Subjects</span>
          </div>
        </div>

        {/* Adaptive Two-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Content Column: Subjects */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center gap-2 px-2">
              <BookOpen className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-bold text-[#0e1f3b]">Available Subjects</h2>
            </div>

            {subjects.length === 0 ? (
              <Card className="border border-dashed border-[#dfe7f2] bg-white rounded-2xl p-12 text-center text-[#5b6b82]">
                <BookOpen className="h-10 w-10 mx-auto mb-3 opacity-25 text-primary" />
                <p className="font-semibold text-sm">No subjects have been added for {semesterData.name} yet.</p>
              </Card>
            ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {subjects.map((sub: any) => (
                <Link key={sub._id.toString()} href={`/${course}/${semester}/${sub.slug}`} className="block group h-full">
                  <Card className="h-full border border-[#dfe7f2] shadow-sm shadow-primary/5 hover:shadow-md hover:scale-[1.01] transition-all duration-300 bg-white rounded-2xl overflow-hidden flex flex-col">
                    <CardHeader className="p-6 pb-4">
                      <div className="flex justify-between items-start mb-3">
                        <div className="p-2.5 rounded-xl bg-primary/5 group-hover:bg-primary transition-colors">
                          <BookOpen className="h-5 w-5 text-primary group-hover:text-white" />
                        </div>
                        <ChevronRight className="h-4 w-4 text-[#5b6b82]/50 group-hover:text-primary transition-colors mt-1" />
                      </div>
                      <CardTitle className="text-lg font-bold text-[#0e1f3b] group-hover:text-primary transition-colors">
                        {sub.name}
                      </CardTitle>
                      <CardDescription className="text-sm mt-2 text-[#5b6b82] font-semibold leading-relaxed">
                        Access all units, notes, and reference materials for this subject.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0 flex-1">
                      <div className="pt-4 border-t border-[#dfe7f2] flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                          <span className="text-xs font-bold text-[#0e1f3b]">{sub.unitCount} Study Units</span>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="p-0">
                       <div className="w-full bg-[#f4f7fb] p-3 text-center border-t border-[#dfe7f2]">
                          <span className="text-[10px] font-bold text-[#5b6b82] uppercase tracking-widest group-hover:text-primary transition-colors">View Materials</span>
                       </div>
                    </CardFooter>
                  </Card>
                </Link>
              ))}
            </div>
            )}
          </div>

          {/* Sidebar Area */}
          <div className="space-y-6">
            <Card className="border border-[#dfe7f2] shadow-sm shadow-primary/5 rounded-2xl overflow-hidden bg-white">
              <CardHeader className="border-b border-[#dfe7f2] pb-4">
                <CardTitle className="text-sm font-bold text-[#0e1f3b] uppercase tracking-wider">Semester Details</CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <p className="text-sm text-[#5b6b82] leading-relaxed font-semibold">
                  This semester focuses on advanced subject matters and specialized topics within the {degreeName} curriculum.
                </p>
                <div className="p-4 bg-[#f4f7fb] rounded-xl border border-[#dfe7f2] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#5b6b82]">Subjects</span>
                    <span className="text-xs font-bold text-[#0e1f3b]">{subjects.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#5b6b82]">Evaluation Type</span>
                    <span className="text-xs font-bold text-[#0e1f3b]">Semester Pattern</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border border-primary/15 bg-primary/5 text-[#0e1f3b] rounded-2xl overflow-hidden shadow-sm shadow-primary/5">
              <CardContent className="p-6 space-y-4">
                <div className="p-3 bg-primary/10 rounded-xl w-fit">
                   <ChevronRight className="h-6 w-6 text-primary" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-bold text-lg leading-tight text-[#0e1f3b]">Exam Schedule</h3>
                  <p className="text-[#5b6b82] text-xs font-semibold leading-relaxed">
                    Check the latest examination portal updates and notices for this semester&apos;s finals and internals.
                  </p>
                </div>
                <Button asChild variant="default" className="w-full font-bold bg-primary hover:bg-primary-dark text-white border-none mt-2 rounded-xl">
                  <Link href="/">
                    View Exam Notices
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
