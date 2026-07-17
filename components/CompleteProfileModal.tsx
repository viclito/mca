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
import { useMutation, useQuery } from "@tanstack/react-query";
import { usePathname } from "next/navigation";

export default function CompleteProfileModal() {
  const { data: session, update } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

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

  useEffect(() => {
    if (userProfile && (!userProfile.batch || !userProfile.degree || !userProfile.college)) {
      setIsOpen(true);
    }
  }, [userProfile, pathname]);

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
    onSuccess: async () => {
      setIsOpen(false);
      await update(); // Update session
    },
    onError: () => {
        setError("Failed to update profile. Please try again.");
    }
  });

  const handleSubmit = () => {
      if(!batch) {
          setError("Please select your batch.");
          return;
      }
      updateProfileMutation.mutate({ batch, degree, college });
  };

  // If on login/register pages, don't show? Maybe.
  if (pathname.startsWith("/student/login") || pathname.startsWith("/student/register")) return null;

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Complete Your Profile</DialogTitle>
          <DialogDescription>
            We need a few more details to provide you with the best experience.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
            <div className="space-y-2">
                <label className="text-sm font-medium">Batch</label>
                <select 
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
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
                <label className="text-sm font-medium">Degree</label>
                <select 
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={degree}
                    onChange={(e) => setDegree(e.target.value)}
                    disabled // Fixed for now
                >
                    <option value="MCA">MCA</option>
                </select>
            </div>
            <div className="space-y-2">
                <label className="text-sm font-medium">College</label>
                <select 
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    disabled // Fixed for now
                >
                    <option value="CSI Institute of Technology, Thovalai">CSI Institute of Technology, Thovalai</option>
                </select>
            </div>
            {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
        <Button onClick={handleSubmit} disabled={updateProfileMutation.isPending} className="w-full">
            {updateProfileMutation.isPending ? "Saving..." : "Save Details"}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
