import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User as UserIcon, Bell, Shield } from "lucide-react";
import { auth } from "@/auth";
import AdminSettingsContent from "@/components/AdminSettingsContent";
import dbConnect from "@/lib/db";
import User from "@/lib/models/User";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function SettingsPage() {
  const session = await auth();
  
  await dbConnect();
  const dbUser = await User.findById(session?.user?.id).lean();

  return (
    <div className="space-y-6">
      <div className="hidden md:block">
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Settings</h2>
        <p className="text-sm md:text-base text-muted-foreground">
          Manage your account settings and preferences.
        </p>
      </div>

      <AdminSettingsContent 
        initialIsStudent={dbUser?.isStudent || false} 
        userEmail={session?.user?.email || ""} 
      />

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-lg font-semibold">Account Information</CardTitle>
            <UserIcon className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Email</p>
              <p className="text-base">{session?.user?.email || "Not available"}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Role</p>
              <p className="text-base capitalize">{session?.user?.role?.replace(/_/g, " ") || "Not available"}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-lg font-semibold">Notifications</CardTitle>
            <Bell className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Manage site-wide student announcements and exam notices.
            </p>
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/notifications">Manage Notices</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-lg font-semibold">Security &amp; Access</CardTitle>
            <Shield className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Review user accounts, approvals, or reset your account password.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline" size="sm">
                <Link href="/admin/users">Manage Users</Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/forgot-password">Reset Password</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
