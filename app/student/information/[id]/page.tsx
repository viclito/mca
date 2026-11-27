"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Download, 
  Edit2, 
  X, 
  Check, 
  Loader2, 
  Image as ImageIcon, 
  ArrowLeft,
  FileSpreadsheet,
  Trash2,
  Users,
  Clock as ClockIcon,
  ShieldCheck,
  AlertCircle
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { generateCSV, downloadCSV } from "@/lib/csvGenerator";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

interface Information {
  _id: string;
  title: string;
  description?: string;
  columns: string[];
  permissionMode: "view-only" | "editable" | "edit-with-proof";
  active: boolean;
}

interface InformationRow {
  _id: string;
  data: Record<string, any>;
  lastEditedBy?: { name: string };
  lastEditedAt?: string;
}

export default function StudentInformationDetailPage() {
  const { id } = useParams();
  const queryClient = useQueryClient();
  
  const [editingRowId, setEditingRowId] = useState<string | null>(null);
  const [editedData, setEditedData] = useState<Record<string, any>>({});
  const [proofDialogOpen, setProofDialogOpen] = useState(false);
  const [proofImages, setProofImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const { data, isLoading, isError, error } = useQuery<{ information: Information; rows: InformationRow[] }>({
    queryKey: ["studentInformationDetail", id],
    queryFn: async () => {
      const res = await fetch(`/api/student/information/${id}`);
      if (!res.ok) throw new Error("Failed to fetch information");
      return res.json();
    },
  });

  const sortedRows = useMemo(() => {
    const rows = data?.rows;
    const information = data?.information;
    if (!rows || rows.length === 0 || !information?.columns?.[0]) return rows || [];
    
    const firstCol = information.columns[0];
    return [...rows].sort((a, b) => {
      const valA = a.data[firstCol];
      const valB = b.data[firstCol];
      
      const numA = parseFloat(String(valA));
      const numB = parseFloat(String(valB));
      
      if (!isNaN(numA) && !isNaN(numB)) {
        return numA - numB;
      }
      
      return String(valA || "").localeCompare(String(valB || ""), undefined, { numeric: true, sensitivity: 'base' });
    });
  }, [data]);

  const updateMutation = useMutation({
    mutationFn: async (payload: any) => {
      const res = await fetch(`/api/student/information/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        const errText = errData?.message || (await res.text().catch(() => "")) || "Failed to update";
        throw new Error(errText);
      }
      return res.json();
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["studentInformationDetail", id] });
      if (result.requiresApproval) {
        setFeedback({ type: "success", text: "Your change request has been submitted for admin approval." });
      } else {
        setFeedback({ type: "success", text: "Record updated successfully." });
      }
      setEditingRowId(null);
      setProofDialogOpen(false);
      setProofImages([]);
      setEditedData({});
    },
    onError: (err: any) => {
      setFeedback({ type: "error", text: err.message || "Failed to update" });
    },
  });

  const handleExport = () => {
    if (!data) return;
    const csvContent = generateCSV(data.information.columns, sortedRows.map(r => r.data));
    downloadCSV(`${data.information.title}.csv`, csvContent);
  };

  const startEditing = (row: InformationRow) => {
    setFeedback(null);
    setEditingRowId(row._id);
    setEditedData({ ...row.data });
    setProofImages([]);
  };

  const cancelEditing = () => {
    setEditingRowId(null);
    setEditedData({});
    setProofImages([]);
  };

  const handleSave = () => {
    if (!editingRowId || !data) return;
    setFeedback(null);
    
    if (data.information.permissionMode === "editable") {
      updateMutation.mutate({ rowId: editingRowId, data: editedData });
    } else if (data.information.permissionMode === "edit-with-proof") {
      setProofDialogOpen(true);
    }
  };

  const submitWithProof = () => {
    if (!editingRowId || proofImages.length === 0) {
      setFeedback({ type: "error", text: "Proof images are required." });
      return;
    }
    updateMutation.mutate({ 
      rowId: editingRowId, 
      data: editedData, 
      proofImages 
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setFeedback(null);
    try {
      const uploadedUrls: string[] = [];

      for (let i = 0; i < files.length; i++) {
        if (files[i].size > 5 * 1024 * 1024) {
          throw new Error(`"${files[i].name}" exceeds the 5 MB file limit.`);
        }
        const formData = new FormData();
        formData.append("file", files[i]);

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        const result = await res.json().catch(() => ({}));
        
        if (!res.ok) {
          throw new Error(result.message || "Upload failed");
        }

        if (!result.url) {
          throw new Error("Upload did not return a file URL");
        }
        
        uploadedUrls.push(result.url);
      }

      setProofImages((prev) => [...prev, ...uploadedUrls]);
    } catch (error: any) {
      console.error(error);
      setFeedback({ type: "error", text: error.message || "Failed to upload image" });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const removeProofImage = (index: number) => {
    setProofImages((prev) => prev.filter((_, i) => i !== index));
  };

  const formatLastEdited = (dateStr?: string) => {
    if (!dateStr) return null;
    const d = new Date(dateStr);
    return Number.isNaN(d.getTime()) ? null : format(d, "MMM d");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-2">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
        <p className="text-[#5b6b82] text-[10px] font-bold tracking-tight uppercase">Syncing...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="container py-20 text-center space-y-2">
        <AlertCircle className="h-8 w-8 text-red-500 mx-auto" />
        <p className="font-bold text-[#0e1f3b] text-lg">Failed to load table</p>
        <p className="text-sm text-[#5b6b82]">{(error as Error)?.message || "Please try again later."}</p>
      </div>
    );
  }

  if (!data) return <div className="container py-20 text-center font-bold text-[#0e1f3b] text-lg">Table not found.</div>;

  const { information } = data;

  return (
    <div className="min-h-screen bg-background pb-10">
      <div className="container py-4 lg:py-6 max-w-[1400px] mx-auto px-4 md:px-6 space-y-4">
        
        {/* Navigation & Title Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-1">
          <div className="space-y-2">
            <Link 
              href="/student/information" 
              className="group flex items-center gap-1.5 text-[10px] font-bold text-[#5b6b82] hover:text-primary transition-colors uppercase tracking-[0.1em]"
            >
              <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform text-primary" /> 
              Directory
            </Link>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl md:text-3xl font-bold tracking-tight text-[#0e1f3b] leading-none">{information.title}</h1>
                <Badge variant="outline" className="rounded-lg px-2 py-0.5 border-primary/20 bg-primary/5 text-primary text-[9px] font-bold uppercase tracking-wider shadow-none">
                  {information.permissionMode.replace(/-/g, ' ')}
                </Badge>
              </div>
              {information.description && (
                <p className="text-xs text-[#5b6b82] font-semibold leading-tight max-w-xl">
                  {information.description}
                </p>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={handleExport} 
              className="rounded-xl h-9 px-4 text-xs font-bold border border-[#dfe7f2] hover:bg-[#f4f7fb] bg-white shadow-none transition-all active:scale-95 text-[#5b6b82]"
            >
              <Download className="mr-1.5 h-3.5 w-3.5 text-primary" /> Export CSV
            </Button>
          </div>
        </div>

        {feedback && (
          <div className={cn(
            "rounded-xl px-4 py-3 text-sm font-semibold flex items-center justify-between border",
            feedback.type === "error"
              ? "bg-red-50 border-red-200 text-red-700"
              : "bg-emerald-50 border-emerald-200 text-emerald-700"
          )}>
            <span>{feedback.text}</span>
            <button type="button" onClick={() => setFeedback(null)} aria-label="Dismiss message" className="p-1">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Dynamic Table Card */}
        <div className="rounded-2xl border border-[#dfe7f2] shadow-sm shadow-primary/5 bg-white overflow-hidden">
          <div className="relative overflow-x-auto">
            <Table className="border-collapse">
              <TableHeader>
                <TableRow className="border-b border-[#dfe7f2] bg-[#f4f7fb]">
                  {information.columns.map((col) => (
                    <TableHead key={col} className="font-bold text-[#5b6b82] py-3.5 uppercase text-[10px] whitespace-nowrap pl-6 pr-3">
                      {col}
                    </TableHead>
                  ))}
                  {information.permissionMode !== "view-only" && (
                    <TableHead className="sticky right-0 edit-header-cell z-20 bg-[#f4f7fb] border-b border-[#dfe7f2] text-right py-3.5 uppercase text-[10px] font-bold pr-6 text-[#5b6b82]">
                      Actions
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedRows.length === 0 ? (
                  <TableRow key="empty">
                    <TableCell colSpan={information.columns.length + (information.permissionMode !== "view-only" ? 1 : 0)} className="h-32 text-center">
                      <div className="flex flex-col items-center gap-1.5 text-[#5b6b82] font-bold text-xs">
                        <FileSpreadsheet className="h-6 w-6 text-primary opacity-20" />
                        EMPTY DATASET
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  sortedRows.map((row) => {
                    const editedDateLabel = formatLastEdited(row.lastEditedAt);
                    return (
                    <TableRow 
                      key={row._id}
                      className="hover:bg-primary/5 transition-colors group border-b border-[#dfe7f2] last:border-0"
                    >
                      {information.columns.map((col, cIdx) => (
                        <TableCell key={col} className={cn("py-3 whitespace-nowrap", cIdx === 0 && "pl-6")}>
                          {editingRowId === row._id ? (
                            <Input 
                              aria-label={col}
                              value={editedData[col] || ""} 
                              onChange={(e) => setEditedData({ ...editedData, [col]: e.target.value })}
                              className="h-9 text-xs font-bold rounded-xl border-[#dfe7f2] focus-visible:ring-primary min-w-[120px] shadow-none bg-white px-3 py-1"
                            />
                          ) : (
                            <div className="flex flex-col">
                              <span className="font-bold text-[#0e1f3b] group-hover:text-primary transition-colors text-xs tracking-tight">{row.data[col]}</span>
                              {cIdx === 0 && (row.lastEditedBy || editedDateLabel) && (
                                <div className="flex items-center gap-1.5 mt-0.5 text-[8px] font-bold text-[#5b6b82]/60 uppercase tracking-widest leading-none">
                                  {row.lastEditedBy && <span className="flex items-center gap-0.5"><Users className="h-2 w-2 text-primary" /> {row.lastEditedBy.name}</span>}
                                  {editedDateLabel && <span className="flex items-center gap-0.5"><ClockIcon className="h-2 w-2 text-primary" /> {editedDateLabel}</span>}
                                </div>
                              )}
                            </div>
                          )}
                        </TableCell>
                      ))}
                      {information.permissionMode !== "view-only" && (
                        <TableCell className="sticky right-0 z-10 bg-white group-hover:bg-[#f4f7fb] transition-colors text-right py-2 pr-6">
                          {editingRowId === row._id ? (
                            <div className="flex justify-end gap-1.5">
                              <Button
                                size="icon"
                                aria-label="Save row"
                                disabled={updateMutation.isPending}
                                className="h-8 w-8 rounded-xl bg-primary text-white hover:bg-primary-dark border-none shadow-sm shadow-primary/10"
                                onClick={handleSave}
                              >
                                {updateMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                aria-label="Cancel editing"
                                disabled={updateMutation.isPending}
                                className="h-8 w-8 rounded-xl text-[#5b6b82] hover:bg-primary/5 hover:text-primary"
                                onClick={cancelEditing}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          ) : (
                            <Button 
                              size="icon" 
                              variant="ghost" 
                              aria-label="Edit row"
                              className="h-8 w-8 rounded-xl text-[#5b6b82] hover:bg-primary hover:text-white transition-all duration-200 border border-[#dfe7f2]" 
                              onClick={() => startEditing(row)}
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </Button>
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  )})
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Footer info */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 px-10">
          <div className="flex items-center gap-3 text-[10px] font-bold text-[#5b6b82]/60 uppercase tracking-widest">
            <ShieldCheck className="h-4.5 w-4.5 text-primary" />
            Verified data hub • SECURE ENDPOINT
          </div>
          <p className="text-[10px] text-[#5b6b82] font-semibold uppercase tracking-tighter text-center md:text-right">
             Tables are generated dynamically. {information.permissionMode === 'edit-with-proof' && 'Changes require verification proof for administrative safety.'}
          </p>
        </div>
      </div>

      {/* Proof Modal */}
      <Dialog
        open={proofDialogOpen}
        onOpenChange={(open) => {
          setProofDialogOpen(open);
          if (!open) {
            setProofImages([]);
          }
        }}
      >
        <DialogContent className="sm:max-w-xl rounded-2xl border border-[#dfe7f2] bg-white p-0 overflow-hidden shadow-2xl">
          <div className="p-6 sm:p-8 space-y-6">
            <DialogHeader>
               <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3">
                  <ShieldCheck className="h-6 w-6" />
               </div>
              <DialogTitle className="text-2xl font-bold tracking-tight text-[#0e1f3b]">Security Verification</DialogTitle>
              <DialogDescription className="text-sm font-semibold text-[#5b6b82] leading-relaxed">
                To maintain data integrity, please provide photo evidence (Identification, Form Proof, etc.) for administrative review.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
               <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-[#5b6b82] pl-1">Documentation Proof</Label>
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                    {proofImages.map((img, idx) => (
                      <div 
                        key={idx} 
                        className="relative group rounded-xl overflow-hidden border border-[#dfe7f2] aspect-square shadow-sm"
                      >
                        <img src={img} alt={`Proof ${idx + 1}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        <div className="absolute top-2 right-2 sm:inset-0 sm:bg-black/40 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity flex items-center justify-center">
                          <Button 
                            variant="destructive" 
                            size="icon" 
                            aria-label={`Remove proof image ${idx + 1}`}
                            className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl border-none shadow-sm"
                            onClick={() => removeProofImage(idx)}
                          >
                            <Trash2 className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    <label className={cn(
                      "cursor-pointer flex flex-col items-center justify-center border-2 border-dashed rounded-xl transition-all duration-300 aspect-square group",
                      uploading ? "opacity-50 pointer-events-none" : "hover:bg-primary/5 hover:border-primary/30 border-[#dfe7f2] bg-[#f4f7fb]/50"
                    )}>
                      {uploading ? <Loader2 className="h-7 w-7 animate-spin text-primary" /> : <ImageIcon className="h-7 w-7 text-[#5b6b82]/60 group-hover:text-primary transition-colors" />}
                      <span className="text-[10px] font-bold uppercase text-[#5b6b82] mt-2 group-hover:text-primary transition-colors">Add Image</span>
                      <input type="file" accept="image/*" multiple className="hidden" onChange={handleFileUpload} />
                    </label>
                  </div>
               </div>
            </div>
            
            <DialogFooter className="pt-4 border-t border-[#dfe7f2]">
              <Button
                variant="ghost"
                className="rounded-xl h-11 font-bold text-[#5b6b82] hover:bg-[#f4f7fb]"
                onClick={() => {
                  setProofDialogOpen(false);
                  setProofImages([]);
                }}
              >
                Cancel
              </Button>
              <Button 
                className="rounded-xl bg-primary text-white hover:bg-primary-dark h-11 px-8 font-bold shadow-md shadow-primary/10 flex-1 md:flex-none border-none" 
                onClick={submitWithProof} 
                disabled={proofImages.length === 0 || uploading || updateMutation.isPending}
              >
                {updateMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Transmit Request
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
