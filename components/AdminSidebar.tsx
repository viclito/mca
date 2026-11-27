"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { User as AuthUser } from "next-auth";
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Avatar,
  Chip,
  IconButton,
  Divider,
  Button
} from "@mui/material";
import {
  LayoutDashboard,
  GraduationCap,
  LibraryBig,
  BookOpen,
  Layers,
  FileVideo,
  LogOut,
  Settings,
  Menu as MenuIcon,
  Megaphone,
  Info,
  FileText,
  FileSpreadsheet,
  Library,
  FileQuestion,
  Activity,
  Users
} from "lucide-react";

const sidebarItems = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Degrees", href: "/admin/degrees", icon: GraduationCap },
  { label: "Semesters", href: "/admin/semesters", icon: LibraryBig },
  { label: "Subjects", href: "/admin/subjects", icon: BookOpen },
  { label: "Books", href: "/admin/books", icon: Library },
  { label: "Units", href: "/admin/units", icon: Layers },
  { label: "Content", href: "/admin/content", icon: FileVideo },
  { label: "Forms", href: "/admin/forms", icon: FileText },
  { label: "Notices", href: "/admin/notifications", icon: Megaphone },
  { label: "Question Papers", href: "/admin/question-papers", icon: FileQuestion },
  { label: "Information", href: "/admin/information", icon: FileSpreadsheet },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "System Logs", href: "/admin/logs", icon: Activity },
];

interface SidebarContentProps {
  onLinkClick?: () => void;
  user?: AuthUser;
}

