import { useMutation } from "@tanstack/react-query";

interface UserRegistrationData {
  name: string;
  email: string;
  password: string;
}

interface StudentRegistrationData {
  name: string;
  email: string;
  password: string;
  batch: string;
  degree?: string;
  college?: string;
}

export function useRegisterUser() {
  return useMutation({
    mutationFn: async (data: UserRegistrationData) => {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.message || "Failed to register");
      }
      return res.json();
    },
  });
}

export function useRegisterStudent() {
  return useMutation({
    mutationFn: async (data: StudentRegistrationData) => {
      const res = await fetch("/api/auth/student/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.message || "Failed to register student");
      }
      return res.json();
    },
  });
}
