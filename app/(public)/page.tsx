"use client";

import { useState } from "react";

import Link from "next/link";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Library, Bell, ExternalLink } from "lucide-react";

import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";

import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

interface TimetableEntry {
    date: string;
    subject: string;
    time: string;
}

interface Notification {
  _id: string;
  title: string;
  message: string;
  type: "exam" | "fees" | "general" | "seminar" | "viva" | "image";
  link?: string;
  image?: string;
  images?: string[];
  active: boolean;
  createdAt: string;
  isMain: boolean;
  timetable?: TimetableEntry[];
}


interface Content {
  _id: string;
  title: string;
  type: "video" | "pdf" | "note";
  url: string;
  unitId?: {
    _id?: string;
    name?: string;
    slug?: string;
    subjectId?: {
      name?: string;
      slug?: string;
      semesterId?: {
        name?: string;
        slug?: string;
        degreeId?: {
          name?: string;
          slug?: string;
        }
      }
    }
  } | null;
  createdAt: string;
}

interface HomeData {
  notifications: Notification[];
  recentContent: Content[];
}

export default function Home() {
  const { data: session } = useSession();
  const [mainSheetOpen, setMainSheetOpen] = useState(false);
  const [activeNotice, setActiveNotice] = useState<Notification | null>(null);

  const { data, isLoading } = useQuery<HomeData>({
    queryKey: ["homeData"],
    queryFn: async () => {
      const res = await fetch("/api/home");
      if (!res.ok) throw new Error("Failed to fetch home data");
      return res.json();
    },
  });

  const notifications = data?.notifications || [];
  const recentContent = data?.recentContent || [];

  const mainNotification = notifications.find((n) => n.isMain);
  const otherNotifications = notifications.filter((n) => !n.isMain);

  // Helper to convert Google Drive links to direct images (Thumbnail method is more reliable for embedding)
  const getDirectImageUrl = (url: string) => {
    if (!url) return "";
    if (url.includes("drive.google.com") && url.includes("/d/")) {
        const id = url.split("/d/")[1].split("/")[0];
        // sz=w2000 asks for a width of up to 2000px, getting a high-res version
        return `https://drive.google.com/thumbnail?id=${id}&sz=w2000`; 
    }
    return url;
  };

  const getContentHref = (item: Content) => {
    const degSlug = item.unitId?.subjectId?.semesterId?.degreeId?.slug;
    const semSlug = item.unitId?.subjectId?.semesterId?.slug;
    const subSlug = item.unitId?.subjectId?.slug;
    if (degSlug && semSlug && subSlug) {
      return { href: `/${degSlug}/${semSlug}/${subSlug}/read/${item._id}`, isInternal: true };
    }
    return { href: item.url, isInternal: false };
  };

  return (
    <div className="flex flex-col min-h-screen bg-background pb-20">
      <div className="hidden md:block bg-white border-b border-[#dfe7f2] sticky top-0 w-full z-40 transition-all duration-200">
        <div className="max-w-7xl mx-auto flex items-center justify-between h-16 px-6">
             <Link href="/" className="flex items-center gap-2.5 hover:opacity-85 transition-opacity">
                <img src="/icon.svg" alt="MCA Hub" className="h-7 w-7 object-contain" />
                <span className="font-bold text-sm tracking-tight text-[#0e1f3b]">
                    MCA HUB
                </span>
            </Link>
            {session?.user ? (
                 <div className="flex items-center gap-4">
                    <Link href="/student/forms" className="text-xs font-bold text-[#5b6b82] hover:text-primary transition-colors">
                        Forms
                    </Link>
                    <Link href="/student/information" className="text-xs font-bold text-[#5b6b82] hover:text-primary transition-colors">
                        Information
                    </Link>
                    {(session.user.role === "admin" || session.user.role === "super_admin") && (
                      <Link href="/admin" className="text-xs font-bold text-primary hover:underline">
                        Admin
                      </Link>
                    )}
                    <span className="text-sm font-bold text-[#0e1f3b] hidden sm:inline-block">
                        Hi, {session.user.name?.split(' ')[0] || "Student"}
                    </span>
                    <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold ring-2 ring-white shadow-sm">
                        {session.user.name?.[0] || "S"}
                    </div>
                </div>
            ) : (
                 <Button asChild variant="ghost" size="sm" className="h-8 text-xs font-bold bg-primary text-white hover:bg-primary-dark rounded-xl px-4 border-none">
                    <Link href="/student/login">
                        Sign In
                    </Link>
                </Button>
            )}
        </div>
      </div>

      <div className="flex-1 w-full max-w-7xl mx-auto pt-4 md:pt-10 px-4 sm:px-6 py-8 space-y-8">
        
        {/* Main Notification Banner - Full Width */}
        {mainNotification && (
             <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000">
                <Card
                  onClick={() => setMainSheetOpen(true)}
                  className="rounded-2xl overflow-hidden border-0 shadow-lg bg-black text-white relative min-h-[150px] flex items-center justify-center group cursor-pointer transition-all hover:scale-[1.01]"
                >
                    <Sheet open={mainSheetOpen} onOpenChange={setMainSheetOpen}>
                    {/* Precise background gradient and compact height matching reference */}
                    <div className="absolute inset-0 bg-black pointer-events-none" />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_#035392_0%,_transparent_70%)] opacity-60 pointer-events-none" />
                    
                    <CardContent className="relative z-10 flex flex-col items-center text-center space-y-5 max-w-4xl mx-auto p-8 md:p-10">
                         <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 backdrop-blur-md border border-white/10">
                            <span className="text-[9px] font-bold tracking-widest uppercase text-white/40">Update</span>
                         </div>
                        <h1 className="text-3xl md:text-5xl font-semibold tracking-tight text-white px-4">
                            {mainNotification.title}
                        </h1>
                        <p className="text-sm md:text-base text-gray-300/80 leading-relaxed line-clamp-2 whitespace-pre-wrap max-w-2xl px-6">
                            {mainNotification.message}
                        </p>
                        
                        <div className="flex flex-wrap items-center justify-center gap-6 pt-2 relative z-20">
                            <SheetTrigger asChild>
                                <Button
                                  size="lg"
                                  onClick={(e) => { e.stopPropagation(); setMainSheetOpen(true); }}
                                  className="rounded-xl bg-primary text-white hover:bg-primary-dark px-8 text-sm h-12 font-bold border-none shadow-md shadow-primary/10 active:scale-95 transition-all cursor-pointer"
                                >
                                    View Details
                                </Button>
                            </SheetTrigger>
                            {mainNotification.link && (
                                <a 
                                    href={mainNotification.link} 
                                    target="_blank" 
                                    rel="noreferrer" 
                                    className="text-primary hover:text-primary/80 text-sm font-semibold flex items-center gap-1.5 transition-all group"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    Learn more <ExternalLink className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                                </a>
                            )}
                        </div>
                    </CardContent>
                        <SheetContent className="overflow-y-auto">
                            <SheetHeader>
                                <SheetTitle>{mainNotification.type === 'general' ? 'Details' : 'Event'}</SheetTitle>
                                <SheetDescription>
                                        {mainNotification.title}
                                </SheetDescription>
                            </SheetHeader>
                            <div className="mt-6 space-y-6">
                                        {/* Display multiple images for image notifications */}
                                        {mainNotification.type === "image" && mainNotification.images && mainNotification.images.length > 0 && (
                                            <div className="space-y-3">
                                                {mainNotification.images.map((img, idx) => (
                                                    <div key={idx} className="rounded-xl overflow-hidden border border-gray-100 shadow-sm relative aspect-video bg-muted/20">
                                                        <Image 
                                                            src={getDirectImageUrl(img)} 
                                                            alt={`${mainNotification.title} - Image ${idx + 1}`} 
                                                            fill
                                                            className="object-contain" 
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                        {/* Display single image for backward compatibility */}
                                        {mainNotification.type !== "image" && mainNotification.image && (
                                            <div className="rounded-xl overflow-hidden border border-gray-100 shadow-sm relative aspect-video bg-muted/20">
                                                <Image 
                                                    src={getDirectImageUrl(mainNotification.image)} 
                                                    alt={mainNotification.title} 
                                                    fill
                                                    className="object-contain" 
                                                />
                                            </div>
                                        )}
                                {mainNotification.message && (
                                    <div className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
                                        {mainNotification.message}
                                    </div>
                                )}
                                {mainNotification.timetable && mainNotification.timetable.length > 0 && (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Date</TableHead>
                                            <TableHead>Subject</TableHead>
                                            <TableHead>Time</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {mainNotification.timetable.map((row, i) => (
                                            <TableRow key={i}>
                                                <TableCell className="font-medium">{row.date}</TableCell>
                                                <TableCell>{row.subject}</TableCell>
                                                <TableCell>{row.time}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                                )}
                            </div>
                        </SheetContent>
                    </Sheet>
                </Card>
             </div>
        )}

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-[1080px] mx-auto">
            
            {/* Left Column: Recent Materials */}
            <div className="lg:col-span-2 space-y-8">
                <div className="flex items-center gap-2 mb-4">
                     <h2 className="text-2xl font-bold tracking-tight text-[#0e1f3b]">New in Curriculum</h2>
                </div>

                {isLoading ? (
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {[1, 2].map((i) => (
                            <div key={i} className="aspect-[4/3] rounded-2xl bg-primary/5 animate-pulse" />
                        ))}
                    </div>
                ) : recentContent.length === 0 ? (
                    <Card className="border border-[#dfe7f2] shadow-sm shadow-primary/5 bg-white rounded-2xl h-64 flex flex-col items-center justify-center text-[#5b6b82]">
                        <Library className="h-10 w-10 mb-4 opacity-20 text-primary" />
                        <p>No new materials.</p>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {recentContent.map((item) => {
                          const target = getContentHref(item);
                          const unitLabel = item.unitId?.name || "Study Resource";
                          const subjectLabel = item.unitId?.subjectId?.name;
                          const cardBody = (
                            <div className="group relative bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300 ease-out cursor-pointer overflow-hidden border border-[#dfe7f2] h-full">
                                <div className="flex flex-col h-full justify-between space-y-4">
                                    <div className="space-y-1.5 relative z-10">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-primary block mb-1">
                                            {item.type}
                                        </span>
                                        <h3 className="text-xl font-bold text-[#0e1f3b] leading-tight group-hover:text-primary transition-colors line-clamp-3">
                                            {item.title}
                                        </h3>
                                        <p className="text-sm text-[#5b6b82] font-semibold line-clamp-2">
                                            {unitLabel}{subjectLabel ? ` · ${subjectLabel}` : ""}
                                        </p>
                                    </div>
                                    <div className="flex items-center justify-between pt-2">
                                         <span className="text-xs font-semibold text-[#5b6b82]/60">
                                            {new Date(item.createdAt).toLocaleDateString()}
                                         </span>
                                         <div className="h-8 w-8 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white flex items-center justify-center transition-all duration-300">
                                            <ArrowRight className="h-3.5 w-3.5" />
                                         </div>
                                    </div>
                                </div>
                            </div>
                          );

                          return target.isInternal ? (
                            <Link key={item._id} href={target.href} className="block h-full">
                              {cardBody}
                            </Link>
                          ) : (
                            <a key={item._id} href={target.href} target="_blank" rel="noopener noreferrer" className="block h-full">
                              {cardBody}
                            </a>
                          );
                        })}
                    </div>
                )}
            </div>

            {/* Right Column: Notification Feed */}
            <div className="space-y-8">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold tracking-tight text-[#0e1f3b]">Notices</h2>
                     {otherNotifications.length > 0 && <span className="flex h-2.5 w-2.5 rounded-full bg-primary" />}
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm shadow-primary/5 border border-[#dfe7f2] min-h-[400px] flex flex-col">
                    {isLoading ? (
                        <div className="space-y-6">
                            {[1,2,3].map(i => <div key={i} className="h-20 rounded-xl bg-gray-100 animate-pulse" />)}
                        </div>
                    ) : otherNotifications.length === 0 ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-gray-400 text-center space-y-4">
                            <Bell className="h-8 w-8 opacity-20" />
                            <p>No new notices.</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {otherNotifications.map((note, idx) => (
                                <div key={note._id} className={cn("group hover:bg-primary/5 transition-colors p-3 -mx-3 rounded-xl", idx !== otherNotifications.length - 1 && "border-b border-gray-100 pb-6 mb-2")}>
                                     <div className="flex items-start justify-between gap-4">
                                        <div className="space-y-1.5 flex-1">
                                            <div className="flex items-center gap-2">
                                                {/* Dot indicator for type */}
                                                <span className={cn("h-1.5 w-1.5 rounded-full", {
                                                    "bg-[#ef4444]": note.type === 'exam' || note.type === 'fees',
                                                    "bg-[#0769ce]": note.type === 'viva' || note.type === 'general',
                                                    "bg-[#7c3aed]": note.type === 'seminar',
                                                    "bg-[#db2777]": note.type === 'image',
                                                })} />
                                                <span className="text-[10px] font-bold uppercase tracking-wide text-[#5b6b82]">
                                                    {new Date(note.createdAt).toLocaleDateString()}
                                                </span>
                                            </div>
                                            <h3 className="text-base font-bold text-[#0e1f3b] leading-snug group-hover:text-primary transition-colors">
                                                {note.title}
                                            </h3>
                                            {/* Show image preview for image notifications */}
                                            {note.type === "image" && note.images && note.images.length > 0 && (
                                                <div className="flex gap-2 mt-2">
                                                     {note.images.slice(0, 3).map((img, imgIdx) => (
                                                         <div key={imgIdx} className="w-16 h-16 rounded-lg overflow-hidden border border-[#dfe7f2]">
                                                             <img 
                                                                 src={getDirectImageUrl(img)} 
                                                                 alt={`Preview ${imgIdx + 1}`} 
                                                                 className="w-full h-full object-cover" 
                                                             />
                                                         </div>
                                                     ))}
                                                     {note.images.length > 3 && (
                                                         <div className="w-16 h-16 rounded-lg bg-[#f4f7fb] flex items-center justify-center border border-[#dfe7f2]">
                                                             <span className="text-xs font-bold text-primary">+{note.images.length - 3}</span>
                                                         </div>
                                                     )}
                                                </div>
                                            )}
                                            {/* Show message preview for non-image notifications */}
                                            {note.type !== "image" && note.message && (
                                                <p className="text-sm text-[#5b6b82] leading-relaxed line-clamp-3 whitespace-pre-wrap">
                                                    {note.message}
                                                </p>
                                            )}
                                        </div>
                                     </div>
                                    
                                    <div className="flex items-center gap-3 mt-4">
                                        <Button
                                          size="sm"
                                          onClick={() => setActiveNotice(note)}
                                          className="px-4 py-1.5 rounded-xl bg-primary text-white text-[11px] font-bold uppercase tracking-tight hover:bg-primary-dark transition-all duration-300 shadow-sm shadow-primary/10 border-none h-7"
                                        >
                                            {note.type === 'exam' || (note.timetable && note.timetable.length > 0) ? 'Exam Schedule' : 'View Details'}
                                        </Button>
                                        {note.link && (
                                             <a 
                                                 href={note.link} 
                                                 target="_blank" 
                                                 rel="noreferrer" 
                                                 className="h-7 px-3 rounded-xl bg-[#f4f7fb] text-[#5b6b82] text-[11px] font-bold flex items-center gap-1.5 hover:bg-primary hover:text-white transition-all active:scale-95 border border-[#dfe7f2]" 
                                             >
                                                 Link <ExternalLink className="h-3 w-3 text-primary" />
                                             </a>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

        </div>
      </div>

      {/* Single Notice Detail Drawer */}
      <Sheet open={!!activeNotice} onOpenChange={(open) => { if (!open) setActiveNotice(null); }}>
        <SheetContent className="overflow-y-auto">
          {activeNotice && (
            <>
              <SheetHeader>
                  <SheetTitle>{activeNotice.title}</SheetTitle>
                  <SheetDescription>
                    {activeNotice.type.toUpperCase()} &middot; {new Date(activeNotice.createdAt).toLocaleDateString()}
                  </SheetDescription>
              </SheetHeader>
              <div className="mt-6 space-y-6">
                  {activeNotice.type === "image" && activeNotice.images && activeNotice.images.length > 0 && (
                      <div className="space-y-3">
                          {activeNotice.images.map((img, idx) => (
                              <div key={idx} className="rounded-xl overflow-hidden border border-gray-100 shadow-sm relative aspect-video bg-muted/20">
                                  <Image 
                                      src={getDirectImageUrl(img)} 
                                      alt={`${activeNotice.title} - Image ${idx + 1}`} 
                                      fill
                                      className="object-contain" 
                                  />
                              </div>
                          ))}
                      </div>
                  )}
                  {activeNotice.type !== "image" && activeNotice.image && (
                      <div className="rounded-xl overflow-hidden border border-gray-100 shadow-sm relative aspect-video bg-muted/20">
                          <Image 
                              src={getDirectImageUrl(activeNotice.image)} 
                              alt={activeNotice.title} 
                              fill
                              className="object-contain" 
                          />
                      </div>
                  )}
                  {activeNotice.message && (
                      <div className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
                          {activeNotice.message}
                      </div>
                  )}
                  {activeNotice.timetable && activeNotice.timetable.length > 0 && (
                      <Table>
                      <TableHeader>
                          <TableRow>
                              <TableHead>Date</TableHead>
                              <TableHead>Subject</TableHead>
                              <TableHead>Time</TableHead>
                          </TableRow>
                      </TableHeader>
                      <TableBody>
                          {activeNotice.timetable.map((row, i) => (
                              <TableRow key={i}>
                                  <TableCell className="font-medium">{row.date}</TableCell>
                                  <TableCell>{row.subject}</TableCell>
                                  <TableCell>{row.time}</TableCell>
                              </TableRow>
                          ))}
                      </TableBody>
                  </Table>
                  )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
