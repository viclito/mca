"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname } from "next/navigation";

export default function CompleteProfileModal() {
  const { data: session, update } = useSession();
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const [name, setName] = useState("");
  const [batch, setBatch] = useState("");
  const [degree, setDegree] = useState("MCA");
  const [college, setCollege] = useState("CSI Institute of Technology, Thovalai");
  const [error, setError] = useState("");

   // Generate batch options
   const currentYear = new Date().getFullYear();
   const startYear = 2025;
   const batchOptions = [];
   const endYear = Math.max(currentYear + 1, 2028); 

   for (let y = startYear; y <= endYear; y++) {
       batchOptions.push(`${y}-${y + 2}`);
   }

  const { data: userProfile } = useQuery({
    queryKey: ["userProfile"],
    queryFn: async () => {
      const res = await fetch("/api/user/me");
      if (!res.ok) throw new Error("Failed to fetch profile");
      return res.json();
    },
    enabled: !!session?.user,
  });

  const needsName = userProfile && (!userProfile.name || userProfile.name === "Student");
  const isStudent = userProfile?.role === "student";
  const needsStudentFields = isStudent && (!userProfile.batch || !userProfile.degree || !userProfile.college);

  useEffect(() => {
    if (!userProfile) return;
    if (userProfile.name && userProfile.name !== "Student") {
      setName(userProfile.name);
    }
    if (userProfile.batch) setBatch(userProfile.batch);
    if (needsName || needsStudentFields) {
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  }, [userProfile, needsName, needsStudentFields, pathname]);

  const updateProfileMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update profile");
      return res.json();
    },
    onSuccess: async (_data, variables) => {
      setIsOpen(false);
      setError("");
      await queryClient.invalidateQueries({ queryKey: ["userProfile"] });
      await update(variables.name ? { name: variables.name } : undefined);
    },
    onError: () => {
        setError("Failed to update profile. Please try again.");
    }
  });

  const handleSubmit = () => {
      setError("");
      if (needsName && !name.trim()) {
        setError("Please enter your full name.");
        return;
      }
      if (isStudent && !batch) {
          setError("Please select your batch.");
          return;
      }
      const payload: Record<string, string> = {};
      if (needsName) payload.name = name.trim();
      if (isStudent) {
        payload.batch = batch;
        payload.degree = degree;
        payload.college = college;
      }
      updateProfileMutation.mutate(payload);
  };

  // Don't block auth or admin pages
  if (
    pathname.startsWith("/student/login") ||
    pathname.startsWith("/student/register") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/forgot-password") ||
    pathname.startsWith("/reset-password") ||
    pathname.startsWith("/admin")
  ) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent hideCloseButton className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Complete Your Profile</DialogTitle>
          <DialogDescription>
            We need a few more details to provide you with the best experience.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
            {needsName && (
              <div className="space-y-2">
                <Label htmlFor="complete-profile-name">Full Name</Label>
                <Input
                  id="complete-profile-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                />
              </div>
            )}
            {isStudent && (
              <>
                <div className="space-y-2">
                    <Label htmlFor="complete-profile-batch">Batch</Label>
                    <select 
                        id="complete-profile-batch"
                        className="flex h-10 w-full rounded-[12px] border border-[#dfe7f2] bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:border-[#0769ce]"
                        value={batch}
                        onChange={(e) => setBatch(e.target.value)}
                    >
                        <option value="" disabled>Select Batch</option>
                        {batchOptions.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                        ))}
                    </select>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="complete-profile-degree">Degree</Label>
                    <select 
                        id="complete-profile-degree"
                        className="flex h-10 w-full rounded-[12px] border border-[#dfe7f2] bg-white px-3 py-2 text-sm disabled:opacity-60"
                        value={degree}
                        onChange={(e) => setDegree(e.target.value)}
                        disabled
                    >
                        <option value="MCA">MCA</option>
                    </select>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="complete-profile-college">College</Label>
                    <select 
                        id="complete-profile-college"
                        className="flex h-10 w-full rounded-[12px] border border-[#dfe7f2] bg-white px-3 py-2 text-sm disabled:opacity-60"
                        value={college}
                        onChange={(e) => setCollege(e.target.value)}
                        disabled
                    >
                        <option value="CSI Institute of Technology, Thovalai">CSI Institute of Technology, Thovalai</option>
                    </select>
                </div>
              </>
            )}
            {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
        <Button onClick={handleSubmit} disabled={updateProfileMutation.isPending} className="w-full">
            {updateProfileMutation.isPending ? "Saving..." : "Save Details"}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
