import { GraduationCap, BookOpen, Users, FileVideo, Layers, LibraryBig, ArrowRight } from "lucide-react";
import { PendingAdmins } from "@/components/PendingAdmins";
import Link from "next/link";
import { auth } from "@/auth";
import connectDB from "@/lib/db";
import Degree from "@/lib/models/Degree";
import Subject from "@/lib/models/Subject";
import Content from "@/lib/models/Content";
import Unit from "@/lib/models/Unit";
import Semester from "@/lib/models/Semester";
import User from "@/lib/models/User";
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Typography,
  Grid,
  Stack,
  Avatar
} from "@mui/material";
import { AdminQuickActions } from "@/components/AdminQuickActions";

async function getStats() {
    try {
        await connectDB();
        
        const [degrees, subjects, content, admins] = await Promise.all([
            Degree.countDocuments(),
            Subject.countDocuments(),
            Content.countDocuments(),
            User.countDocuments({ role: { $in: ['admin', 'super_admin'] }, isApproved: true })
        ]);

        return {
            degrees,
            subjects,
            content,
            admins
        };
    } catch (error) {
        console.error("Error fetching stats:", error);
        return {
            degrees: 0,
            subjects: 0,
            content: 0,
            admins: 0
        };
    }
}

async function getRecentActivity() {
    try {
        await connectDB();
        
        const [degrees, semesters, subjects, units, contents] = await Promise.all([
            Degree.find().sort({ createdAt: -1 }).limit(2).lean(),
            Semester.find().sort({ createdAt: -1 }).limit(2).lean(),
            Subject.find().sort({ createdAt: -1 }).limit(2).lean(),
            Unit.find().sort({ createdAt: -1 }).limit(2).lean(),
            Content.find().sort({ createdAt: -1 }).limit(2).lean(),
        ]);

        const activities = [
            ...degrees.map((item: any) => ({ type: 'Degree', name: item.name, createdAt: item.createdAt, href: '/admin/degrees' })),
            ...semesters.map((item: any) => ({ type: 'Semester', name: item.name, createdAt: item.createdAt, href: '/admin/semesters' })),
            ...subjects.map((item: any) => ({ type: 'Subject', name: item.name, createdAt: item.createdAt, href: '/admin/subjects' })),
            ...units.map((item: any) => ({ type: 'Unit', name: item.name, createdAt: item.createdAt, href: '/admin/units' })),
            ...contents.map((item: any) => ({ type: 'Content', name: item.title, createdAt: item.createdAt, href: '/admin/content' })),
        ];

        return activities
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 10);
    } catch (error) {
        console.error("Error fetching recent activity:", error);
        return [];
    }
}

function getRelativeTime(date: Date): string {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - new Date(date).getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    return `${Math.floor(diffInSeconds / 604800)} weeks ago`;
}

