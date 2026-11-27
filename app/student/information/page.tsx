"use client";

import { useQuery } from "@tanstack/react-query";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription,
  CardFooter
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileSpreadsheet, ArrowRight, Table as TableIcon, Info, CheckCircle, Clock, AlertCircle } from "lucide-react";
import Link from "next/link";

interface Information {
  _id: string;
  title: string;
  description?: string;
  columns: string[];
  permissionMode: "view-only" | "editable" | "edit-with-proof";
  active: boolean;
  createdAt: string;
}

export default function StudentInformationListPage() {
  const { data: informationList = [], isLoading, isError, error } = useQuery<Information[]>({
    queryKey: ["studentInformation"],
    queryFn: async () => {
      const res = await fetch("/api/student/information");
      if (!res.ok) throw new Error("Failed to fetch information");
      return res.json();
    },
  });

    return (
        <div className="min-h-screen bg-background p-4 sm:p-8">
            <div className="max-w-7xl mx-auto space-y-6">
                
                {/* Header Bar with Breadcrumbs */}
                <div className="bg-white rounded-2xl shadow-sm shadow-primary/5 border border-[#dfe7f2] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs font-bold text-[#5b6b82] uppercase tracking-wider">
                            <Link href="/" className="hover:text-primary transition-colors">Home</Link>
                            <span>/</span>
                            <span className="text-[#0e1f3b]">Information</span>
                        </div>
                        <h1 className="text-2xl font-bold text-[#0e1f3b]">Administrative Resources</h1>
                    </div>
                </div>

                {/* Adaptive Two-Column Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    
                    {/* Main Resources Column */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="flex items-center gap-2 px-2">
                            <Info className="h-5 w-5 text-primary" />
                            <h2 className="text-lg font-bold text-[#0e1f3b]">Shared Data Tables</h2>
                        </div>

                        {isLoading ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {[1, 2, 3, 4].map(i => (
                                    <div key={i} className="h-52 bg-white rounded-2xl border border-[#dfe7f2] animate-pulse" />
                                ))}
                            </div>
                        ) : isError ? (
                            <div className="bg-white p-12 rounded-2xl border border-red-200 flex flex-col items-center justify-center text-center">
                                <AlertCircle className="h-8 w-8 text-red-500 mb-3" />
                                <h3 className="text-lg font-bold text-[#0e1f3b]">Unable to load resources</h3>
                                <p className="text-sm text-[#5b6b82] mt-1 font-semibold">
                                    {(error as Error)?.message || "Please try refreshing the page."}
                                </p>
                            </div>
                        ) : informationList.length === 0 ? (
                            <div className="bg-white p-12 rounded-2xl border border-[#dfe7f2] flex flex-col items-center justify-center text-center shadow-sm shadow-primary/5">
                                <div className="w-16 h-16 bg-[#f4f7fb] rounded-full flex items-center justify-center mb-4 border border-[#dfe7f2]">
                                    <FileSpreadsheet className="h-8 w-8 text-[#5b6b82]/40" />
                                </div>
                                <h3 className="text-lg font-bold text-[#0e1f3b]">No resources shared yet</h3>
                                <p className="text-sm text-[#5b6b82] mt-1 max-w-xs font-semibold">
                                    Administrative resources and shared data tables will appear here once they are published.
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {informationList.map((info) => (
                                    <Card key={info._id} className="group border border-[#dfe7f2] shadow-sm shadow-primary/5 hover:shadow-md hover:scale-[1.01] transition-all duration-300 bg-white rounded-2xl overflow-hidden flex flex-col h-full">
                                        <CardHeader className="p-6 pb-4">
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="p-2.5 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                                                    <TableIcon className="h-5 w-5" />
                                                </div>
                                                <Badge variant="outline" className="font-bold text-[10px] uppercase shadow-none rounded-lg border-primary/20 bg-primary/5 text-primary">
                                                    {info.permissionMode.replace(/-/g, ' ')}
                                                </Badge>
                                            </div>
                                            <CardTitle className="text-lg font-bold text-[#0e1f3b] group-hover:text-primary transition-colors">
                                                {info.title}
                                            </CardTitle>
                                            <CardDescription className="line-clamp-2 mt-2 text-[#5b6b82] font-semibold leading-relaxed min-h-[40px]">
                                                {info.description || "Administrative data shared for your reference and action."}
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent className="p-6 pt-0 flex-1">
                                            <div className="pt-4 border-t border-[#dfe7f2] grid grid-cols-2 gap-4">
                                                <div className="space-y-0.5">
                                                    <p className="text-[10px] font-bold text-[#5b6b82]/60 uppercase tracking-widest leading-none">Structure</p>
                                                    <p className="text-xs font-bold text-[#0e1f3b]">{info.columns.length} Columns</p>
                                                </div>
                                                <div className="space-y-0.5">
                                                    <p className="text-[10px] font-bold text-[#5b6b82]/60 uppercase tracking-widest leading-none">Shared On</p>
                                                    <p className="text-xs font-bold text-[#0e1f3b]">{new Date(info.createdAt).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                        </CardContent>
                                        <CardFooter className="p-6 pt-0">
                                            <Button asChild className="w-full h-10 font-bold shadow-sm shadow-primary/10 rounded-xl group/btn active:scale-[0.98] border-none bg-primary text-white hover:bg-primary-dark">
                                                <Link href={`/student/information/${info._id}`}>
                                                    Open Table 
                                                    <ArrowRight className="ml-2 h-3.5 w-3.5 group-hover/btn:translate-x-1 transition-transform" />
                                                </Link>
                                            </Button>
                                        </CardFooter>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Information Sidebar */}
                    <div className="space-y-6">
                        <Card className="border border-[#dfe7f2] shadow-sm shadow-primary/5 rounded-2xl overflow-hidden bg-white">
                            <CardHeader className="border-b border-[#dfe7f2] pb-4">
                                <CardTitle className="text-sm font-bold text-[#0e1f3b] uppercase tracking-wider">About Resources</CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6 space-y-4">
                                <p className="text-sm text-[#5b6b82] leading-relaxed font-semibold">
                                    These tables are provided by the administration to share important data, track progress, or collect specific informational updates.
                                </p>
                                <div className="space-y-3 pt-2">
                                    <div className="flex gap-3">
                                        <div className="mt-1 p-1 bg-primary/10 rounded-lg border border-primary/20 text-primary">
                                            <CheckCircle className="h-3.5 w-3.5" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-[#0e1f3b]">View Data</p>
                                            <p className="text-[11px] text-[#5b6b82] font-semibold">Access shared lists and records.</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-3">
                                        <div className="mt-1 p-1 bg-primary/10 rounded-lg border border-primary/20 text-primary">
                                            <Clock className="h-3.5 w-3.5" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-[#0e1f3b]">Live Updates</p>
                                            <p className="text-[11px] text-[#5b6b82] font-semibold">Stay updated with administrative changes.</p>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <div className="bg-primary/5 border border-primary/15 rounded-2xl p-6 text-[#0e1f3b] overflow-hidden relative group">
                            <div className="relative z-10 space-y-3">
                                <div className="p-3 bg-primary/10 rounded-xl w-fit">
                                    <Info className="h-6 w-6 text-primary" />
                                </div>
                                <div className="space-y-2">
                                    <h4 className="font-bold text-lg leading-tight text-[#0e1f3b]">Usage Guidelines</h4>
                                    <p className="text-[#5b6b82] text-xs font-semibold leading-relaxed">
                                        Some tables may allow direct editing. Please ensure all data entered is accurate and follows institutional policy.
                                    </p>
                                </div>
                                <Button asChild variant="default" className="w-full font-bold bg-primary text-white border-none hover:bg-primary-dark mt-2 rounded-xl">
                                    <Link href="/about">Policy Guidelines</Link>
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
