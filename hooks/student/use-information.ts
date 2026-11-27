import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

interface Information {
  _id: string;
  title: string;
  description?: string;
  columns: string[];
  permissionMode: "view-only" | "editable" | "edit-with-proof";
  active: boolean;
  createdAt: string;
}

interface InformationRow {
  _id: string;
  data: Record<string, any>;
  lastEditedBy?: { name: string };
  lastEditedAt?: string;
}

export function useStudentInformation() {
  return useQuery<Information[]>({
    queryKey: ["studentInformation"],
    queryFn: async () => {
      const res = await fetch("/api/student/information");
      if (!res.ok) throw new Error("Failed to fetch information");
      return res.json();
    },
  });
}

export function useStudentInformationDetail(id: string) {
  return useQuery<{ information: Information; rows: InformationRow[] }>({
    queryKey: ["studentInformationDetail", id],
    queryFn: async () => {
      const res = await fetch(`/api/student/information/${id}`);
      if (!res.ok) throw new Error("Failed to fetch information detail");
      return res.json();
    },
    enabled: !!id,
  });
}

export function useUpdateStudentInformationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, rowId, data, proofImages }: { id: string; rowId: string; data: Record<string, any>; proofImages?: string[] }) => {
      const res = await fetch(`/api/student/information/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rowId, data, proofImages }),
      });
      if (!res.ok) throw new Error("Failed to update information");
      return res.json();
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["studentInformationDetail", variables.id] });
    },
  });
}
