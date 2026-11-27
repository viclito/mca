"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { Loader2, CheckCircle, Clock, AlertCircle, X } from "lucide-react";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";

interface FormField {
    id: string;
    label: string;
    type: "text" | "number" | "textarea" | "select" | "file" | "date";
    placeholder?: string;
    required: boolean;
    options?: string[];
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export default function FillFormPage() {
    const params = useParams();
    const router = useRouter();
    const queryClient = useQueryClient();
    const formId = params.id as string;
    const { data: session } = useSession();

    const [responses, setResponses] = useState<Record<string, any>>({});
    const [formError, setFormError] = useState("");
    const [success, setSuccess] = useState(false);

    const { data: form, isLoading, error } = useQuery({
        queryKey: ["fill-form", formId],
        queryFn: async () => {
            const res = await fetch(`/api/student/forms/${formId}`);
            if (!res.ok) throw new Error("Failed to fetch form");
            return res.json();
        }
    });

    useEffect(() => {
        if (!success) return;
        const timer = setTimeout(() => router.push("/student/forms"), 2000);
        return () => clearTimeout(timer);
    }, [success, router]);

    const submitMutation = useMutation({
        mutationFn: async (data: any) => {
            const res = await fetch("/api/forms/submit", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    formId,
                    studentId: session?.user?.id,
                    responses: data
                }),
            });
            if (!res.ok) {
                const msg = await res.text();
                throw new Error(msg || "Failed to submit form");
            }
            return res.json();
        },
        onSuccess: async () => {
            setFormError("");
            await queryClient.invalidateQueries({ queryKey: ["student-forms"] });
            setSuccess(true);
        },
        onError: (err: Error) => {
            setFormError(err.message || "Failed to submit form.");
        }
    });

    const handleInputChange = (fieldId: string, value: any) => {
        setFormError("");
        setResponses(prev => ({ ...prev, [fieldId]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setFormError("");

        if (!session?.user) {
            setFormError("You must be logged in to submit this form.");
            return;
        }

        if (form?.status !== "active") {
            setFormError("This form is no longer accepting responses.");
            return;
        }

        for (const field of (form?.fields || []) as FormField[]) {
            if (field.required) {
                const val = responses[field.id];
                const isEmpty =
                    val === undefined ||
                    val === null ||
                    (typeof val === "string" && val.trim() === "") ||
                    (field.type === "file" && !val?.data);
                if (isEmpty) {
                    setFormError(`Please complete the required field: "${field.label}".`);
                    return;
                }
            }
        }

        submitMutation.mutate(responses);
    };

    if (isLoading) return <div className="p-10 text-center text-[#687771] font-semibold">Loading form...</div>;
    if (error) return <div className="p-10 text-center text-red-500 font-bold">Error: {(error as Error).message}</div>;
    
    if (success) return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
            <CheckCircle className="h-16 w-16 text-primary animate-bounce" />
            <h2 className="text-2xl font-bold text-[#1c2421]">Submission Received!</h2>
            <p className="text-sm font-semibold text-[#687771]">Redirecting you back...</p>
        </div>
    );

    const isClosed = form?.status !== "active";

    return (
        <div className="min-h-screen bg-background p-4 sm:p-8">
            <div className="max-w-7xl mx-auto space-y-6">
                
                {/* Dashboard-Style Header Bar */}
                <div className="bg-white rounded-2xl shadow-sm shadow-primary/5 border border-[#e2eae6] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs font-bold text-[#687771] uppercase tracking-wider">
                            <Link href="/" className="hover:text-primary transition-colors">Home</Link>
                            <span>/</span>
                            <Link href="/student/forms" className="hover:text-primary transition-colors">Forms</Link>
                            <span>/</span>
                            <span className="text-[#1c2421]">Submit Response</span>
                        </div>
                        <h1 className="text-2xl font-bold text-[#1c2421]">Add New Response</h1>
                    </div>
                </div>

                {isClosed && (
                    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3 text-amber-800 text-sm font-semibold">
                        <AlertCircle className="h-5 w-5 shrink-0" />
                        <span>This form is currently {form?.status || "closed"} and is no longer accepting submissions.</span>
                    </div>
                )}

                {/* Adaptive Two-Column Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    
                    {/* Main Form Column */}
                    <div className="lg:col-span-2 space-y-6">
                        <Card className="border border-[#e2eae6] shadow-sm shadow-primary/5 rounded-2xl overflow-hidden bg-white">
                            <CardHeader className="border-b border-[#e2eae6] bg-[#f3f8f6] py-5">
                                <CardTitle className="text-lg font-bold text-[#1c2421]">Submission Content</CardTitle>
                                <CardDescription className="text-sm font-semibold text-[#687771]">Enter the required details for &quot;{form.title}&quot;</CardDescription>
                            </CardHeader>
                            <CardContent className="p-6 md:p-8">
                                <form onSubmit={handleSubmit} className="space-y-8" noValidate>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                                        {form.fields && form.fields.map((field: FormField) => {
                                            const isFullWidth = field.type === "textarea" || field.type === "file";
                                            return (
                                                <div key={field.id} className={`space-y-2 ${isFullWidth ? 'md:col-span-2' : ''}`}>
                                                    <Label htmlFor={field.id} className="text-sm font-bold text-[#1c2421]">
                                                        {field.label} {field.required && <span className="text-red-500">*</span>}
                                                    </Label>
                                                    
                                                    <div className="space-y-1.5">
                                                        {field.type === "text" && (
                                                            <Input 
                                                                id={field.id}
                                                                disabled={isClosed}
                                                                placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
                                                                value={responses[field.id] || ""}
                                                                onChange={(e) => handleInputChange(field.id, e.target.value)}
                                                                className="h-11 border-[#e2eae6] rounded-xl focus-visible:ring-1 focus-visible:ring-primary shadow-none bg-white"
                                                            />
                                                        )}
                                                        
                                                        {field.type === "number" && (
                                                            <Input 
                                                                id={field.id}
                                                                type="number"
                                                                disabled={isClosed}
                                                                placeholder={field.placeholder || "0"}
                                                                value={responses[field.id] || ""}
                                                                onChange={(e) => handleInputChange(field.id, e.target.value)}
                                                                className="h-11 border-[#e2eae6] rounded-xl focus-visible:ring-1 focus-visible:ring-primary shadow-none bg-white"
                                                            />
                                                        )}

                                                        {field.type === "textarea" && (
                                                            <Textarea 
                                                                id={field.id}
                                                                disabled={isClosed}
                                                                placeholder={field.placeholder || "Provide detailed information..."}
                                                                value={responses[field.id] || ""}
                                                                onChange={(e) => handleInputChange(field.id, e.target.value)}
                                                                className="min-h-[140px] border-[#e2eae6] rounded-xl focus-visible:ring-1 focus-visible:ring-primary shadow-none bg-white resize-none"
                                                            />
                                                        )}

                                                        {field.type === "select" && (
                                                             <Select 
                                                                disabled={isClosed}
                                                                onValueChange={(v) => handleInputChange(field.id, v)}
                                                                value={responses[field.id] || ""}
                                                            >
                                                                <SelectTrigger className="h-11 border-[#e2eae6] rounded-xl focus-visible:ring-1 focus-visible:ring-primary shadow-none bg-white">
                                                                    <SelectValue placeholder={`Select ${field.label.toLowerCase()}`} />
                                                                </SelectTrigger>
                                                                <SelectContent className="rounded-xl border-[#e2eae6] shadow-xl bg-white">
                                                                    {field.options?.filter(opt => opt && opt.trim() !== "").map((opt) => (
                                                                        <SelectItem key={opt} value={opt} className="rounded-lg">{opt}</SelectItem>
                                                                    ))}
                                                                </SelectContent>
                                                            </Select>
                                                        )}

                                                         {field.type === "date" && (
                                                            <Input 
                                                                id={field.id}
                                                                type="date"
                                                                disabled={isClosed}
                                                                value={responses[field.id] || ""}
                                                                onChange={(e) => handleInputChange(field.id, e.target.value)}
                                                                className="h-11 border-[#e2eae6] rounded-xl focus-visible:ring-1 focus-visible:ring-primary shadow-none bg-white"
                                                            />
                                                         )}

                                                         {field.type === "file" && (
                                                             <div className="space-y-2">
                                                               <label htmlFor={field.id} className="flex flex-col items-center justify-center w-full min-h-[140px] border-2 border-dashed border-[#e2eae6] rounded-2xl bg-[#f3f8f6]/50 hover:bg-[#f3f8f6] transition-all cursor-pointer group">
                                                                   <div className="flex flex-col items-center justify-center py-4 px-4 text-center">
                                                                       <div className="p-3 bg-white rounded-xl shadow-sm mb-3 group-hover:scale-110 transition-transform border border-[#e2eae6]">
                                                                           <CheckCircle className={`h-6 w-6 ${responses[field.id] ? 'text-primary' : 'text-[#687771]/60'}`} />
                                                                       </div>
                                                                       <p className="text-sm font-bold text-[#1c2421]">
                                                                           {responses[field.id] ? responses[field.id].name : "Upload File Attachment"}
                                                                       </p>
                                                                       <p className="text-[11px] text-[#687771] mt-1 uppercase font-bold tracking-tighter">
                                                                           {responses[field.id] ? `(${(responses[field.id].size / 1024).toFixed(1)} KB)` : "PDF, DOC, or Images (max 5 MB)"}
                                                                       </p>
                                                                   </div>
                                                                   <input 
                                                                      id={field.id}
                                                                      type="file"
                                                                      accept=".pdf,.doc,.docx,image/*"
                                                                      disabled={isClosed}
                                                                      className="hidden"
                                                                      onChange={(e) => {
                                                                          const file = e.target.files?.[0];
                                                                          if (!file) return;
                                                                          if (file.size > MAX_FILE_SIZE_BYTES) {
                                                                            setFormError(`File "${file.name}" exceeds the 5 MB size limit.`);
                                                                            e.target.value = "";
                                                                            return;
                                                                          }
                                                                          const reader = new FileReader();
                                                                          reader.onloadend = () => {
                                                                              handleInputChange(field.id, {
                                                                                  name: file.name,
                                                                                  type: file.type,
                                                                                  size: file.size,
                                                                                  data: reader.result
                                                                              });
                                                                          };
                                                                          reader.onerror = () => {
                                                                            setFormError("Failed to read the selected file. Please try again.");
                                                                          };
                                                                          reader.readAsDataURL(file);
                                                                          e.target.value = "";
                                                                      }}
                                                                   />
                                                               </label>
                                                               {responses[field.id] && !isClosed && (
                                                                 <Button
                                                                   type="button"
                                                                   variant="ghost"
                                                                   size="sm"
                                                                   onClick={() => handleInputChange(field.id, undefined)}
                                                                   className="text-xs text-red-500 hover:text-red-600"
                                                                 >
                                                                   <X className="h-3.5 w-3.5 mr-1" /> Remove Attachment
                                                                 </Button>
                                                               )}
                                                             </div>
                                                         )}
                                                    </div>
                                                    {field.placeholder && <p className="text-[11px] text-[#687771]/60 font-semibold">Example: {field.placeholder}</p>}
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {formError && (
                                      <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm font-semibold flex items-center gap-2">
                                        <AlertCircle className="h-4 w-4 shrink-0" />
                                        <span>{formError}</span>
                                      </div>
                                    )}

                                    {/* Action Buttons */}
                                    <div className="pt-8 border-t border-[#e2eae6] flex flex-col md:flex-row gap-4">
                                        <Button 
                                            type="button"
                                            variant="outline"
                                            onClick={() => router.push("/student/forms")}
                                            className="h-11 px-8 border-[#e2eae6] font-bold text-[#687771] rounded-xl hover:bg-[#f3f8f6] order-2 md:order-1"
                                        >
                                            Cancel
                                        </Button>
                                        <Button 
                                            type="submit" 
                                            disabled={submitMutation.isPending || isClosed}
                                            className="h-11 px-10 font-bold shadow-md shadow-primary/10 rounded-xl flex-1 md:flex-none order-1 md:order-2 border-none bg-primary text-white hover:bg-primary-dark"
                                        >
                                            {submitMutation.isPending && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                                            Create Submission
                                        </Button>
                                    </div>
                                </form>
                             </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar Column */}
                    <div className="space-y-6">
                        <Card className="border border-[#e2eae6] shadow-sm shadow-primary/5 rounded-2xl overflow-hidden bg-white">
                            <CardHeader className="border-b border-[#e2eae6] pb-4">
                                <CardTitle className="text-sm font-bold text-[#1c2421] uppercase tracking-wider">Status</CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6 space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-semibold text-[#687771]">Current Status</span>
                                    {isClosed ? (
                                      <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold uppercase bg-red-50 text-red-600 border border-red-100">Closed</span>
                                    ) : (
                                      <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold uppercase bg-amber-50 text-amber-600 border border-amber-100 flex items-center gap-1"><Clock className="h-3 w-3" /> Pending Submission</span>
                                    )}
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-semibold text-[#687771]">Assigned Date</span>
                                    <span className="text-sm font-bold text-[#1c2421]">{form?.createdAt ? new Date(form.createdAt).toLocaleDateString() : "—"}</span>
                                </div>
                                <div className="pt-4 border-t border-[#e2eae6]">
                                    <p className="text-[11px] text-[#687771] font-semibold leading-relaxed italic">
                                        Once submitted, your response will be automatically reviewed by the course administrators.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border border-[#e2eae6] shadow-sm shadow-primary/5 rounded-2xl overflow-hidden bg-white">
                            <CardHeader className="border-b border-[#e2eae6] pb-4">
                                <CardTitle className="text-sm font-bold text-[#1c2421] uppercase tracking-wider">Help &amp; Support</CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <p className="text-sm text-[#687771] leading-relaxed mb-4 font-semibold">
                                    Need help with this form? Contact your administrator or check the student guidelines.
                                </p>
                                <Button asChild variant="outline" className="w-full text-xs font-bold bg-[#f3f8f6] hover:bg-primary/5 text-primary border border-primary/20 rounded-xl py-2.5">
                                    <Link href="/about">View Guidelines</Link>
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
