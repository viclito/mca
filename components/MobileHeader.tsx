"use client";

import { useState } from "react";
import { Menu, LogIn } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { AppSidebarClient } from "@/components/AppSidebarClient";

import { User } from "next-auth";

interface MobileHeaderProps {
    courses: any[];
    user?: User;
}

export function MobileHeader({ courses, user }: MobileHeaderProps) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#dfe7f2] bg-white/95 backdrop-blur-md md:hidden flex items-center h-16 px-5 gap-4 justify-between">
      <div className="flex items-center gap-3">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open navigation menu" className="h-9 w-9 rounded-xl hover:bg-primary/5 hover:text-primary">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-72 border-r border-[#dfe7f2]">
               <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
               <AppSidebarClient courses={courses} user={user} onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>
          <Link href="/" className="flex items-center gap-2 font-bold text-[#0e1f3b] text-base">
            <img src="/icon.svg" alt="MCA Hub" className="h-7 w-7 object-contain shrink-0" />
            <span>MCA Hub</span>
          </Link>
      </div>
      {user ? (
          <div className="text-xs font-bold text-primary bg-primary/10 px-3 py-1.5 rounded-full truncate max-w-[140px]">
              {user.name || "Student"}
          </div>
      ) : (
          <Button asChild size="sm" variant="default" className="h-8.5 rounded-xl px-4 text-xs font-bold bg-primary text-white border-none hover:bg-primary-dark">
            <Link href="/student/login">
               <LogIn className="h-3.5 w-3.5 mr-1.5" />
               Sign In
            </Link>
          </Button>
      )}
    </header>
  );
}
