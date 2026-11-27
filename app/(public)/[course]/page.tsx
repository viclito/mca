import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { ArrowLeft, BookOpen, Layers, GraduationCap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import dbConnect from "@/lib/db";
import Degree from "@/lib/models/Degree";
import Semester from "@/lib/models/Semester";
import Subject from "@/lib/models/Subject";
import { Metadata } from "next";
import { generatePageMetadata } from "@/lib/seo-config";
import { generateCourseSchema, generateBreadcrumbSchema } from "@/lib/structured-data";
import { Breadcrumbs } from "@/components/Breadcrumbs";

interface PageProps {
  params: Promise<{
    course: string;
  }>;
}

async function getCourseData(slug: string) {
    await dbConnect();
    const degree = await Degree.findOne({ slug });
    if (!degree) return null;
    
    const semesters = await Semester.find({ degreeId: degree._id }).sort({ name: 1 });
    
    const semestersWithCounts = await Promise.all(semesters.map(async (sem: any) => {
        const subjectCount = await Subject.countDocuments({ semesterId: sem._id });
        return {
            ...sem.toObject(),
            subjectCount
        }
    }));

    return { degree, semesters: semestersWithCounts };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { course } = await params;
  const data = await getCourseData(course);

  if (!data) {
    return generatePageMetadata({
      title: "Course Not Found",
      description: "The requested course could not be found.",
      path: `/${course}`,
      noIndex: true,
    });
  }

  const { degree, semesters } = data;

  return generatePageMetadata({
    title: `${degree.name} - Study Materials & Curriculum`,
    description: `Access the complete ${degree.name} curriculum at CSI Institute of Technology, Thovalai. Study materials, notes, and resources for all ${semesters.length} semesters of the Masters in Computer Applications program.`,
    keywords: [
      degree.name,
      "MCA Thovalai",
      "CSIT Thovalai MCA",
      "MCA Study Materials",
      "MCA Curriculum",
      "Anna University MCA",
      "Masters in Computer Applications"
    ],
    path: `/${course}`,
  });
}

export default async function SemesterPage({ params }: PageProps) {
  const { course } = await params;
  const data = await getCourseData(course);

  if (!data) {
    return notFound();
  }

  const { degree, semesters } = data;

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: degree.name, url: `/${course}` },
  ]);

  const courseSchema = generateCourseSchema({
    name: degree.name,
    description: `Complete ${degree.name} curriculum with ${semesters.length} semesters of study materials.`,
    url: `/${course}`,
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
        <div className="bg-white rounded-2xl shadow-sm shadow-primary/5 border border-[#e2eae6] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <Breadcrumbs 
              items={[
                { label: degree.name, href: `/${course}`, current: true }
              ]} 
              className="mb-2"
            />
            <h1 className="text-2xl font-bold text-[#1c2421]">{degree.name}</h1>
          </div>
          <div className="inline-flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-xs font-bold text-primary">
            <GraduationCap className="h-4 w-4" />
            <span>Masters Program</span>
          </div>
        </div>

        {/* Adaptive Two-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Content Column: Semesters */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center gap-2 px-2">
              <Layers className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-bold text-[#1c2421]">Academic Semesters</h2>
            </div>

            {semesters.length === 0 ? (
              <Card className="border border-dashed border-[#e2eae6] bg-white rounded-2xl p-12 text-center text-[#687771]">
                <Layers className="h-10 w-10 mx-auto mb-3 opacity-25 text-primary" />
                <p className="font-semibold text-sm">No semesters added for {degree.name} yet.</p>
              </Card>
            ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {semesters.map((sem: any) => {
                const semesterNumber = sem.name.match(/\d+/)?.[0] || sem.slug.match(/\d+/)?.[0] || "1";
                
                return (
                  <Link key={sem._id.toString()} href={`/${course}/${sem.slug}`} className="block group h-full">
                    <Card className="h-full border border-[#e2eae6] shadow-sm shadow-primary/5 hover:shadow-md hover:scale-[1.01] transition-all duration-300 bg-white rounded-2xl overflow-hidden flex flex-col">
                      <CardHeader className="pb-4">
                        <div className="flex justify-between items-start mb-3">
                          <div className="p-2.5 rounded-xl bg-primary/5 group-hover:bg-primary transition-colors">
                            <Layers className="h-5 w-5 text-primary group-hover:text-white" />
                          </div>
                          <Badge className="font-bold text-[10px] uppercase shadow-none" variant="outline">
                            Semester {semesterNumber}
                          </Badge>
                        </div>
                        <CardTitle className="text-xl font-bold text-[#1c2421] group-hover:text-primary transition-colors">
                          {sem.name}
                        </CardTitle>
                        <CardDescription className="text-sm mt-2 text-[#687771] font-semibold leading-relaxed">
                          Comprehensive study materials and core subjects for this term.
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="pt-0 flex-1">
                        <div className="pt-4 border-t border-[#e2eae6] flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <BookOpen className="h-3.5 w-3.5 text-primary" />
                            <span className="text-xs font-bold text-[#1c2421]">{sem.subjectCount} Subjects</span>
                          </div>
                        </div>
                      </CardContent>
                      <CardFooter className="p-0">
                         <div className="w-full bg-[#f3f8f6] p-3 text-center border-t border-[#e2eae6]">
                            <span className="text-[10px] font-bold text-[#687771] uppercase tracking-widest group-hover:text-primary transition-colors">Explore Curriculum</span>
                         </div>
                      </CardFooter>
                    </Card>
                  </Link>
                );
              })}
            </div>
            )}
          </div>

          {/* Sidebar Area */}
          <div className="space-y-6">
            <Card className="border border-[#e2eae6] shadow-sm shadow-primary/5 rounded-2xl overflow-hidden bg-white">
              <CardHeader className="border-b border-[#e2eae6] pb-4">
                <CardTitle className="text-sm font-bold text-[#1c2421] uppercase tracking-wider">Course Overview</CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <p className="text-sm text-[#687771] leading-relaxed font-semibold">
                  The {degree.name} program is designed to provide advanced knowledge and practical training in modern computing concepts and applications.
                </p>
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#687771]">Duration</span>
                    <span className="text-sm font-bold text-[#1c2421]">2 Years</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#687771]">Total Semesters</span>
                    <span className="text-sm font-bold text-[#1c2421]">{semesters.length}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="bg-primary/5 rounded-2xl border border-primary/15 p-6 text-[#1c2421] overflow-hidden relative group">
              <div className="relative z-10 space-y-3">
                <h3 className="font-bold text-lg leading-tight text-[#1c2421]">Academic Support</h3>
                <p className="text-[#687771] text-xs font-semibold leading-relaxed">
                  Explore department updates, forms, and academic resources for this session.
                </p>
                <Button asChild variant="default" className="w-full font-bold bg-primary text-white border-none hover:bg-primary-dark mt-2 rounded-xl">
                  <Link href="/student/information">
                    View Academic Information
                  </Link>
                </Button>
              </div>
              <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform">
                <GraduationCap className="h-24 w-24" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
