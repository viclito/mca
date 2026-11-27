"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
  SheetClose
} from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Loader2, Tag, GraduationCap } from "lucide-react";
import { useDegrees, Degree } from "@/hooks/admin/use-degrees";
import { useSemesters, useCreateSemester, useUpdateSemester, useDeleteSemester, Semester } from "@/hooks/admin/use-semesters";
import { AdminItemCard } from "@/components/AdminItemCard";

export default function SemestersPage() {
  const [newSemesterName, setNewSemesterName] = useState("");
  const [selectedDegree, setSelectedDegree] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingSemester, setEditingSemester] = useState<Semester | null>(null);
  const [editName, setEditName] = useState("");
  const [editDegreeId, setEditDegreeId] = useState("");

  const { data: degrees = [] } = useDegrees();
  const { data: semesters = [], isLoading: isLoadingSemesters } = useSemesters();
  const createMutation = useCreateSemester();
  const updateMutation = useUpdateSemester();
  const deleteMutation = useDeleteSemester();

  function handleCreate() {
    if (!newSemesterName.trim() || !selectedDegree) return;
    createMutation.mutate({ name: newSemesterName.trim(), degreeId: selectedDegree }, {
      onSuccess: () => {
        setNewSemesterName("");
        setIsCreateOpen(false);
      },
      onError: (error) => {
        alert((error as Error).message || "Failed to create semester");
      }
    });
  }

  function handleUpdate() {
    if (!editingSemester || !editName.trim() || !editDegreeId) return;
    updateMutation.mutate({
      id: editingSemester._id,
      name: editName.trim(),
      degreeId: editDegreeId,
    }, {
      onSuccess: () => {
        setEditingSemester(null);
      },
      onError: (error) => {
        alert((error as Error).message);
      }
    });
  }

  function handleDelete(id: string) {
    if (
      !confirm(
        "Are you sure you want to delete this semester? Existing subjects linked to it will become orphaned."
      )
    )
      return;
    deleteMutation.mutate(id, {
      onError: (error) => alert((error as Error).message || "Failed to delete semester")
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="hidden md:block">
           <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Semesters</h2>
           <p className="text-sm md:text-base text-muted-foreground">Manage semesters within degrees.</p>
        </div>
        <Sheet open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <SheetTrigger asChild>
            <Button className="w-full sm:w-auto">
              <Plus className="mr-2 h-4 w-4" /> Add Semester
            </Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Add New Semester</SheetTitle>
              <SheetDescription>
                Associate a semester with a degree.
              </SheetDescription>
            </SheetHeader>
            <div className="py-6 space-y-4">
               <div className="space-y-2">
                  <label className="text-sm font-medium">Degree</label>
                  <Select onValueChange={setSelectedDegree} value={selectedDegree}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Degree" />
                    </SelectTrigger>
                    <SelectContent>
                      {degrees.map((d) => (
                        <SelectItem key={d._id} value={d._id}>{d.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
               </div>
               <div className="space-y-2">
                  <label className="text-sm font-medium">Semester Name</label>
                  <Input 
                    placeholder="e.g. Semester 1" 
                    value={newSemesterName}
                    onChange={(e) => setNewSemesterName(e.target.value)}
                  />
               </div>
            </div>
            <SheetFooter>
                <SheetClose asChild>
                    <Button variant="outline">Cancel</Button>
                </SheetClose>
                <Button onClick={handleCreate} disabled={createMutation.isPending || !selectedDegree || !newSemesterName.trim()}>
                    {createMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Create Semester
                </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>

        {/* Edit Semester Sheet */}
        <Sheet open={!!editingSemester} onOpenChange={(open) => !open && setEditingSemester(null)}>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Edit Semester</SheetTitle>
              <SheetDescription>
                Update the semester details.
              </SheetDescription>
            </SheetHeader>
            <div className="py-6 space-y-4">
               <div className="space-y-2">
                  <label className="text-sm font-medium">Degree</label>
                  <Select onValueChange={setEditDegreeId} value={editDegreeId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Degree" />
                    </SelectTrigger>
                    <SelectContent>
                      {degrees.map((d) => (
                        <SelectItem key={d._id} value={d._id}>{d.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
               </div>
               <div className="space-y-2">
                  <label className="text-sm font-medium">Semester Name</label>
                  <Input 
                    placeholder="e.g. Semester 1" 
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                  />
               </div>
            </div>
            <SheetFooter>
                <Button variant="outline" onClick={() => setEditingSemester(null)}>Cancel</Button>
                <Button onClick={handleUpdate} disabled={updateMutation.isPending || !editDegreeId || !editName.trim()}>
                    {updateMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Update Semester
                </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {isLoadingSemesters ? (
            <p>Loading...</p>
        ) : semesters.length === 0 ? (
            <p className="text-muted-foreground col-span-full text-center py-10">No semesters found.</p>
        ) : (
            semesters.map((sem, i) => (
                <AdminItemCard
                  key={sem._id}
                  index={i}
                  title={sem.name}
                  badge={typeof sem.degreeId === 'object' ? sem.degreeId?.name : ''}
                  onEdit={() => {
                    setEditingSemester(sem);
                    setEditName(sem.name);
                    setEditDegreeId(typeof sem.degreeId === 'string' ? sem.degreeId : sem.degreeId?._id || "");
                  }}
                  onDelete={() => handleDelete(sem._id)}
                  metaRows={[
                    { icon: GraduationCap, label: typeof sem.degreeId === 'object' ? sem.degreeId?.name : '', value: sem.name },
                    { icon: Tag, label: "Slug", value: sem.slug },
                  ]}
                />
            ))
        )}
      </div>
    </div>
  );
}
