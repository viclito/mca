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

interface ChangeRequestItem {
  _id: string;
  informationId?: { _id: string; title: string } | null;
  requestedBy?: { name: string; email: string } | null;
  proposedChanges: Record<string, any>;
  proofImages: string[];
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export function useAdminInformation() {
  return useQuery<Information[]>({
    queryKey: ["adminInformation"],
    queryFn: async () => {
      const res = await fetch("/api/admin/information");
      if (!res.ok) throw new Error("Failed to fetch information");
      return res.json();
    },
  });
}

export function useChangeRequests() {
  return useQuery<ChangeRequestItem[]>({
    queryKey: ["changeRequests"],
    queryFn: async () => {
      const res = await fetch("/api/admin/change-requests");
      if (!res.ok) throw new Error("Failed to fetch change requests");
      return res.json();
    },
  });
}

export function useCreateInformation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch("/api/admin/information", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create information");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminInformation"] });
    },
  });
}

export function useDeleteInformation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/admin/information?id=${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete information");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminInformation"] });
    },
  });
}

export function useChangeRequestMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, action, reviewNotes }: { id: string; action: "approve" | "reject"; reviewNotes?: string }) => {
      const res = await fetch("/api/admin/change-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action, reviewNotes }),
      });
      if (!res.ok) throw new Error(`Failed to ${action} request`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["changeRequests"] });
      queryClient.invalidateQueries({ queryKey: ["adminInformation"] });
    },
  });
}
