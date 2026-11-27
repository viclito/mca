"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import { BookOpen, ChevronRight, Info, Layers, LogOut, LogIn, FileText, FileSpreadsheet } from "lucide-react";
import { User } from "next-auth";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";

interface NavigationData {
  id: string;
  name: string;
  slug: string;
  semesters: {
    id: string;
    name: string;
    slug: string;
    subjects: {
      id: string;
      name: string;
      slug: string;
      units: {
        id: string;
        name: string;
        slug: string;
      }[];
    }[];
  }[];
}

export function AppSidebarClient({
  courses,
  user,
  onNavigate,
}: {
  courses: NavigationData[];
  user?: User;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  
  // Use the first course as the main one for now
  const mainCourse = courses[0];

  return (
    <div className="h-full flex flex-col bg-white border-r border-[#dfe7f2]">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 border-b border-[#dfe7f2]">
        <Link href="/" prefetch={false} onClick={onNavigate} className="flex items-center gap-3 font-bold text-xl tracking-tight text-[#0e1f3b]">
          <div className="h-9 w-9 rounded-xl bg-white border border-[#dfe7f2] flex items-center justify-center shadow-sm p-1.5 shrink-0">
             <img src="/icon.svg" alt="MCA Hub" className="h-full w-full object-contain" />
          </div>
          <span>MCA Hub</span>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto py-6 px-4 space-y-6 scrollbar-thin">
         {/* Main Navigation Group */}
         {mainCourse && (
           <div className="space-y-1">
               <h4 className="px-3 text-[10px] font-bold text-[#5b6b82]/70 uppercase tracking-widest mb-2">Platform</h4>
               <Link href={`/${mainCourse.slug}`} prefetch={false} onClick={onNavigate}>
                 <div className={cn(
                     "flex items-center gap-3 px-4 py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-200 cursor-pointer",
                     pathname === `/${mainCourse.slug}` 
                       ? "bg-primary text-white shadow-md shadow-primary/15" 
                       : "text-[#5b6b82] hover:bg-primary/8 hover:text-primary"
                 )}>
                    <BookOpen className="h-4 w-4" />
                    {mainCourse.name}
                 </div>
               </Link>
           </div>
         )}
         
         {/* Tools Group */}
          <div className="space-y-1">
             <h4 className="px-3 text-[10px] font-bold text-[#5b6b82]/70 uppercase tracking-widest mb-2">Tools</h4>
             <Link href="/student/forms" prefetch={false} onClick={onNavigate}>
               <div className={cn(
                   "flex items-center gap-3 px-4 py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-200 cursor-pointer",
                   pathname.startsWith("/student/forms")
                     ? "bg-primary text-white shadow-md shadow-primary/15" 
                     : "text-[#5b6b82] hover:bg-primary/8 hover:text-primary"
               )}>
                  <FileText className="h-4 w-4" />
                  Forms & Surveys
               </div>
             </Link>
             <Link href="/student/information" prefetch={false} onClick={onNavigate}>
               <div className={cn(
                   "flex items-center gap-3 px-4 py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-200 cursor-pointer",
                   pathname.startsWith("/student/information")
                     ? "bg-primary text-white shadow-md shadow-primary/15" 
                     : "text-[#5b6b82] hover:bg-primary/8 hover:text-primary"
               )}>
                  <FileSpreadsheet className="h-4 w-4" />
                  Information
               </div>
             </Link>
          </div>

          {/* Course Hierarchy Group */}
          {mainCourse ? (
            <div className="space-y-1">
               <h4 className="px-3 text-[10px] font-bold text-[#5b6b82]/70 uppercase tracking-widest mb-2">Curriculum</h4>
               <Accordion type="multiple" className="w-full space-y-1">
                  {mainCourse.semesters.map((sem) => (
                      <AccordionItem key={sem.id} value={sem.id} className="border-none">
                          <AccordionTrigger className={cn(
                              "px-4 py-2.5 text-[13px] font-semibold text-[#0e1f3b] hover:bg-primary/5 hover:text-primary rounded-xl transition-all duration-200 group [&[data-state=open]]:text-primary [&[data-state=open]]:bg-primary/5",
                              "decoration-0 hover:no-underline"
                          )}>
                              <span>{sem.name}</span>
                          </AccordionTrigger>
                          <AccordionContent className="pb-0 pt-1">
                               <div className="flex flex-col gap-1 pl-3 border-l ml-4 border-[#dfe7f2]">
                                   {sem.subjects.length === 0 ? (
                                     <p className="px-3 py-2 text-[11px] font-medium text-[#5b6b82]/70">
                                       No subjects added yet.
                                     </p>
                                   ) : (
                                     <Accordion type="multiple" className="w-full">
                                        {sem.subjects.map((sub) => {
                                             const isActiveSubject = pathname.includes(`/${mainCourse.slug}/${sem.slug}/${sub.slug}`);
                                             
                                             return (
                                                  <AccordionItem key={sub.id} value={sub.id} className="border-none">
                                                       <div className={cn(
                                                         "flex items-center rounded-lg transition-all duration-200 hover:bg-primary/5",
                                                         isActiveSubject && "bg-primary/8"
                                                       )}>
                                                           <Link
                                                             href={`/${mainCourse.slug}/${sem.slug}/${sub.slug}`}
                                                             prefetch={false}
                                                             onClick={onNavigate}
                                                             className={cn(
                                                               "flex-1 px-3 py-2 text-[12px] font-semibold text-[#5b6b82] hover:text-primary text-left transition-colors",
                                                               isActiveSubject && "text-primary font-bold"
                                                             )}
                                                           >
                                                             {sub.name}
                                                           </Link>
                                                           {sub.units.length > 0 && (
                                                             <AccordionTrigger
                                                               aria-label={`Toggle ${sub.name} units`}
                                                               className="px-2 py-2 text-[#5b6b82]/60 hover:text-primary decoration-0 hover:no-underline group [&>svg]:hidden shrink-0"
                                                             >
                                                               <ChevronRight className="h-3.5 w-3.5 transition-transform duration-200 group-data-[state=open]:rotate-90" />
                                                             </AccordionTrigger>
                                                           )}
                                                       </div>
                                                       
                                                       {(sub.units.length > 0) && (
                                                           <AccordionContent className="pb-0 pt-1">
                                                               <div className="flex flex-col gap-1 pl-3 border-l ml-3 border-[#dfe7f2]">
                                                                   {sub.units.map(unit => {
                                                                        const unitHref = `/${mainCourse.slug}/${sem.slug}/${sub.slug}/unit/${unit.id}`;
                                                                        const isUnitActive = pathname === unitHref;
                                                                        return (
                                                                            <Link key={unit.id} href={unitHref} prefetch={false} onClick={onNavigate}>
                                                                                <div className={cn(
                                                                                    "text-[11px] py-1.5 px-3 rounded-md transition-colors duration-200 flex items-center gap-2 font-medium",
                                                                                    isUnitActive 
                                                                                        ? "text-primary font-bold bg-primary/10" 
                                                                                        : "text-[#5b6b82] hover:text-primary hover:bg-primary/5"
                                                                                )}>
                                                                                    <Layers className="h-3 w-3 opacity-70" />
                                                                                    {unit.name}
                                                                                </div>
                                                                            </Link>
                                                                        )
                                                                   })}
                                                               </div>
                                                           </AccordionContent>
                                                       )}
                                                  </AccordionItem>
                                             )
                                        })}
                                     </Accordion>
                                   )}
                               </div>
                          </AccordionContent>
                      </AccordionItem>
                  ))}
               </Accordion>
            </div>
          ) : (
            <p className="px-3 text-xs text-[#5b6b82]">No courses found.</p>
          )}
      </div>

      {/* Footer / Account Section styled as TeamHub promo card */}
      <div className="p-4 border-t border-[#dfe7f2] bg-[#fcfdfe]">
          <div className="rounded-2xl bg-primary/5 p-4.5 border border-primary/15 relative overflow-hidden group">
             <div className="flex flex-col gap-3.5 relative z-10">
                 <Link 
                    href="/about"
                    prefetch={false}
                    onClick={onNavigate}
                    className="flex items-center gap-2 text-[11px] font-bold text-[#5b6b82] hover:text-primary transition-colors"
                 >
                    <Info className="h-3.5 w-3.5 text-primary" />
                    About MCA Hub
                 </Link>

                 <div className="h-px bg-primary/10 w-full" />

                 {user ? (
                     <div className="flex flex-col gap-2.5">
                         <div className="flex flex-col gap-0.5">
                            <p className="text-xs font-bold text-[#0e1f3b] truncate">{user.name || "Student"}</p>
                            <p className="text-[10px] text-[#5b6b82] font-semibold truncate">{user.email}</p>
                         </div>
                         <button 
                            type="button"
                            onClick={() => signOut()} 
                            className="flex items-center gap-2 text-[11px] font-bold text-red-500 hover:text-red-600 transition-colors self-start"
                         >
                            <LogOut className="h-3 w-3" />
                            Sign Out
                         </button>
                     </div>
                 ) : (
                    <div className="space-y-3.5">
                      <div>
                        <h5 className="text-[11px] font-bold text-primary uppercase tracking-wider mb-0.5">Need Help?</h5>
                        <p className="text-[10px] leading-relaxed text-[#5b6b82] font-semibold">
                          Contact support via{" "}
                          <Link href="/about" onClick={onNavigate} className="underline hover:text-primary">
                            About &amp; Support
                          </Link>{" "}
                          if you find any missing notes.
                        </p>
                      </div>
                      <Button
                        asChild
                        variant="default"
                        className="w-full h-8.5 rounded-xl text-xs font-bold bg-primary text-white hover:bg-primary-dark transition-colors shadow-sm shadow-primary/10 flex items-center justify-center gap-1.5 border-none"
                      >
                        <Link href="/student/login" prefetch={false} onClick={onNavigate}>
                          <LogIn className="h-3.5 w-3.5" />
                          Sign In
                        </Link>
                      </Button>
                    </div>
                 )}
             </div>
             
             {/* Decorative background element like in TeamHub card */}
             <div className="absolute -right-4 -bottom-4 h-16 w-16 bg-primary/10 rounded-full blur-xl pointer-events-none group-hover:scale-125 transition-transform" />
          </div>
      </div>
    </div>
  );
}
