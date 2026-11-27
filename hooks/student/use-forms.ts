import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

interface FormResponse {
  formId: string;
  responses: Record<string, any>;
}

export function useStudentForms() {
  return useQuery<any[]>({
    queryKey: ["student-forms"],
    queryFn: async () => {
      const res = await fetch("/api/student/forms");
      if (!res.ok) throw new Error("Failed to fetch forms");
      return res.json();
    },
  });
}

export function useStudentForm(id: string) {
  return useQuery<any>({
    queryKey: ["fill-form", id],
    queryFn: async () => {
      const res = await fetch(`/api/student/forms/${id}`);
      if (!res.ok) throw new Error("Failed to fetch form");
      return res.json();
    },
    enabled: !!id,
  });
}

export function useSubmitForm() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ formId, responses }: FormResponse) => {
      const res = await fetch("/api/forms/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ formId, responses }),
      });
      if (!res.ok) {
        const msg = await res.text().catch(() => "");
        throw new Error(msg || "Failed to submit form");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-forms"] });
    },
  });
}
