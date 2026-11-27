"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { FileText, CheckCircle, Clock, AlertCircle } from "lucide-react";

interface StudentFormItem {
  _id: string;
  title: string;
  description?: string;
  status: "active" | "closed" | "draft";
  createdAt: string;
  submitted?: boolean;
}

export default function StudentFormsPage() {
  const { data: forms = [], isLoading, isError, error } = useQuery<StudentFormItem[]>({
    queryKey: ["student-forms"],
    queryFn: async () => {
      const res = await fetch("/api/student/forms"); 
      if (!res.ok) throw new Error("Failed to fetch forms");
      return res.json();
    },
  });

  const submittedCount = forms.filter(f => f.submitted).length;
  const pendingCount = forms.length - submittedCount;

  return (
    <div className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
          
          {/* Header Bar with Breadcrumbs */}
          <div className="bg-white rounded-2xl shadow-sm shadow-primary/5 border border-[#dfe7f2] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#5b6b82] uppercase tracking-wider">
                      <Link href="/" className="hover:text-primary transition-colors">Home</Link>
                      <span>/</span>
                      <span className="text-[#0e1f3b]">Forms</span>
                  </div>
                  <h1 className="text-2xl font-bold text-[#0e1f3b]">Forms & Surveys</h1>
              </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Forms Listing Area */}
              <div className="lg:col-span-2 space-y-6">
                  <div className="flex items-center gap-2 px-2">
                      <FileText className="h-5 w-5 text-primary" />
                      <h2 className="text-lg font-bold text-[#0e1f3b]">Available Forms</h2>
                  </div>

                  {isLoading ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {[1, 2, 3, 4].map(i => (
                              <div key={i} className="h-48 bg-white rounded-2xl border border-[#dfe7f2] animate-pulse" />
                          ))}
                      </div>
                  ) : isError ? (
                      <div className="bg-white p-12 rounded-2xl border border-red-200 flex flex-col items-center justify-center text-center">
                          <AlertCircle className="h-8 w-8 text-red-500 mb-3" />
                          <h3 className="text-lg font-bold text-[#0e1f3b]">Unable to load forms</h3>
                          <p className="text-sm text-[#5b6b82] mt-1 font-semibold">
                              {(error as Error)?.message || "Please try refreshing the page."}
                          </p>
                      </div>
                  ) : forms.length === 0 ? (
                      <div className="bg-white p-12 rounded-2xl border border-[#dfe7f2] shadow-sm shadow-primary/5 flex flex-col items-center justify-center text-center">
                          <div className="w-16 h-16 bg-[#f4f7fb] rounded-full flex items-center justify-center mb-4 border border-[#dfe7f2]">
                              <FileText className="h-8 w-8 text-[#5b6b82]/40" />
                          </div>
                          <h3 className="text-lg font-bold text-[#0e1f3b]">No active forms</h3>
                          <p className="text-sm text-[#5b6b82] mt-1 max-w-xs font-semibold">
                              You don&apos;t have any pending forms or surveys to complete right now.
                          </p>
                      </div>
                  ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {forms.map((form) => (
                              <Card key={form._id} className="group border border-[#dfe7f2] shadow-sm shadow-primary/5 hover:shadow-md hover:scale-[1.01] transition-all duration-300 bg-white rounded-2xl overflow-hidden flex flex-col">
                                  <CardHeader className="pb-4">
                                      <div className="flex justify-between items-start mb-3">
                                          <div className={`p-2.5 rounded-xl ${form.submitted ? 'bg-primary/10 text-primary' : 'bg-amber-500/10 text-amber-600'}`}>
                                              <FileText className="h-5 w-5" />
                                          </div>
                                          {form.submitted ? (
                                              <Badge variant="default" className="flex items-center gap-1 font-bold text-[10px] uppercase shadow-none rounded-lg">
                                                  <CheckCircle className="h-3 w-3" /> Submitted
                                              </Badge>
                                          ) : (
                                              <Badge variant="secondary" className="flex items-center gap-1 font-bold text-[10px] uppercase shadow-none rounded-lg">
                                                  <Clock className="h-3 w-3" /> Action Required
                                              </Badge>
                                          )}
                                      </div>
                                      <CardTitle className="text-lg text-[#0e1f3b] group-hover:text-primary transition-colors">{form.title}</CardTitle>
                                      <CardDescription className="line-clamp-2 mt-2 text-[#5b6b82] font-semibold leading-relaxed">
                                          {form.description || "No description provided."}
                                      </CardDescription>
                                  </CardHeader>
                                  <CardContent className="flex-1 pb-6">
                                      <div className="text-[11px] font-bold text-[#5b6b82]/60 flex items-center gap-2">
                                          <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                                          Posted {new Date(form.createdAt).toLocaleDateString()}
                                      </div>
                                  </CardContent>
                                  <CardFooter className="pt-0 border-none bg-[#f4f7fb]/50 p-6">
                                      {form.submitted ? (
                                          <Button variant="outline" disabled className="w-full h-10 border-[#dfe7f2] bg-white opacity-60 font-bold text-[#5b6b82]/60 rounded-xl">
                                              Locked: Response Recorded
                                          </Button>
                                      ) : (
                                          <Button asChild className="w-full h-10 font-bold shadow-sm shadow-primary/10 rounded-xl transition-all active:scale-[0.98] border-none bg-primary text-white hover:bg-primary-dark">
                                              <Link href={`/student/forms/${form._id}`}>
                                                  Start Filling
                                              </Link>
                                          </Button>
                                      )}
                                  </CardFooter>
                              </Card>
                          ))}
                      </div>
                  )}
              </div>

              {/* Sidebar Area */}
              <div className="space-y-6">
                  {/* Stats Card */}
                  <div className="bg-white rounded-2xl shadow-sm shadow-primary/5 border border-[#dfe7f2] overflow-hidden">
                      <div className="p-5 border-b border-[#dfe7f2] bg-[#f4f7fb]">
                          <h3 className="text-xs font-bold text-[#5b6b82] uppercase tracking-widest">Statistical Overview</h3>
                      </div>
                      <div className="p-6 space-y-6">
                          <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                  <div className="p-2.5 bg-primary/10 rounded-xl text-primary">
                                      <FileText className="h-4.5 w-4.5" />
                                  </div>
                                  <span className="text-sm font-bold text-[#0e1f3b]">Total Assigned</span>
                              </div>
                              <span className="text-xl font-black text-[#0e1f3b]">{forms.length}</span>
                          </div>
                          <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                  <div className="p-2.5 bg-primary/10 rounded-xl text-primary">
                                      <Clock className="h-4.5 w-4.5" />
                                  </div>
                                  <span className="text-sm font-bold text-[#0e1f3b]">Pending Tasks</span>
                              </div>
                              <span className="text-xl font-black text-amber-600">{pendingCount}</span>
                          </div>
                          <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                  <div className="p-2.5 bg-primary/10 rounded-xl text-primary">
                                      <CheckCircle className="h-4.5 w-4.5" />
                                  </div>
                                  <span className="text-sm font-bold text-[#0e1f3b]">Completed</span>
                              </div>
                              <span className="text-xl font-black text-primary">{submittedCount}</span>
                          </div>
                      </div>
                      <div className="px-6 pb-6 pt-2 border-t border-[#dfe7f2]/50">
                          <p className="text-[11px] text-[#5b6b82] font-semibold leading-relaxed italic">
                              Academic surveys and administrative forms help us improve your student experience.
                          </p>
                      </div>
                  </div>

                  {/* Banner/Support Card */}
                  <div className="bg-primary/5 border border-primary/15 rounded-2xl p-6 text-[#0e1f3b] overflow-hidden relative group">
                      <div className="relative z-10 space-y-3">
                          <h4 className="font-bold text-lg leading-tight text-[#0e1f3b]">Need assistance?</h4>
                          <p className="text-[#5b6b82] text-xs font-semibold leading-relaxed">
                              If you're unable to access a form, please contact your department coordinator.
                          </p>
                          <Button asChild variant="default" size="sm" className="w-full font-bold bg-primary text-white border-none hover:bg-primary-dark mt-2 rounded-xl">
                              <Link href="/about">Support Center</Link>
                          </Button>
                      </div>
                      <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform">
                          <FileText className="h-24 w-24" />
                      </div>
                  </div>
              </div>
          </div>
      </div>
    </div>
  );
}
