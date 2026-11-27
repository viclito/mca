import React from "react";
import { getNavigationData } from "@/lib/actions/navigation";
import { AppSidebarClient } from "./AppSidebarClient";
import { auth } from "@/auth";
import { User } from "next-auth";

interface AppSidebarProps {
  courses?: any[];
  user?: User;
}

export async function AppSidebar({ courses: initialCourses, user: initialUser }: AppSidebarProps = {}) {
  let courses = initialCourses;
  let user = initialUser;

  if (!courses || user === undefined) {
    const [fetchedCourses, session] = await Promise.all([
      courses ? Promise.resolve(courses) : getNavigationData(),
      user !== undefined ? Promise.resolve(null) : auth(),
    ]);
    courses = fetchedCourses;
    if (user === undefined) {
      user = session?.user;
    }
  }

  return (
    <aside className="hidden md:flex flex-col w-[280px] border-r border-border/60 h-[calc(100vh)] shrink-0 bg-background/50 sticky top-0 z-30">
        <AppSidebarClient courses={courses || []} user={user} />
    </aside>
  );
}
