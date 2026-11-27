"use client";

import { useState, useEffect, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2, CheckCircle2 } from "lucide-react";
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

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (searchParams.get("verified") === "true") {
      setSuccess("Email verified successfully! You can now log in.");
    }
  }, [searchParams]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setSuccess("");

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        if (result.code === "email_not_verified") {
          setError("Please verify your email before logging in.");
        } else if (result.code === "account_not_approved") {
          setError("Your account is pending administrator approval.");
        } else if (result.error === "AccessDenied") {
          setError("Access denied. Please check your credentials.");
        } else if (result.error === "CredentialsSignin") {
          setError("Invalid email or password.");
        } else {
          setError(result.error || "Authentication failed.");
        }
      } else {
        const rawCallback = searchParams.get("callbackUrl");
        const safeCallback =
          rawCallback && rawCallback.startsWith("/") && !rawCallback.startsWith("//")
            ? rawCallback
            : "/";
        router.push(safeCallback);
        router.refresh();
      }
    } catch {
      setError("An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="space-y-1 flex flex-col items-center">
        <div className="bg-white border border-[#dfe7f2] shadow-sm p-2.5 rounded-2xl mb-2">
          <img src="/icon.svg" alt="MCA Hub" className="h-9 w-9 object-contain" />
        </div>
        <CardTitle component="h1" className="text-2xl font-bold tracking-tight text-center">
          Student Portal
        </CardTitle>
        <CardDescription className="text-center">
          Login to access your learning resources
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="student-email">Email Address</Label>
            <Input
              id="student-email"
              type="email"
              placeholder="Email Address"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="student-password">Password</Label>
            <Input
              id="student-password"
              type="password"
              placeholder="Password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {success && (
            <div className="bg-green-500/10 border border-green-500/20 text-green-600 p-3 rounded-md flex items-center gap-2 text-sm justify-center mb-4">
              <CheckCircle2 className="h-4 w-4" />
              {success}
            </div>
          )}
          {error && <p className="text-sm text-red-500 text-center">{error}</p>}
          <div className="flex justify-end">
            <Link href="/forgot-password?from=student" className="text-sm text-primary hover:underline">
              Forgot Password?
            </Link>
          </div>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Sign In
          </Button>
        </form>
      </CardContent>
      <CardFooter className="flex justify-center">
        <p className="text-sm text-muted-foreground">
          New Student?{" "}
          <Link href="/student/register" className="text-primary hover:underline font-medium">
            Create an account
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}

export default function StudentLoginPage() {
  return (
    <Suspense fallback={
      <Card className="w-full max-w-md p-8">
         <div className="flex justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
         </div>
      </Card>
    }>
      <LoginContent />
    </Suspense>
  );
}
