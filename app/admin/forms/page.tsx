"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, FileText, BarChart3, Pencil, Trash, AlertCircle } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";

interface Form {
  _id: string;
  title: string;
  description: string;
  status: "draft" | "active" | "closed";
  createdAt: string;
  fields: any[];
}

export default function AdminFormsPage() {
  const queryClient = useQueryClient();

  const { data: forms = [], isLoading, isError, error } = useQuery<Form[]>({
    queryKey: ["admin-forms"],
    queryFn: async () => {
      const res = await fetch("/api/admin/forms");
      if (!res.ok) throw new Error("Failed to fetch forms");
      return res.json();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/admin/forms?id=${id}`, { method: "DELETE" });
      if (!res.ok) {
        const msg = await res.text().catch(() => "");
        throw new Error(msg || "Failed to delete form");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-forms"] });
    },
    onError: (err: Error) => {
      alert(err.message || "Failed to delete form");
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="hidden md:block">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Forms</h2>
          <p className="text-sm md:text-base text-muted-foreground">Create and manage data collection forms.</p>
        </div>
        <Button asChild className="w-full sm:w-auto">
          <Link href="/admin/forms/builder">
            <Plus className="mr-2 h-4 w-4" /> Create Form
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          <p>Loading forms...</p>
        ) : isError ? (
          <div className="col-span-full flex flex-col items-center justify-center p-12 border rounded-lg text-red-600 bg-red-50/40">
            <AlertCircle className="h-8 w-8 mb-2" />
            <p className="font-semibold">{(error as Error)?.message || "Failed to load forms"}</p>
          </div>
        ) : forms.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center p-12 border-2 border-dashed border-border rounded-2xl text-muted-foreground bg-muted/30">
            <FileText className="h-12 w-12 mb-4 opacity-20" />
            <p>No forms created yet.</p>
            <Button asChild variant="outline" className="mt-4">
              <Link href="/admin/forms/builder">Create your first form</Link>
            </Button>
          </div>
        ) : (
          forms.map((form) => (
            <Card key={form._id} className="flex flex-col">
              <CardHeader>
                <div className="flex justify-between items-start gap-2">
                    <CardTitle className="line-clamp-1">{form.title}</CardTitle>
                    <Badge variant={form.status === "active" ? "default" : "secondary"}>
                      {form.status}
                    </Badge>
                </div>
                <CardDescription className="line-clamp-2">
                  {form.description || "No description provided."}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                 <p className="text-xs text-muted-foreground">
                    {form.fields.length} fields defined
                 </p>
                 <p className="text-xs text-muted-foreground mt-1">
                    Created: {new Date(form.createdAt).toLocaleDateString()}
                 </p>
              </CardContent>
              <CardFooter className="flex justify-between gap-2 border-t pt-4">
                 <div className="flex gap-2">
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/admin/forms/builder?id=${form._id}`}>
                        <Pencil className="h-3 w-3 mr-1" /> Edit
                      </Link>
                    </Button>
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/admin/forms/${form._id}`}>
                        <BarChart3 className="h-3 w-3 mr-1" /> Results
                      </Link>
                    </Button>
                 </div>
                 <Button 
                    variant="ghost" 
                    size="icon" 
                    aria-label={`Delete ${form.title}`}
                    disabled={deleteMutation.isPending}
                    className="text-red-500 hover:text-red-600 hover:bg-red-50"
                    onClick={() => {
                        if(confirm("Delete this form?")) deleteMutation.mutate(form._id);
                    }}
                 >
                    <Trash className="h-4 w-4" />
                 </Button>
              </CardFooter>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
