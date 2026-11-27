"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useMutation } from "@tanstack/react-query";

export default function StudentRegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [batch, setBatch] = useState("");
  const [degree, setDegree] = useState("MCA");
  const [college, setCollege] = useState("CSI Institute of Technology, Thovalai");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Generate batch options
  const currentYear = new Date().getFullYear();
  const startYear = 2025;
  const batchOptions = [];
  
  // Ensure we cover from 2025 up to at least current year + 1
  const endYear = Math.max(currentYear + 1, 2028); 

  for (let y = startYear; y <= endYear; y++) {
      batchOptions.push(`${y}-${y + 2}`);
  }

  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => {
      router.push("/student/login");
    }, 5000);
    return () => clearTimeout(timer);
  }, [success, router]);

  const registerMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch("/api/auth/student/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const responseData = await res.json();
      if (!res.ok) {
        throw new Error(responseData.message || "Registration failed");
      }
      return responseData;
    },
    onSuccess: (data: any) => {
      setSuccess(data.message || "Registration successful! Please check your email to verify your account.");
      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setBatch("");
    },
    onError: (err: Error) => {
      setError(err.message || "An unexpected error occurred.");
    },
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim()) {
      setError("Full name is required");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (!batch) {
        setError("Please select your batch");
        return;
    }

    registerMutation.mutate({ name: name.trim(), email: email.trim(), password, batch, degree, college });
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="space-y-1 flex flex-col items-center">
         <div className="bg-white border border-[#dfe7f2] shadow-sm p-2.5 rounded-2xl mb-2">
          <img src="/icon.svg" alt="MCA Hub" className="h-9 w-9 object-contain" />
        </div>
        <CardTitle component="h1" className="text-2xl font-bold tracking-tight text-center">
          Student Registration
        </CardTitle>
        <CardDescription className="text-center">
          Join the portal to access course materials
        </CardDescription>
      </CardHeader>
      <CardContent>
        {success ? (
          <div className="text-center space-y-4">
             <div className="text-green-700 bg-green-100 p-3 rounded-md font-medium">
                {success}
             </div>
             <Button asChild variant="outline" className="w-full">
               <Link href="/student/login">Go to Login</Link>
             </Button>
          </div>
        ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="student-reg-name">Full Name</Label>
            <Input
              id="student-reg-name"
              type="text"
              placeholder="Full Name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="student-reg-email">Email Address</Label>
            <Input
              id="student-reg-email"
              type="email"
              placeholder="Email Address"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                  <Label htmlFor="student-reg-batch">Batch</Label>
                  <select 
                      id="student-reg-batch"
                      className="flex h-10 w-full rounded-[12px] border border-[#dfe7f2] bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:border-[#0769ce] focus-visible:ring-1 focus-visible:ring-[#0769ce] disabled:cursor-not-allowed disabled:opacity-50"
                      value={batch}
                      onChange={(e) => setBatch(e.target.value)}
                      required
                  >
                      <option value="" disabled>Select Batch</option>
                      {batchOptions.map(opt => (
                          <option key={opt} value={opt}>{opt}</option>
                      ))}
                  </select>
              </div>
              <div className="space-y-1.5">
                  <Label htmlFor="student-reg-degree">Degree</Label>
                  <select 
                      id="student-reg-degree"
                      className="flex h-10 w-full rounded-[12px] border border-[#dfe7f2] bg-white px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-60"
                      value={degree}
                      onChange={(e) => setDegree(e.target.value)}
                      disabled
                  >
                      <option value="MCA">MCA</option>
                  </select>
              </div>
          </div>

          <div className="space-y-1.5">
              <Label htmlFor="student-reg-college">College</Label>
              <select 
                  id="student-reg-college"
                  className="flex h-10 w-full rounded-[12px] border border-[#dfe7f2] bg-white px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-60"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  disabled
              >
                  <option value="CSI Institute of Technology, Thovalai">CSI Institute of Technology, Thovalai</option>
              </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="student-reg-password">Password</Label>
            <Input
              id="student-reg-password"
              type="password"
              placeholder="Password (min. 6 characters)"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="student-reg-confirm">Confirm Password</Label>
            <Input
              id="student-reg-confirm"
              type="password"
              placeholder="Confirm Password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
           {error && <p className="text-sm text-red-500 text-center">{error}</p>}
          <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
            {registerMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Register
          </Button>
        </form>
        )}
      </CardContent>
      {!success && (
      <CardFooter className="flex justify-center">
        <p className="text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/student/login" className="text-primary hover:underline font-medium">
            Login here
          </Link>
        </p>
      </CardFooter>
      )}
    </Card>
  );
}
