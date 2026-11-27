import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

interface FormField {
  id: string;
  type: string;
  label: string;
  placeholder?: string;
  options?: string[];
  required: boolean;
}

export interface Form {
  _id: string;
  title: string;
  description?: string;
  fields: FormField[];
  status: "draft" | "active" | "closed";
  assignedStudents?: string[];
  createdAt: string;
}

export function useAdminForms() {
  return useQuery<Form[]>({
    queryKey: ["admin-forms"],
    queryFn: async () => {
      const res = await fetch("/api/admin/forms");
      if (!res.ok) throw new Error("Failed to fetch forms");
      return res.json();
    },
  });
}

export function useSaveForm() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, title, description, fields, status, assignedStudents }: { id?: string; title: string; description?: string; fields: FormField[]; status: "draft" | "active" | "closed"; assignedStudents?: string[] }) => {
            const method = id ? "PUT" : "POST";
            const body: any = { title, description, fields, status, assignedStudents };
            if (id) body.id = id;

            const res = await fetch("/api/admin/forms", {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });

            if (!res.ok) throw new Error("Failed to save form");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-forms"] });
        }
    });
}

export function useDeleteForm() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/admin/forms?id=${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete form");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-forms"] });
    },
  });
}

export function useFormSubmissions(formId: string) {
    return useQuery<any>({
        queryKey: ["form-results", formId],
        queryFn: async () => {
            const res = await fetch(`/api/admin/forms/${formId}/submissions`);
            if (!res.ok) throw new Error("Failed to fetch submissions");
            return res.json();
        },
        enabled: !!formId
    });
}