export default async function AdminDashboardPage() {
  const [stats, recentActivity, session] = await Promise.all([
    getStats(),
    getRecentActivity(),
    auth(),
  ]);
  const isSuperAdmin = session?.user?.role === "super_admin";

  const statItems = [
    { title: "Total Degrees", value: stats.degrees, icon: GraduationCap, color: "primary.main", bg: "rgba(26, 178, 147, 0.1)" },
    { title: "Active Subjects", value: stats.subjects, icon: BookOpen, color: "secondary.main", bg: "rgba(14, 165, 233, 0.1)" },
    { title: "Content Items", value: stats.content, icon: FileVideo, color: "success.main", bg: "rgba(16, 185, 129, 0.1)" },
    { title: "Admins", value: stats.admins, icon: Users, color: "warning.main", bg: "rgba(245, 158, 11, 0.1)" },
  ];

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 3, md: 4 } }}>
      {/* Title & Description */}
      <Box sx={{ display: { xs: "none", md: "block" } }}>
        <Typography variant="h4" sx={{ fontWeight: 800, color: "text.primary", mb: 0.5 }}>
          Dashboard
        </Typography>
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          Overview of your educational content and platform stats.
        </Typography>
      </Box>

      {/* Pending Admin Approvals */}
      {isSuperAdmin && <PendingAdmins />}

      {/* Statistics Cards */}
      <Grid container spacing={3}>
        {statItems.map((item, index) => (
          <Grid size={{ xs: 12, sm: 6, lg: 3 }} key={index}>
            <Card sx={{ transition: "transform 0.2s, box-shadow 0.2s", "&:hover": { transform: "translateY(-4px)", boxShadow: "0 10px 25px -5px rgba(0,0,0,0.08)" } }}>
              <CardContent sx={{ p: 3, "&:last-child": { pb: 3 } }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Stack spacing={0.5}>
                    <Typography variant="subtitle2" sx={{ color: "text.secondary", fontWeight: 600 }}>
                      {item.title}
                    </Typography>
                    <Typography variant="h3" sx={{ fontWeight: 800, color: "text.primary" }}>
                      {item.value}
                    </Typography>
                  </Stack>
                  <Avatar sx={{ bgcolor: item.bg, color: item.color, width: 48, height: 48 }}>
                    <item.icon className="h-6 w-6" />
                  </Avatar>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Grid: Recent Activity & Quick Actions */}
      <Grid container spacing={3}>
        {/* Recent Activity */}
        <Grid size={{ xs: 12, lg: 7 }}>
          <Card>
            <CardHeader 
              title={<Typography variant="h6" sx={{ fontWeight: 700 }}>Recent Activity</Typography>}
              sx={{ borderBottom: 1, borderColor: "divider", py: 2.5, px: 3 }}
            />
            <CardContent sx={{ p: 3 }}>
              {recentActivity.length === 0 ? (
                <Typography variant="body2" sx={{ color: "text.secondary", py: 4, textAlign: "center" }}>
                  No recent activity.
                </Typography>
              ) : (
                <Stack spacing={1.5}>
                  {recentActivity.map((activity, index) => {
                    const IconComponent = 
                      activity.type === 'Degree' ? GraduationCap :
                      activity.type === 'Semester' ? LibraryBig :
                      activity.type === 'Subject' ? BookOpen :
                      activity.type === 'Unit' ? Layers :
                      FileVideo;
                    
                    return (
                      <Link 
                        key={index} 
                        href={activity.href}
                        style={{ textDecoration: "none", color: "inherit" }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 2,
                            p: 2,
                            borderRadius: 2,
                            border: "1px solid",
                            borderColor: "transparent",
                            transition: "all 0.2s ease-in-out",
                            "&:hover": {
                              bgcolor: "action.hover",
                              borderColor: "divider",
                              "& .arrow-icon": { opacity: 1, transform: "translateX(0)" }
                            }
                          }}
                        >
                          <Avatar sx={{ bgcolor: "rgba(26, 178, 147, 0.12)", color: "primary.main", width: 40, height: 40 }}>
                            <IconComponent className="h-5 w-5" />
                          </Avatar>
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography variant="subtitle2" noWrap sx={{ fontWeight: 700, color: "text.primary" }}>
                              {activity.type}: {activity.name}
                            </Typography>
                            <Typography variant="caption" sx={{ color: "text.secondary" }}>
                              {getRelativeTime(activity.createdAt)}
                            </Typography>
                          </Box>
                          <Box
                            component="span"
                            className="arrow-icon"
                            sx={{
                              display: "inline-flex",
                              color: "primary.main",
                              opacity: { xs: 0.7, md: 0 },
                              transform: { xs: "none", md: "translateX(-4px)" },
                              transition: "all 0.2s",
                            }}
                          >
                            <ArrowRight className="h-4 w-4" />
                          </Box>
                        </Box>
                      </Link>
                    );
                  })}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Quick Actions */}
        <Grid size={{ xs: 12, lg: 5 }}>
          <Card sx={{ height: "100%" }}>
            <CardHeader 
              title={<Typography variant="h6" sx={{ fontWeight: 700 }}>Quick Actions</Typography>}
              sx={{ borderBottom: 1, borderColor: "divider", py: 2.5, px: 3 }}
            />
            <CardContent sx={{ p: 3 }}>
              <AdminQuickActions />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
