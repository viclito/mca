"use client";

import { useState, useEffect } from "react";

import Link from "next/link";
import Image from "next/image";
import { USERS_COURSE } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { BookOpen, GraduationCap, ArrowRight, Library, MonitorPlay, Bell, FileText, Video as VideoIcon, ExternalLink, Calendar, Megaphone, CalendarClock, Clock, Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Separator } from "@/components/ui/separator";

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
  type: "video" | "pdf";
  url: string;
  unitId: {
    name: string;
    subjectId: {
      name: string;
      slug: string;
      semesterId: {
        name: string;
        slug: string;
        degreeId: {
          name: string;
          slug: string;
        }
      }
    }
  };
  createdAt: string;
}

interface HomeData {
  notifications: Notification[];
  recentContent: Content[];
}

export default function Home() {
  const { data: session, update } = useSession();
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

  // Check for missing name
  const [showNameModal, setShowNameModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [updatingName, setUpdatingName] = useState(false);



  const { data: userProfile } = useQuery({
    queryKey: ["userProfile"],
    queryFn: async () => {
      const res = await fetch("/api/user/me");
      if (!res.ok) throw new Error("Failed to fetch profile");
      return res.json();
    },
    enabled: !!session?.user,
  });

  useEffect(() => {
    const checkName = async () => {
        if (session?.user && (!session.user.name || session.user.name === "Student")) {
            if (userProfile?.name && userProfile?.name !== "Student") {
                await update({ name: userProfile.name });
                return;
            }
            setShowNameModal(true);
        }
    };
    checkName();
  }, [session, userProfile, update]);

  const handleNameUpdate = async () => {
    if (!newName.trim()) return;
    setUpdatingName(true);
    try {
        console.log(newName);
        const res = await fetch("/api/user/profile", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: newName })
        });
        
        if (res.ok) {
            await update({ name: newName });
            setShowNameModal(false);
        } else {
            alert("Failed to update name");
        }
    } catch (error) {
        console.error("Error:", error);
    } finally {
        setUpdatingName(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background pb-20">
      <Dialog open={showNameModal} onOpenChange={setShowNameModal}>
        <DialogContent className="sm:max-w-[425px]" onInteractOutside={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle>Complete Your Profile</DialogTitle>
            <DialogDescription>
              Please enter your full name to continue. This looks better on your certificates and dashboard.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Name
              </Label>
              <Input
                id="name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="col-span-3"
                placeholder="John Doe"
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleNameUpdate} disabled={updatingName || !newName.trim()}>
              {updatingName ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="hidden md:block bg-white border-b border-[#e2eae6] sticky top-0 w-full z-40 transition-all duration-200">
        <div className="max-w-7xl mx-auto flex items-center justify-between h-16 px-6">
             <div className="flex items-center gap-2.5">
                <GraduationCap className="h-5.5 w-5.5 text-primary" />
                <span className="font-bold text-sm tracking-tight text-[#1c2421]">
                    MCA HUB
                </span>
            </div>
            {session?.user ? (
                 <div className="flex items-center gap-4">
                    <Link href="/student/forms" className="text-xs font-bold text-[#687771] hover:text-primary transition-colors">
                        Forms
                    </Link>
                    <span className="text-sm font-bold text-[#1c2421] hidden sm:inline-block">
                        Hi, {session.user.name?.split(' ')[0] || "Student"}
                    </span>
                    <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold ring-2 ring-white shadow-sm">
                        {session.user.name?.[0] || "S"}
                    </div>
                </div>
            ) : (
                 <Link href="/student/login">
                    <Button variant="ghost" size="sm" className="h-8 text-xs font-bold bg-primary text-white hover:bg-primary-dark rounded-xl px-4 border-none">
                        Sign In
                    </Button>
                </Link>
            )}
        </div>
      </div>

      {/* Hero Area */}
      {/* <div className="pt-28 pb-12 px-6">
         <div className="max-w-[980px] mx-auto text-center space-y-4">
            <h1 className="text-5xl md:text-7xl font-semibold tracking-tight text-black">
                Student Dashboard
            </h1>
            <p className="text-xl md:text-2xl text-gray-500 font-medium max-w-2xl mx-auto leading-relaxed">
                Your entire curriculum, reachable at <br className="hidden md:inline" /> the speed of thought.
            </p>
         </div>
      </div> */}

      {/* Hero Area */}
      {/* <div className="pt-28 pb-12 px-6">
         <div className="max-w-[980px] mx-auto text-center space-y-4">
            <h1 className="text-5xl md:text-7xl font-semibold tracking-tight text-black">
                Student Dashboard
            </h1>
         </div>
      </div> */}

      <div className="flex-1 w-full max-w-7xl mx-auto pt-4 md:pt-10 px-6 py-8 space-y-8">
        
        {/* Main Notification Banner - Full Width */}
        {mainNotification && (
             <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000">
                <Card className="rounded-2xl overflow-hidden border-0 shadow-lg bg-black text-white relative min-h-[150px] flex items-center justify-center group cursor-pointer transition-all hover:scale-[1.01]">
                    <Sheet>
                    <SheetTrigger asChild>
                        <div className="w-full h-full absolute inset-0 z-10" />
                    </SheetTrigger>
                    
                    {/* Precise background gradient and compact height matching reference */}
                    <div className="absolute inset-0 bg-black pointer-events-none" />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_#15987d_0%,_transparent_70%)] opacity-60 pointer-events-none" />
                    
                    <CardContent className="relative z-10 flex flex-col items-center text-center space-y-5 max-w-4xl mx-auto p-8 md:p-10 pointer-events-none">
                         <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 backdrop-blur-md border border-white/10">
                            <span className="text-[9px] font-bold tracking-widest uppercase text-white/40">Update</span>
                         </div>
                        <h2 className="text-3xl md:text-5xl font-semibold tracking-tight text-white px-4">
                            {mainNotification.title}
                        </h2>
                        <p className="text-sm md:text-base text-gray-300/80 leading-relaxed line-clamp-2 whitespace-pre-wrap max-w-2xl px-6">
                            {mainNotification.message}
                        </p>
                        
                        <div className="flex flex-wrap items-center justify-center gap-6 pt-2 pointer-events-auto relative z-20">
                            <SheetTrigger asChild>
                                <Button size="lg" className="rounded-xl bg-primary text-white hover:bg-primary-dark px-8 text-sm h-12 font-bold border-none shadow-md shadow-primary/10 active:scale-95 transition-all cursor-pointer">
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
                                                    <div key={idx} className="rounded-xl overflow-hidden border border-gray-100 shadow-sm relative min-h-[200px]">
                                                        <Image 
                                                            src={getDirectImageUrl(img)} 
                                                            alt={`${mainNotification.title} - Image ${idx + 1}`} 
                                                            fill
                                                            className="object-cover" 
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                        {/* Display single image for backward compatibility */}
                                        {mainNotification.type !== "image" && mainNotification.image && (
                                            <div className="rounded-xl overflow-hidden border border-gray-100 shadow-sm relative min-h-[200px]">
                                                <Image 
                                                    src={getDirectImageUrl(mainNotification.image)} 
                                                    alt={mainNotification.title} 
                                                    fill
                                                    className="object-cover" 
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
                     <h2 className="text-2xl font-bold tracking-tight text-[#1c2421]">New in Curriculum</h2>
                </div>

                {isLoading ? (
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {[1, 2].map((i) => (
                            <div key={i} className="aspect-[4/3] rounded-2xl bg-primary/5 animate-pulse" />
                        ))}
                    </div>
                ) : recentContent.length === 0 ? (
                    <Card className="border border-[#e2eae6] shadow-sm shadow-primary/5 bg-white rounded-2xl h-64 flex flex-col items-center justify-center text-[#687771]">
                        <Library className="h-10 w-10 mb-4 opacity-20 text-primary" />
                        <p>No new materials.</p>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {recentContent.map((item) => (
                         <a key={item._id} href={item.url} target="_blank" rel="noopener noreferrer" className="block h-full">
                            <div className="group relative bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300 ease-out cursor-pointer overflow-hidden border border-[#e2eae6] h-full">
                                <div className="flex flex-col h-full justify-between space-y-4">
                                    <div className="space-y-1.5 relative z-10">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-primary block mb-1">
                                            {item.type}
                                        </span>
                                        <h3 className="text-xl font-bold text-[#1c2421] leading-tight group-hover:text-primary transition-colors line-clamp-3">
                                            {item.title}
                                        </h3>
                                        <p className="text-sm text-[#687771] font-semibold line-clamp-2">
                                            {item.unitId.name} &middot; {item.unitId.subjectId.name}
                                        </p>
                                    </div>
                                    <div className="flex items-center justify-between pt-2">
                                         <span className="text-xs font-semibold text-[#687771]/60">
                                            {new Date(item.createdAt).toLocaleDateString()}
                                         </span>
                                         <div className="h-8 w-8 rounded-xl bg-primary text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                                            <ArrowRight className="h-3.5 w-3.5" />
                                         </div>
                                    </div>
                                </div>
                            </div>
                         </a>
                        ))}
                    </div>
                )}
            </div>

            {/* Right Column: Notification Feed */}
            <div className="space-y-8">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold tracking-tight text-[#1c2421]">Notices</h2>
                     {otherNotifications.length > 0 && <span className="flex h-2.5 w-2.5 rounded-full bg-primary" />}
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm shadow-primary/5 border border-[#e2eae6] min-h-[400px]">
                    {isLoading ? (
                        <div className="space-y-6">
                            {[1,2,3].map(i => <div key={i} className="h-20 rounded-xl bg-gray-100 animate-pulse" />)}
                        </div>
                    ) : otherNotifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-gray-400 text-center space-y-4">
                            <Bell className="h-8 w-8 opacity-20" />
                            <p>No new notices.</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {otherNotifications.map((note, idx) => (
                                <Sheet key={note._id}>
                                    <SheetTrigger asChild>
                                <div className={cn("group cursor-pointer hover:bg-primary/5 transition-colors p-3 -mx-3 rounded-xl", idx !== otherNotifications.length - 1 && "border-b border-gray-100 pb-6 mb-2")}>
                                     <div className="flex items-start justify-between gap-4">
                                        <div className="space-y-1.5 flex-1">
                                            <div className="flex items-center gap-2">
                                                {/* Dot indicator for type */}
                                                <span className={cn("h-1.5 w-1.5 rounded-full", {
                                                    "bg-[#ef4444]": note.type === 'exam' || note.type === 'fees',
                                                    "bg-[#1ab293]": note.type === 'viva' || note.type === 'general',
                                                    "bg-[#7c3aed]": note.type === 'seminar',
                                                    "bg-[#db2777]": note.type === 'image',
                                                })} />
                                                <span className="text-[10px] font-bold uppercase tracking-wide text-[#687771]">
                                                    {new Date(note.createdAt).toLocaleDateString()}
                                                </span>
                                            </div>
                                            <h3 className="text-base font-bold text-[#1c2421] leading-snug group-hover:text-primary transition-colors">
                                                {note.title}
                                            </h3>
                                            {/* Show image preview for image notifications */}
                                            {note.type === "image" && note.images && note.images.length > 0 && (
                                                <div className="flex gap-2 mt-2">
                                                     {note.images.slice(0, 3).map((img, imgIdx) => (
                                                         <div key={imgIdx} className="w-16 h-16 rounded-lg overflow-hidden border border-[#e2eae6]">
                                                             <img 
                                                                 src={getDirectImageUrl(img)} 
                                                                 alt={`Preview ${imgIdx + 1}`} 
                                                                 className="w-full h-full object-cover" 
                                                             />
                                                         </div>
                                                     ))}
                                                     {note.images.length > 3 && (
                                                         <div className="w-16 h-16 rounded-lg bg-[#f3f8f6] flex items-center justify-center border border-[#e2eae6]">
                                                             <span className="text-xs font-bold text-primary">+{note.images.length - 3}</span>
                                                         </div>
                                                     )}
                                                </div>
                                            )}
                                            {/* Show message preview for non-image notifications */}
                                            {note.type !== "image" && note.message && (
                                                <p className="text-sm text-[#687771] leading-relaxed line-clamp-3 whitespace-pre-wrap">
                                                    {note.message}
                                                </p>
                                            )}
                                        </div>
                                     </div>
                                    
                                    <div className="flex items-center gap-3 mt-4">
                                        <div className="px-4 py-1.5 rounded-xl bg-primary text-white text-[11px] font-bold uppercase tracking-tight hover:bg-primary-dark transition-all duration-300 shadow-sm shadow-primary/10 active:scale-95 border-none">
                                            {note.type === 'exam' || (note.timetable && note.timetable.length > 0) ? 'Exam Schedule' : 'View Details'}
                                        </div>
                                        {note.link && (
                                             <a 
                                                 href={note.link} 
                                                 target="_blank" 
                                                 rel="noreferrer" 
                                                 className="h-7 px-3 rounded-xl bg-[#f3f8f6] text-[#687771] text-[11px] font-bold flex items-center gap-1.5 hover:bg-primary hover:text-white transition-all relative z-30 active:scale-95 border border-[#e2eae6]" 
                                                 onClick={(e) => e.stopPropagation()}
                                             >
                                                 Link <ExternalLink className="h-3 w-3 text-primary" />
                                             </a>
                                        )}
                                    </div>
                                </div>
                                    </SheetTrigger>
                                    <SheetContent className="overflow-y-auto">
                                        <SheetHeader>
                                            <SheetTitle>{note.title}</SheetTitle>
                                            <SheetDescription>{note.message}</SheetDescription>
                                        </SheetHeader>
                                        <div className="mt-6 space-y-6">
                                            {/* Display multiple images for image notifications */}
                                            {note.type === "image" && note.images && note.images.length > 0 && (
                                                <div className="space-y-3">
                                                    {note.images.map((img, idx) => (
                                                        <div key={idx} className="rounded-xl overflow-hidden border border-gray-100 shadow-sm relative min-h-[200px]">
                                                            <Image 
                                                                src={getDirectImageUrl(img)} 
                                                                alt={`${note.title} - Image ${idx + 1}`} 
                                                                fill
                                                                className="object-cover" 
                                                            />
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                            {/* Display single image for backward compatibility */}
                                            {note.type !== "image" && note.image && (
                                                <div className="rounded-xl overflow-hidden border border-gray-100 shadow-sm relative min-h-[200px]">
                                                    <Image 
                                                        src={getDirectImageUrl(note.image)} 
                                                        alt={note.title} 
                                                        fill
                                                        className="object-cover" 
                                                    />
                                                </div>
                                            )}
                                            {note.message && (
                                                <div className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
                                                    {note.message}
                                                </div>
                                            )}
                                            {note.timetable && note.timetable.length > 0 && (
                                                <Table>
                                                <TableHeader>
                                                    <TableRow>
                                                        <TableHead>Date</TableHead>
                                                        <TableHead>Subject</TableHead>
                                                        <TableHead>Time</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {note.timetable.map((row, i) => (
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
                            ))}
                        </div>
                    )}
                </div>
            </div>

        </div>
      </div>
    </div>
  );
}
