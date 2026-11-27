"use client";

import { AdminSidebar } from "@/components/AdminSidebar";
import { Footer } from "@/components/Footer";
import { usePathname } from "next/navigation";
import { User } from "next-auth";
import { Box, Container } from "@mui/material";

const pageTitles: Record<string, string> = {
  "/admin": "Dashboard",
  "/admin/degrees": "Degrees",
  "/admin/semesters": "Semesters",
  "/admin/subjects": "Subjects",
  "/admin/units": "Units",
  "/admin/content": "Content",
  "/admin/forms": "Forms",
  "/admin/forms/builder": "Form Builder",
  "/admin/books": "Books",
  "/admin/question-papers": "Question Papers",
  "/admin/notifications": "Notices",
  "/admin/information": "Information",
  "/admin/users": "Users",
  "/admin/logs": "System Logs",
  "/admin/settings": "Settings",
};

function getMobileTitle(pathname: string): string {
  if (pageTitles[pathname]) return pageTitles[pathname];
  if (pathname.startsWith("/admin/forms/")) return "Form Results";
  return "Admin";
}

interface AdminLayoutContentProps {
  children: React.ReactNode;
  user?: User;
}

export function AdminLayoutContent({
  children,
  user
}: AdminLayoutContentProps) {
  const pathname = usePathname();
  const mobileTitle = getMobileTitle(pathname);

  return (
    <Box sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, minHeight: "100vh", bgcolor: "background.default" }}>
      <AdminSidebar mobileTitle={mobileTitle} user={user} />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          height: { md: "100vh" },
          overflowY: { md: "auto" },
          py: { xs: 3, md: 6 },
          px: { xs: 2, md: 4 },
        }}
      >
        <Container maxWidth="lg" disableGutters sx={{ display: "flex", flexDirection: "column", gap: { xs: 3, md: 4 } }}>
          {children}
          <Footer />
        </Container>
      </Box>
    </Box>
  );
}
