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
  Save, 
  X, 
  Check, 
  Loader2, 
  Image as ImageIcon, 
  ArrowLeft,
  FileSpreadsheet,
  Trash2,
  Users,
  Clock as ClockIcon,
  ShieldCheck
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { generateCSV, downloadCSV } from "@/lib/csvGenerator";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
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

  const { data, isLoading } = useQuery<{ information: Information; rows: InformationRow[] }>({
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
      if (!res.ok) throw new Error("Failed to update");
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["studentInformationDetail", id] });
      if (data.requiresApproval) {
        alert("Your change request has been submitted for admin approval.");
      }
      setEditingRowId(null);
      setProofDialogOpen(false);
      setProofImages([]);
      setEditedData({});
    },
    onError: (err: any) => alert(err.message || "Failed to update"),
  });

  const handleExport = () => {
    if (!data) return;
    const csvContent = generateCSV(data.information.columns, data.rows.map(r => r.data));
    downloadCSV(`${data.information.title}.csv`, csvContent);
  };

  const startEditing = (row: InformationRow) => {
    setEditingRowId(row._id);
    setEditedData({ ...row.data });
  };

  const handleSave = () => {
    if (!editingRowId || !data) return;
    
    if (data.information.permissionMode === "editable") {
      updateMutation.mutate({ rowId: editingRowId, data: editedData });
    } else if (data.information.permissionMode === "edit-with-proof") {
      setProofDialogOpen(true);
    }
  };

  const submitWithProof = () => {
    if (!editingRowId || proofImages.length === 0) {
      alert("Proof images are required");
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
    try {
      const uploadedUrls: string[] = [];

      for (let i = 0; i < files.length; i++) {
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
        
        uploadedUrls.push(result.url);
      }

      setProofImages([...proofImages, ...uploadedUrls]);
    } catch (error: any) {
      console.error(error);
      alert(error.message || "Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const removeProofImage = (index: number) => {
    setProofImages(proofImages.filter((_, i) => i !== index));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-2">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
        <p className="text-[#687771] text-[10px] font-bold tracking-tight uppercase">Syncing...</p>
      </div>
    );
  }

  if (!data) return <div className="container py-20 text-center font-bold text-[#1c2421] text-lg">Table not found.</div>;

  const { information, rows } = data;

  return (
    <div className="min-h-screen bg-background pb-10">
      <div className="container py-4 lg:py-6 max-w-[1400px] mx-auto px-4 md:px-6 space-y-4">
        
        {/* Navigation & Title Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-1">
          <div className="space-y-2">
            <Link 
              href="/student/information" 
              className="group flex items-center gap-1.5 text-[10px] font-bold text-[#687771] hover:text-primary transition-colors uppercase tracking-[0.1em]"
            >
              <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform text-primary" /> 
              Directory
            </Link>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl md:text-3xl font-bold tracking-tight text-[#1c2421] leading-none">{information.title}</h1>
                <Badge variant="outline" className="rounded-lg px-2 py-0.5 border-primary/20 bg-primary/5 text-primary text-[9px] font-bold uppercase tracking-wider shadow-none">
                  {information.permissionMode.replace(/-/g, ' ')}
                </Badge>
              </div>
              {information.description && (
                <p className="text-xs text-[#687771] font-semibold leading-tight max-w-xl">
                  {information.description}
                </p>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={handleExport} 
              className="rounded-xl h-9 px-4 text-xs font-bold border border-[#e2eae6] hover:bg-[#f3f8f6] bg-white shadow-none transition-all active:scale-95 text-[#687771]"
            >
              <Download className="mr-1.5 h-3.5 w-3.5 text-primary" /> Export CSV
            </Button>
          </div>
        </div>

        {/* Dynamic Table Card */}
        <div className="rounded-2xl border border-[#e2eae6] shadow-sm shadow-primary/5 bg-white overflow-hidden">
          <div className="relative overflow-x-auto">
            <Table className="border-collapse">
              <TableHeader>
                <TableRow className="border-b border-[#e2eae6] bg-[#f3f8f6]">
                  {information.columns.map((col) => (
                    <TableHead key={col} className="font-bold text-[#687771] py-3.5 uppercase text-[10px] whitespace-nowrap pl-6 pr-3">
                      {col}
                    </TableHead>
                  ))}
                  {information.permissionMode !== "view-only" && (
                    <TableHead className="sticky right-0 edit-header-cell z-20 bg-[#f3f8f6] border-b border-[#e2eae6] text-right py-3.5 uppercase text-[10px] font-bold pr-6 text-[#687771]">
                      Actions
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedRows.length === 0 ? (
                  <TableRow key="empty">
                    <TableCell colSpan={information.columns.length + (information.permissionMode !== "view-only" ? 1 : 0)} className="h-32 text-center">
                      <div className="flex flex-col items-center gap-1.5 text-[#687771] font-bold text-xs">
                        <FileSpreadsheet className="h-6 w-6 text-primary opacity-20" />
                        EMPTY DATASET
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  sortedRows.map((row, index) => (
                    <TableRow 
                      key={row._id}
                      className="hover:bg-primary/5 transition-colors group border-b border-[#e2eae6] last:border-0"
                    >
                      {information.columns.map((col, cIdx) => (
                        <TableCell key={col} className={cn("py-3 whitespace-nowrap", cIdx === 0 && "pl-6")}>
                          {editingRowId === row._id ? (
                            <Input 
                              value={editedData[col] || ""} 
                              onChange={(e) => setEditedData({ ...editedData, [col]: e.target.value })}
                              className="h-9 text-xs font-bold rounded-xl border-[#e2eae6] focus-visible:ring-primary min-w-[120px] shadow-none bg-white px-3 py-1"
                            />
                          ) : (
                            <div className="flex flex-col">
                              <span className="font-bold text-[#1c2421] group-hover:text-primary transition-colors text-xs tracking-tight">{row.data[col]}</span>
                              {cIdx === 0 && (row.lastEditedBy || row.lastEditedAt) && (
                                <div className="flex items-center gap-1.5 mt-0.5 text-[8px] font-bold text-[#687771]/60 uppercase tracking-widest leading-none">
                                  {row.lastEditedBy && <span className="flex items-center gap-0.5"><Users className="h-2 w-2 text-primary" /> {row.lastEditedBy.name}</span>}
                                  {row.lastEditedAt && <span className="flex items-center gap-0.5"><ClockIcon className="h-2 w-2 text-primary" /> {format(new Date(row.lastEditedAt), "MMM d")}</span>}
                                </div>
                              )}
                            </div>
                          )}
                        </TableCell>
                      ))}
                      {information.permissionMode !== "view-only" && (
                        <TableCell className="sticky right-0 z-10 bg-white group-hover:bg-[#f3f8f6] transition-colors text-right py-2 pr-6">
                          {editingRowId === row._id ? (
                            <div className="flex justify-end gap-1.5">
                              <Button size="icon" className="h-8 w-8 rounded-xl bg-primary text-white hover:bg-primary-dark border-none shadow-sm shadow-primary/10" onClick={handleSave}>
                                <Check className="h-4 w-4" />
                              </Button>
                              <Button size="icon" variant="ghost" className="h-8 w-8 rounded-xl text-[#687771] hover:bg-primary/5 hover:text-primary" onClick={() => setEditingRowId(null)}>
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          ) : (
                            <Button 
                              size="icon" 
                              variant="ghost" 
                              className="h-8 w-8 rounded-xl text-[#687771] hover:bg-primary hover:text-white transition-all duration-200 border border-[#e2eae6]" 
                              onClick={() => startEditing(row)}
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </Button>
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Footer info */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 px-10">
          <div className="flex items-center gap-3 text-[10px] font-bold text-[#687771]/60 uppercase tracking-widest">
            <ShieldCheck className="h-4.5 w-4.5 text-primary" />
            Verified data hub • SECURE ENDPOINT
          </div>
          <p className="text-[10px] text-[#687771] font-semibold uppercase tracking-tighter text-center md:text-right">
             Tables are generated dynamically. {information.permissionMode === 'edit-with-proof' && 'Changes require verification proof for administrative safety.'}
          </p>
        </div>
      </div>

      {/* Proof Modal */}
      <Dialog open={proofDialogOpen} onOpenChange={setProofDialogOpen}>
        <DialogContent className="sm:max-w-xl rounded-2xl border border-[#e2eae6] bg-white p-0 overflow-hidden shadow-2xl">
          <div className="p-8 space-y-6">
            <DialogHeader>
               <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3">
                  <ShieldCheck className="h-6 w-6" />
               </div>
              <DialogTitle className="text-2xl font-bold tracking-tight text-[#1c2421]">Security Verification</DialogTitle>
              <DialogDescription className="text-sm font-semibold text-[#687771] leading-relaxed">
                To maintain data integrity, please provide photo evidence (Identification, Form Proof, etc.) for administrative review.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
               <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-[#687771] pl-1">Documentation Proof</Label>
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                    {proofImages.map((img, idx) => (
                      <div 
                        key={idx} 
                        className="relative group rounded-xl overflow-hidden border border-[#e2eae6] aspect-square shadow-sm"
                      >
                        <img src={img} alt="Proof" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <Button 
                            variant="destructive" 
                            size="icon" 
                            className="h-9 w-9 rounded-xl border-none shadow-sm"
                            onClick={() => removeProofImage(idx)}
                          >
                            <Trash2 className="h-4.5 w-4.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    <label className={cn(
                      "cursor-pointer flex flex-col items-center justify-center border-2 border-dashed rounded-xl transition-all duration-300 aspect-square group",
                      uploading ? "opacity-50 pointer-events-none" : "hover:bg-primary/5 hover:border-primary/30 border-[#e2eae6] bg-[#f3f8f6]/50"
                    )}>
                      {uploading ? <Loader2 className="h-7 w-7 animate-spin text-primary" /> : <ImageIcon className="h-7 w-7 text-[#687771]/60 group-hover:text-primary transition-colors" />}
                      <span className="text-[10px] font-bold uppercase text-[#687771] mt-2 group-hover:text-primary transition-colors">Add Image</span>
                      <input type="file" accept="image/*" multiple className="hidden" onChange={handleFileUpload} />
                    </label>
                  </div>
               </div>
            </div>
            
            <DialogFooter className="pt-4 border-t border-[#e2eae6]">
              <Button variant="ghost" className="rounded-xl h-11 font-bold text-[#687771] hover:bg-[#f3f8f6]" onClick={() => setProofDialogOpen(false)}>Cancel</Button>
              <Button 
                className="rounded-xl bg-primary text-white hover:bg-primary-dark h-11 px-8 font-bold shadow-md shadow-primary/10 flex-1 md:flex-none border-none" 
                onClick={submitWithProof} 
                disabled={proofImages.length === 0 || updateMutation.isPending}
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