function SidebarContent({ onLinkClick, user }: SidebarContentProps) {
  const pathname = usePathname();

  const filteredItems = sidebarItems.filter((item) => {
    if (item.href === "/admin/logs") {
      return user?.role === "super_admin";
    }
    return true;
  });

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%", bgcolor: "background.paper" }}>
      {/* Title */}
      <Box sx={{ height: 64, display: "flex", alignItems: "center", gap: 1.5, px: 3, borderBottom: 1, borderColor: "divider" }}>
        <Box
          component="img"
          src="/icon.svg"
          alt="MCA Hub"
          sx={{ width: 28, height: 28, objectFit: "contain", flexShrink: 0 }}
        />
        <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: "-0.02em", color: "primary.main" }}>
          MCA Admin
        </Typography>
      </Box>

      {/* User Info */}
      <Box sx={{ p: 2.5, borderBottom: 1, borderColor: "divider", bgcolor: "rgba(248, 250, 252, 0.5)" }}>
        {user ? (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Avatar sx={{ bgcolor: "primary.main", width: 40, height: 40, fontWeight: 700 }}>
              {user.name ? user.name[0].toUpperCase() : "A"}
            </Avatar>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography variant="subtitle2" noWrap sx={{ fontWeight: 700, color: "text.primary" }}>
                {user.name || "Admin"}
              </Typography>
              <Typography variant="caption" noWrap sx={{ color: "text.secondary", display: "block" }}>
                {user.email}
              </Typography>
              <Chip
                label={user.role === "super_admin" ? "Super Admin" : "Admin"}
                size="small"
                color={user.role === "super_admin" ? "primary" : "secondary"}
                sx={{ height: 18, fontSize: "0.65rem", fontWeight: 700, mt: 0.5 }}
              />
            </Box>
          </Box>
        ) : (
          <Typography variant="body2" sx={{ fontWeight: 600 }}>Guest</Typography>
        )}
      </Box>

      {/* Navigation List */}
      <Box sx={{ flex: 1, overflowY: "auto", py: 2, px: 1.5 }}>
        <List disablePadding>
          {filteredItems.map((item) => {
            const isActive = item.href === "/admin"
              ? pathname === "/admin"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <ListItem key={item.href} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  component={Link}
                  href={item.href}
                  prefetch={false}
                  onClick={onLinkClick}
                  selected={isActive}
                  sx={{
                    borderRadius: 2,
                    py: 1,
                    px: 2,
                    transition: "all 0.2s ease",
                    color: isActive ? "primary.contrastText" : "text.secondary",
                    bgcolor: isActive ? "primary.main" : "transparent",
                    boxShadow: isActive ? "0 4px 12px rgba(7, 105, 206, 0.2)" : "none",
                    "&.Mui-selected": {
                      color: "primary.contrastText",
                      bgcolor: "primary.main",
                      "&:hover": {
                        bgcolor: "primary.dark",
                      },
                    },
                    "&:hover": {
                      bgcolor: isActive ? "primary.dark" : "action.hover",
                      color: isActive ? "primary.contrastText" : "text.primary",
                      transform: "translateX(4px)",
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 32, color: "inherit" }}>
                    <item.icon className="h-4 w-4" />
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Typography
                        variant="body2"
                        sx={{
                          fontSize: "0.875rem",
                          fontWeight: isActive ? 700 : 500,
                          color: isActive ? "#ffffff" : "inherit",
                        }}
                      >
                        {item.label}
                      </Typography>
                    }
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      <Divider />

      {/* Footer Account Links */}
      <Box sx={{ p: 2, display: "flex", flexDirection: "column", gap: 0.5 }}>
        <ListItemButton
          component={Link}
          href="/admin/settings"
          prefetch={false}
          onClick={onLinkClick}
          selected={pathname === "/admin/settings"}
          sx={{
            borderRadius: 2,
            py: 0.75,
            px: 2,
            color: pathname === "/admin/settings" ? "primary.main" : "text.secondary",
            bgcolor: pathname === "/admin/settings" ? "rgba(7, 105, 206, 0.08)" : "transparent",
            "&.Mui-selected": {
              color: "primary.main",
              bgcolor: "rgba(7, 105, 206, 0.1)",
            },
            "&:hover": { color: "text.primary" },
          }}
        >
          <ListItemIcon sx={{ minWidth: 32, color: "inherit" }}>
            <Settings className="h-4 w-4" />
          </ListItemIcon>
          <ListItemText
            primary={
              <Typography variant="body2" sx={{ fontSize: "0.8125rem", fontWeight: pathname === "/admin/settings" ? 700 : 500 }}>
                Settings
              </Typography>
            }
          />
        </ListItemButton>
        <ListItemButton
          component={Link}
          href="/about"
          prefetch={false}
          onClick={onLinkClick}
          sx={{ borderRadius: 2, py: 0.75, px: 2, color: "text.secondary", "&:hover": { color: "text.primary" } }}
        >
          <ListItemIcon sx={{ minWidth: 32, color: "inherit" }}>
            <Info className="h-4 w-4" />
          </ListItemIcon>
          <ListItemText
            primary={
              <Typography variant="body2" sx={{ fontSize: "0.8125rem", fontWeight: 500 }}>
                About
              </Typography>
            }
          />
        </ListItemButton>
        <ListItemButton
          onClick={() => signOut({ callbackUrl: "/login" })}
          sx={{
            borderRadius: 2,
            py: 0.75,
            px: 2,
            color: "error.main",
            "&:hover": {
              bgcolor: "rgba(239, 68, 68, 0.08)",
            },
          }}
        >
          <ListItemIcon sx={{ minWidth: 32, color: "inherit" }}>
            <LogOut className="h-4 w-4" />
          </ListItemIcon>
          <ListItemText
            primary={
              <Typography variant="body2" sx={{ fontSize: "0.8125rem", fontWeight: 600 }}>
                Sign Out
              </Typography>
            }
          />
        </ListItemButton>
      </Box>
    </Box>
  );
}

export function AdminSidebar({ mobileTitle, user }: { mobileTitle?: string; user?: AuthUser }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  return (
    <>
      {/* Mobile Top Bar */}
      <Box
        sx={{
          display: { xs: "flex", md: "none" },
          position: "sticky",
          top: 0,
          zIndex: 1100,
          alignItems: "center",
          height: 56,
          px: 2,
          bgcolor: "background.paper",
          borderBottom: 1,
          borderColor: "divider",
        }}
      >
        <IconButton
          color="inherit"
          aria-label="open drawer"
          edge="start"
          onClick={handleDrawerToggle}
          sx={{ mr: 2 }}
        >
          <MenuIcon className="h-5 w-5" />
        </IconButton>
        <Typography variant="subtitle1" noWrap sx={{ fontWeight: 700, flex: 1 }}>
          {mobileTitle || "Admin Panel"}
        </Typography>
      </Box>

      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{
          keepMounted: true, // Better open performance on mobile.
        }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": { boxSizing: "border-box", width: 260 },
        }}
      >
        <SidebarContent onLinkClick={handleDrawerToggle} user={user} />
      </Drawer>

      {/* Desktop Sidebar (Permanent) */}
      <Box
        component="nav"
        sx={{
          width: 260,
          flexShrink: 0,
          display: { xs: "none", md: "block" },
          height: "100vh",
          position: "sticky",
          top: 0,
          borderRight: 1,
          borderColor: "divider",
        }}
      >
        <SidebarContent user={user} />
      </Box>
    </>
  );
}
