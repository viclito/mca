"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
  SheetClose,
} from "@/components/ui/sheet";
import { Plus, Loader2, Tag, Calendar } from "lucide-react";
import { format } from "date-fns";
import { useDegrees, useCreateDegree, useUpdateDegree, useDeleteDegree, Degree } from "@/hooks/admin/use-degrees";
import { AdminItemCard } from "@/components/AdminItemCard";

export default function DegreesPage() {
  const [newDegreeName, setNewDegreeName] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingDegree, setEditingDegree] = useState<Degree | null>(null);
  const [editName, setEditName] = useState("");

  const { data: degrees = [], isLoading } = useDegrees();
  const createMutation = useCreateDegree();
  const updateMutation = useUpdateDegree();
  const deleteMutation = useDeleteDegree();

  function handleCreate() {
    if (!newDegreeName.trim()) return;
    createMutation.mutate(newDegreeName.trim(), {
      onSuccess: () => {
        setNewDegreeName("");
        setIsCreateOpen(false);
      },
      onError: (error) => {
        alert((error as Error).message || "Failed to create degree");
      }
    });
  }

  function handleUpdate() {
    if (!editingDegree || !editName.trim()) return;
    updateMutation.mutate({ id: editingDegree._id, name: editName.trim() }, {
      onSuccess: () => {
        setEditingDegree(null);
      },
      onError: (error) => {
        alert((error as Error).message);
      }
    });
  }

  function handleDelete(id: string) {
    if (
      !confirm(
        "Are you sure you want to delete this degree? Existing semesters linked to it will become orphaned."
      )
    )
      return;
    deleteMutation.mutate(id, {
      onError: (error) => alert((error as Error).message || "Failed to delete degree")
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="hidden md:block">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
            Degrees
          </h2>
          <p className="text-sm md:text-base text-muted-foreground">
            Manage the educational degrees available.
          </p>
        </div>
        <Sheet open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <SheetTrigger asChild>
            <Button className="w-full sm:w-auto">
              <Plus className="mr-2 h-4 w-4" /> Add Degree
            </Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Add New Degree</SheetTitle>
              <SheetDescription>
                Create a new degree program (e.g., MCA, BCA).
              </SheetDescription>
            </SheetHeader>
            <div className="py-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="create-degree-name">Degree Name</Label>
                <Input
                  id="create-degree-name"
                  placeholder="Degree Name (e.g. Master of Computer Applications)"
                  value={newDegreeName}
                  onChange={(e) => setNewDegreeName(e.target.value)}
                />
              </div>
            </div>
            <SheetFooter>
              <SheetClose asChild>
                <Button variant="outline">Cancel</Button>
              </SheetClose>
              <Button onClick={handleCreate} disabled={createMutation.isPending || !newDegreeName.trim()}>
                {createMutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                Create Degree
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>

        {/* Edit Degree Sheet */}
        <Sheet
          open={!!editingDegree}
          onOpenChange={(open) => !open && setEditingDegree(null)}
        >
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Edit Degree</SheetTitle>
              <SheetDescription>
                Update the degree program details.
              </SheetDescription>
            </SheetHeader>
            <div className="py-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Degree Name</label>
                <Input
                  placeholder="Degree Name"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                />
              </div>
            </div>
            <SheetFooter>
              <Button variant="outline" onClick={() => setEditingDegree(null)}>
                Cancel
              </Button>
              <Button onClick={handleUpdate} disabled={updateMutation.isPending || !editName.trim()}>
                {updateMutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                Update Degree
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          <p>Loading...</p>
        ) : degrees.length === 0 ? (
          <p className="text-muted-foreground col-span-full text-center py-10">
            No degrees found.
          </p>
        ) : (
          degrees.map((degree, i) => (
            <AdminItemCard
              key={degree._id}
              index={i}
              title={degree.name}
              badge="Degree"
              onEdit={() => { setEditingDegree(degree); setEditName(degree.name); }}
              onDelete={() => handleDelete(degree._id)}
              metaRows={[
                { icon: Tag, label: "Slug", value: degree.slug },
                { icon: Calendar, label: "Added", value: format(new Date(degree.createdAt), "PPP") },
              ]}
            />
          ))
        )}
      </div>
    </div>
  );
}
