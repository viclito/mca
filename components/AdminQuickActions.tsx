"use client";

import Link from "next/link";
import { Button, Stack } from "@mui/material";
import {
  GraduationCap,
  LibraryBig,
  BookOpen,
  Layers,
  FileVideo,
} from "lucide-react";

const QUICK_ACTIONS = [
  { href: "/admin/degrees", label: "Add New Degree", icon: GraduationCap },
  { href: "/admin/semesters", label: "Add New Semester", icon: LibraryBig },
  { href: "/admin/subjects", label: "Add New Subject", icon: BookOpen },
  { href: "/admin/units", label: "Add New Unit", icon: Layers },
  { href: "/admin/content", label: "Add New Content", icon: FileVideo },
] as const;

export function AdminQuickActions() {
  return (
    <Stack spacing={2}>
      {QUICK_ACTIONS.map((action) => {
        const Icon = action.icon;
        return (
          <Button
            key={action.href}
            component={Link}
            href={action.href}
            variant="outlined"
            fullWidth
            startIcon={<Icon className="h-4 w-4" />}
            sx={{ justifyContent: "flex-start", py: 1.25, px: 2 }}
          >
            {action.label}
          </Button>
        );
      })}
    </Stack>
  );
}
