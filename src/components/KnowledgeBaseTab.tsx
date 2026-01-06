import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Upload,
  FileText,
  File,
  FileSpreadsheet,
  FileImage,
  Trash2,
  Download,
  Search,
  Plus,
  FolderOpen,
  Brain,
  Calendar,
  HardDrive,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  Eye,
  Pencil,
  Filter,
  Tag,
  Square,
  CheckSquare,
  Minus,
  History,
  RotateCcw,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";

interface DocumentVersion {
  id: string;
  document_id: string;
  version_number: number;
  description: string | null;
  tags: string[];
  change_type: string;
  created_at: string;
}
import { format } from "date-fns";

interface KnowledgeDocument {
  id: string;
  created_at: string;
  updated_at: string;
  file_name: string;
  file_path: string;
  file_type: string;
  file_size: number;
  description: string | null;
  tags: string[];
  is_processed: boolean;
  extracted_content: string | null;
  processing_status: string | null;
  processing_error: string | null;
}

const getFileIcon = (fileType: string) => {
  if (fileType.includes("pdf")) return FileText;
  if (fileType.includes("spreadsheet") || fileType.includes("excel") || fileType.includes("csv")) return FileSpreadsheet;
  if (fileType.includes("image")) return FileImage;
  return File;
};

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

interface FileUploadState {
  file: File;
  status: "pending" | "uploading" | "success" | "error";
  error?: string;
}

export function KnowledgeBaseTab() {
  const { toast } = useToast();
  const [documents, setDocuments] = useState<KnowledgeDocument[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<FileUploadState[]>([]);
  const [tagsInput, setTagsInput] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [processingDocIds, setProcessingDocIds] = useState<Set<string>>(new Set());
  const [previewDoc, setPreviewDoc] = useState<KnowledgeDocument | null>(null);
  const [editingDoc, setEditingDoc] = useState<KnowledgeDocument | null>(null);
  const [editDescription, setEditDescription] = useState("");
  const [editTagsInput, setEditTagsInput] = useState("");
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [statusFilter, setStatusFilter] = useState<Set<string>>(new Set());
  const [selectedTags, setSelectedTags] = useState<Set<string>>(new Set());
  const [selectedDocIds, setSelectedDocIds] = useState<Set<string>>(new Set());
  const [bulkTagDialogOpen, setBulkTagDialogOpen] = useState(false);
  const [bulkTagsInput, setBulkTagsInput] = useState("");
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [isBulkTagging, setIsBulkTagging] = useState(false);
  const [historyDoc, setHistoryDoc] = useState<KnowledgeDocument | null>(null);
  const [versions, setVersions] = useState<DocumentVersion[]>([]);
  const [isLoadingVersions, setIsLoadingVersions] = useState(false);
  const [isReverting, setIsReverting] = useState(false);

  // Get all unique tags from documents
  const allTags = Array.from(
    new Set(documents.flatMap((doc) => doc.tags))
  ).sort();

  const loadDocuments = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("knowledge_documents")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setDocuments(data || []);
    } catch (error) {
      console.error("Error loading documents:", error);
      toast({
        title: "Error",
        description: "Failed to load documents",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const validateAndAddFiles = (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const validFiles: FileUploadState[] = [];
    const errors: string[] = [];

    fileArray.forEach((file) => {
      if (file.size > 20 * 1024 * 1024) {
        errors.push(`"${file.name}" exceeds 20MB limit`);
      } else {
        validFiles.push({ file, status: "pending" });
      }
    });

    if (errors.length > 0) {
      toast({
        title: "Some files were skipped",
        description: errors.join(", "),
        variant: "destructive",
      });
    }

    if (validFiles.length > 0) {
      setSelectedFiles((prev) => [...prev, ...validFiles]);
      setUploadDialogOpen(true);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      validateAndAddFiles(files);
    }
    // Reset input so the same file can be selected again
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      validateAndAddFiles(files);
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;

    setIsUploading(true);
    setUploadProgress(0);

    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    let successCount = 0;
    let errorCount = 0;

    for (let i = 0; i < selectedFiles.length; i++) {
      const fileState = selectedFiles[i];
      
      // Skip already processed files
      if (fileState.status === "success" || fileState.status === "error") {
        continue;
      }

      // Update status to uploading
      setSelectedFiles((prev) =>
        prev.map((f, idx) => (idx === i ? { ...f, status: "uploading" as const } : f))
      );

      try {
        const file = fileState.file;
        const fileExt = file.name.split(".").pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
        const filePath = `documents/${fileName}`;

        // Upload to storage
        const { error: uploadError } = await supabase.storage
          .from("knowledge-base")
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        // Save metadata to database
        const { error: dbError } = await supabase.from("knowledge_documents").insert({
          file_name: file.name,
          file_path: filePath,
          file_type: file.type,
          file_size: file.size,
          description: null,
          tags,
        });

        if (dbError) throw dbError;

        // Update status to success
        setSelectedFiles((prev) =>
          prev.map((f, idx) => (idx === i ? { ...f, status: "success" as const } : f))
        );
        successCount++;
      } catch (error: any) {
        console.error("Error uploading document:", error);
        setSelectedFiles((prev) =>
          prev.map((f, idx) =>
            idx === i ? { ...f, status: "error" as const, error: error.message } : f
          )
        );
        errorCount++;
      }

      // Update progress
      setUploadProgress(Math.round(((i + 1) / selectedFiles.length) * 100));
    }

    setIsUploading(false);

    if (successCount > 0) {
      toast({
        title: "Upload complete",
        description: `${successCount} document${successCount > 1 ? "s" : ""} uploaded successfully${
          errorCount > 0 ? `, ${errorCount} failed` : ""
        }`,
      });
      loadDocuments();
    } else if (errorCount > 0) {
      toast({
        title: "Upload failed",
        description: "All uploads failed. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleCloseDialog = () => {
    if (!isUploading) {
      setSelectedFiles([]);
      setTagsInput("");
      setUploadProgress(0);
      setUploadDialogOpen(false);
    }
  };

  const clearCompletedFiles = () => {
    setSelectedFiles((prev) => prev.filter((f) => f.status !== "success"));
  };

  const handleParseDocument = async (doc: KnowledgeDocument) => {
    if (processingDocIds.has(doc.id)) return;

    setProcessingDocIds((prev) => new Set(prev).add(doc.id));

    try {
      const { data, error } = await supabase.functions.invoke("parse-document", {
        body: { documentId: doc.id },
      });

      if (error) throw error;

      if (data.success) {
        toast({
          title: "Document processed",
          description: `"${doc.file_name}" is now ready for AI context`,
        });
        loadDocuments();
      } else {
        throw new Error(data.error || "Processing failed");
      }
    } catch (error) {
      console.error("Error parsing document:", error);
      toast({
        title: "Processing failed",
        description: error instanceof Error ? error.message : "Failed to process document",
        variant: "destructive",
      });
      loadDocuments();
    } finally {
      setProcessingDocIds((prev) => {
        const next = new Set(prev);
        next.delete(doc.id);
        return next;
      });
    }
  };

  const handleProcessAll = async () => {
    const unprocessedDocs = documents.filter(
      (d) => !d.is_processed && d.processing_status !== "processing"
    );

    if (unprocessedDocs.length === 0) {
      toast({
        title: "All documents processed",
        description: "There are no documents pending processing",
      });
      return;
    }

    toast({
      title: "Processing started",
      description: `Processing ${unprocessedDocs.length} document(s)...`,
    });

    // Process in parallel with a limit of 3 concurrent
    const batchSize = 3;
    for (let i = 0; i < unprocessedDocs.length; i += batchSize) {
      const batch = unprocessedDocs.slice(i, i + batchSize);
      await Promise.all(batch.map((doc) => handleParseDocument(doc)));
    }
  };

  const handleDelete = async (doc: KnowledgeDocument) => {
    try {
      // Delete from storage
      const { error: storageError } = await supabase.storage
        .from("knowledge-base")
        .remove([doc.file_path]);

      if (storageError) throw storageError;

      // Delete from database
      const { error: dbError } = await supabase
        .from("knowledge_documents")
        .delete()
        .eq("id", doc.id);

      if (dbError) throw dbError;

      toast({
        title: "Document deleted",
        description: `"${doc.file_name}" has been removed`,
      });

      loadDocuments();
    } catch (error) {
      console.error("Error deleting document:", error);
      toast({
        title: "Delete failed",
        description: "Failed to delete document",
        variant: "destructive",
      });
    }
  };

  const handleDownload = async (doc: KnowledgeDocument) => {
    try {
      const { data, error } = await supabase.storage
        .from("knowledge-base")
        .download(doc.file_path);

      if (error) throw error;

      const url = URL.createObjectURL(data);
      const a = document.createElement("a");
      a.href = url;
      a.download = doc.file_name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading document:", error);
      toast({
        title: "Download failed",
        description: "Failed to download document",
        variant: "destructive",
      });
    }
  };

  const openEditDialog = (doc: KnowledgeDocument) => {
    setEditingDoc(doc);
    setEditDescription(doc.description || "");
    setEditTagsInput(doc.tags.join(", "));
  };

  const handleSaveEdit = async () => {
    if (!editingDoc) return;

    setIsSavingEdit(true);
    try {
      const tags = editTagsInput
        .split(",")
        .map((t) => t.trim())
        .filter((t) => t.length > 0);

      // Get the current max version number
      const { data: versionData } = await supabase
        .from("document_versions")
        .select("version_number")
        .eq("document_id", editingDoc.id)
        .order("version_number", { ascending: false })
        .limit(1);

      const nextVersion = (versionData?.[0]?.version_number || 0) + 1;

      // Save current state as a version before updating
      await supabase.from("document_versions").insert({
        document_id: editingDoc.id,
        version_number: nextVersion,
        description: editingDoc.description,
        tags: editingDoc.tags,
        change_type: "metadata_update",
      });

      // Update the document
      const { error } = await supabase
        .from("knowledge_documents")
        .update({
          description: editDescription || null,
          tags,
        })
        .eq("id", editingDoc.id);

      if (error) throw error;

      toast({
        title: "Document updated",
        description: "Metadata saved (version history updated)",
      });

      setEditingDoc(null);
      loadDocuments();
    } catch (error) {
      console.error("Error updating document:", error);
      toast({
        title: "Update failed",
        description: "Failed to save document metadata",
        variant: "destructive",
      });
    } finally {
      setIsSavingEdit(false);
    }
  };

  const loadVersionHistory = async (doc: KnowledgeDocument) => {
    setHistoryDoc(doc);
    setIsLoadingVersions(true);
    try {
      const { data, error } = await supabase
        .from("document_versions")
        .select("*")
        .eq("document_id", doc.id)
        .order("version_number", { ascending: false });

      if (error) throw error;
      setVersions(data || []);
    } catch (error) {
      console.error("Error loading versions:", error);
      toast({
        title: "Error",
        description: "Failed to load version history",
        variant: "destructive",
      });
    } finally {
      setIsLoadingVersions(false);
    }
  };

  const handleRevertToVersion = async (version: DocumentVersion) => {
    if (!historyDoc) return;

    setIsReverting(true);
    try {
      // Get the current max version number
      const { data: versionData } = await supabase
        .from("document_versions")
        .select("version_number")
        .eq("document_id", historyDoc.id)
        .order("version_number", { ascending: false })
        .limit(1);

      const nextVersion = (versionData?.[0]?.version_number || 0) + 1;

      // Save current state before reverting
      await supabase.from("document_versions").insert({
        document_id: historyDoc.id,
        version_number: nextVersion,
        description: historyDoc.description,
        tags: historyDoc.tags,
        change_type: "pre_revert_backup",
      });

      // Apply the reverted version
      const { error } = await supabase
        .from("knowledge_documents")
        .update({
          description: version.description,
          tags: version.tags,
        })
        .eq("id", historyDoc.id);

      if (error) throw error;

      toast({
        title: "Reverted successfully",
        description: `Document restored to version ${version.version_number}`,
      });

      setHistoryDoc(null);
      loadDocuments();
    } catch (error) {
      console.error("Error reverting:", error);
      toast({
        title: "Revert failed",
        description: "Failed to restore version",
        variant: "destructive",
      });
    } finally {
      setIsReverting(false);
    }
  };

  const getDocStatus = (doc: KnowledgeDocument): string => {
    if (doc.processing_status === "processing" || processingDocIds.has(doc.id)) return "processing";
    if (doc.is_processed) return "processed";
    if (doc.processing_status === "error") return "error";
    return "pending";
  };

  const filteredDocuments = documents.filter((doc) => {
    // Text search filter
    const matchesSearch =
      doc.file_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    // Status filter
    const matchesStatus =
      statusFilter.size === 0 || statusFilter.has(getDocStatus(doc));

    // Tags filter
    const matchesTags =
      selectedTags.size === 0 || doc.tags.some((tag) => selectedTags.has(tag));

    return matchesSearch && matchesStatus && matchesTags;
  });

  const toggleStatusFilter = (status: string) => {
    setStatusFilter((prev) => {
      const next = new Set(prev);
      if (next.has(status)) {
        next.delete(status);
      } else {
        next.add(status);
      }
      return next;
    });
  };

  const toggleTagFilter = (tag: string) => {
    setSelectedTags((prev) => {
      const next = new Set(prev);
      if (next.has(tag)) {
        next.delete(tag);
      } else {
        next.add(tag);
      }
      return next;
    });
  };

  const clearFilters = () => {
    setStatusFilter(new Set());
    setSelectedTags(new Set());
    setSearchQuery("");
  };

  const hasActiveFilters = statusFilter.size > 0 || selectedTags.size > 0;

  // Bulk selection helpers
  const toggleDocSelection = (docId: string) => {
    setSelectedDocIds((prev) => {
      const next = new Set(prev);
      if (next.has(docId)) {
        next.delete(docId);
      } else {
        next.add(docId);
      }
      return next;
    });
  };

  const selectAllFiltered = () => {
    setSelectedDocIds(new Set(filteredDocuments.map((d) => d.id)));
  };

  const clearSelection = () => {
    setSelectedDocIds(new Set());
  };

  const isAllSelected = filteredDocuments.length > 0 && filteredDocuments.every((d) => selectedDocIds.has(d.id));
  const isSomeSelected = selectedDocIds.size > 0 && !isAllSelected;

  // Bulk actions
  const handleBulkProcess = async () => {
    const docsToProcess = documents.filter(
      (d) => selectedDocIds.has(d.id) && !d.is_processed && d.processing_status !== "processing"
    );

    if (docsToProcess.length === 0) {
      toast({
        title: "No documents to process",
        description: "Selected documents are already processed or processing",
      });
      return;
    }

    toast({
      title: "Processing started",
      description: `Processing ${docsToProcess.length} document(s)...`,
    });

    const batchSize = 3;
    for (let i = 0; i < docsToProcess.length; i += batchSize) {
      const batch = docsToProcess.slice(i, i + batchSize);
      await Promise.all(batch.map((doc) => handleParseDocument(doc)));
    }

    clearSelection();
  };

  const handleBulkDelete = async () => {
    if (selectedDocIds.size === 0) return;

    setIsBulkDeleting(true);
    const docsToDelete = documents.filter((d) => selectedDocIds.has(d.id));
    let successCount = 0;
    let errorCount = 0;

    for (const doc of docsToDelete) {
      try {
        await supabase.storage.from("knowledge-base").remove([doc.file_path]);
        await supabase.from("knowledge_documents").delete().eq("id", doc.id);
        successCount++;
      } catch (error) {
        console.error("Error deleting document:", error);
        errorCount++;
      }
    }

    setIsBulkDeleting(false);

    if (successCount > 0) {
      toast({
        title: "Documents deleted",
        description: `${successCount} document${successCount > 1 ? "s" : ""} deleted${
          errorCount > 0 ? `, ${errorCount} failed` : ""
        }`,
      });
      clearSelection();
      loadDocuments();
    } else {
      toast({
        title: "Delete failed",
        description: "Failed to delete documents",
        variant: "destructive",
      });
    }
  };

  const handleBulkAddTags = async () => {
    if (selectedDocIds.size === 0 || !bulkTagsInput.trim()) return;

    setIsBulkTagging(true);
    const newTags = bulkTagsInput
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const docsToUpdate = documents.filter((d) => selectedDocIds.has(d.id));
    let successCount = 0;

    for (const doc of docsToUpdate) {
      try {
        const mergedTags = Array.from(new Set([...doc.tags, ...newTags]));
        await supabase
          .from("knowledge_documents")
          .update({ tags: mergedTags })
          .eq("id", doc.id);
        successCount++;
      } catch (error) {
        console.error("Error updating tags:", error);
      }
    }

    setIsBulkTagging(false);
    setBulkTagDialogOpen(false);
    setBulkTagsInput("");

    if (successCount > 0) {
      toast({
        title: "Tags added",
        description: `Added tags to ${successCount} document${successCount > 1 ? "s" : ""}`,
      });
      clearSelection();
      loadDocuments();
    }
  };

  const totalSize = documents.reduce((acc, doc) => acc + doc.file_size, 0);

  if (isLoading) {
    return (
      <div className="container mx-auto p-8 space-y-8">
        <div className="space-y-2">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-5 w-96" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Knowledge Base</h1>
          <p className="text-muted-foreground mt-1">
            Upload documents and other knowledge sources as proprietary context for AI
          </p>
        </div>
        <Dialog open={uploadDialogOpen} onOpenChange={(open) => !open && handleCloseDialog()}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Upload Documents
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Upload Documents</DialogTitle>
              <DialogDescription>
                Add documents to your knowledge base. You can upload multiple files at once.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              {/* File picker */}
              <div className="flex items-center justify-center w-full">
                <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                  <div className="flex flex-col items-center justify-center py-4">
                    <Upload className="h-6 w-6 text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">
                      Click to select files or drag and drop
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Max 20MB per file • 10 files max
                    </p>
                  </div>
                  <input
                    type="file"
                    className="hidden"
                    onChange={handleFileSelect}
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.md,.json"
                    multiple
                    disabled={isUploading}
                  />
                </label>
              </div>

              {/* Selected files list */}
              {selectedFiles.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>{selectedFiles.length} file{selectedFiles.length > 1 ? "s" : ""} selected</Label>
                    {selectedFiles.some((f) => f.status === "success") && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs"
                        onClick={clearCompletedFiles}
                      >
                        Clear completed
                      </Button>
                    )}
                  </div>
                  <ScrollArea className="h-[160px] rounded-md border">
                    <div className="p-2 space-y-2">
                      {selectedFiles.map((fileState, index) => {
                        const FileIcon = getFileIcon(fileState.file.type);
                        return (
                          <div
                            key={`${fileState.file.name}-${index}`}
                            className="flex items-center gap-2 p-2 bg-muted/50 rounded-md"
                          >
                            <div className="p-1.5 rounded bg-background">
                              <FileIcon className="h-4 w-4 text-primary" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">
                                {fileState.file.name}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {formatFileSize(fileState.file.size)}
                              </p>
                            </div>
                            {fileState.status === "pending" && !isUploading && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 shrink-0"
                                onClick={() => removeFile(index)}
                              >
                                <X className="h-3.5 w-3.5" />
                              </Button>
                            )}
                            {fileState.status === "uploading" && (
                              <Loader2 className="h-4 w-4 animate-spin text-primary shrink-0" />
                            )}
                            {fileState.status === "success" && (
                              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                            )}
                            {fileState.status === "error" && (
                              <AlertCircle className="h-4 w-4 text-destructive shrink-0" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </ScrollArea>
                </div>
              )}

              {/* Progress bar */}
              {isUploading && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Uploading...</span>
                    <span className="font-medium">{uploadProgress}%</span>
                  </div>
                  <Progress value={uploadProgress} className="h-2" />
                </div>
              )}

              {/* Tags input */}
              <div className="space-y-2">
                <Label htmlFor="tags">Tags for all files (optional)</Label>
                <Input
                  id="tags"
                  placeholder="sales, onboarding, product (comma-separated)"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  disabled={isUploading}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={handleCloseDialog} disabled={isUploading}>
                {selectedFiles.every((f) => f.status === "success") ? "Done" : "Cancel"}
              </Button>
              <Button
                onClick={handleUpload}
                disabled={
                  selectedFiles.length === 0 ||
                  isUploading ||
                  selectedFiles.every((f) => f.status === "success")
                }
              >
                {isUploading
                  ? "Uploading..."
                  : `Upload ${selectedFiles.filter((f) => f.status === "pending").length} file${
                      selectedFiles.filter((f) => f.status === "pending").length !== 1 ? "s" : ""
                    }`}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-primary/10">
              <FileText className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{documents.length}</p>
              <p className="text-sm text-muted-foreground">Documents</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-chart-2/10">
              <HardDrive className="h-5 w-5 text-chart-2" />
            </div>
            <div>
              <p className="text-2xl font-bold">{formatFileSize(totalSize)}</p>
              <p className="text-sm text-muted-foreground">Total Size</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-chart-3/10">
              <Brain className="h-5 w-5 text-chart-3" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {documents.filter((d) => d.is_processed).length}
              </p>
              <p className="text-sm text-muted-foreground">Processed for AI</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upload Drop Zone */}
      <Card
        className={`border-2 border-dashed transition-colors ${
          isDragging ? "border-primary bg-primary/5" : "border-border"
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <div className="p-4 rounded-full bg-muted mb-4">
            <Upload className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-1">Drop files here</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Drag and drop multiple files to upload them at once
          </p>
          <p className="text-xs text-muted-foreground">
            Supported: PDF, Word, Excel, CSV, TXT, Markdown, JSON (max 20MB per file)
          </p>
        </CardContent>
      </Card>

      {/* Search and Documents List */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Status Filter */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <Filter className="h-4 w-4" />
                Status
                {statusFilter.size > 0 && (
                  <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                    {statusFilter.size}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuLabel>Filter by status</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem
                checked={statusFilter.has("processed")}
                onCheckedChange={() => toggleStatusFilter("processed")}
              >
                <CheckCircle2 className="h-3.5 w-3.5 mr-2 text-emerald-600" />
                Processed
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={statusFilter.has("pending")}
                onCheckedChange={() => toggleStatusFilter("pending")}
              >
                <Sparkles className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                Pending
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={statusFilter.has("processing")}
                onCheckedChange={() => toggleStatusFilter("processing")}
              >
                <Loader2 className="h-3.5 w-3.5 mr-2 text-primary" />
                Processing
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={statusFilter.has("error")}
                onCheckedChange={() => toggleStatusFilter("error")}
              >
                <AlertCircle className="h-3.5 w-3.5 mr-2 text-destructive" />
                Error
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Tags Filter */}
          {allTags.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <Tag className="h-4 w-4" />
                  Tags
                  {selectedTags.size > 0 && (
                    <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                      {selectedTags.size}
                    </Badge>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="max-h-[300px] overflow-auto">
                <DropdownMenuLabel>Filter by tag</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {allTags.map((tag) => (
                  <DropdownMenuCheckboxItem
                    key={tag}
                    checked={selectedTags.has(tag)}
                    onCheckedChange={() => toggleTagFilter(tag)}
                  >
                    {tag}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* Clear filters */}
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1 text-muted-foreground">
              <X className="h-3.5 w-3.5" />
              Clear filters
            </Button>
          )}

          {documents.some((d) => !d.is_processed && d.processing_status !== "processing") && (
            <Button
              variant="outline"
              size="sm"
              className="gap-2 ml-auto"
              onClick={handleProcessAll}
            >
              <Sparkles className="h-4 w-4" />
              Process All
            </Button>
          )}
        </div>

        {/* Active filter badges */}
        {hasActiveFilters && (
          <div className="flex flex-wrap gap-2">
            {Array.from(statusFilter).map((status) => (
              <Badge
                key={status}
                variant="outline"
                className="gap-1 cursor-pointer hover:bg-muted"
                onClick={() => toggleStatusFilter(status)}
              >
                {status === "processed" && <CheckCircle2 className="h-3 w-3 text-emerald-600" />}
                {status === "pending" && <Sparkles className="h-3 w-3" />}
                {status === "processing" && <Loader2 className="h-3 w-3" />}
                {status === "error" && <AlertCircle className="h-3 w-3 text-destructive" />}
                {status.charAt(0).toUpperCase() + status.slice(1)}
                <X className="h-3 w-3 ml-1" />
              </Badge>
            ))}
            {Array.from(selectedTags).map((tag) => (
              <Badge
                key={tag}
                variant="outline"
                className="gap-1 cursor-pointer hover:bg-muted"
                onClick={() => toggleTagFilter(tag)}
              >
                <Tag className="h-3 w-3" />
                {tag}
                <X className="h-3 w-3 ml-1" />
              </Badge>
            ))}
          </div>
        )}

        {/* Bulk action bar */}
        {selectedDocIds.size > 0 && (
          <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg border">
            <div className="flex items-center gap-2">
              <Checkbox
                checked={isAllSelected}
                onCheckedChange={(checked) => {
                  if (checked) {
                    selectAllFiltered();
                  } else {
                    clearSelection();
                  }
                }}
              />
              <span className="text-sm font-medium">
                {selectedDocIds.size} selected
              </span>
            </div>
            <div className="h-4 w-px bg-border" />
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={handleBulkProcess}
              disabled={isBulkDeleting || isBulkTagging}
            >
              <Sparkles className="h-4 w-4" />
              Process
            </Button>
            <Dialog open={bulkTagDialogOpen} onOpenChange={setBulkTagDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2"
                  disabled={isBulkDeleting || isBulkTagging}
                >
                  <Tag className="h-4 w-4" />
                  Add Tags
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-sm">
                <DialogHeader>
                  <DialogTitle>Add Tags to {selectedDocIds.size} Document{selectedDocIds.size > 1 ? "s" : ""}</DialogTitle>
                  <DialogDescription>
                    Tags will be added to all selected documents
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="bulk-tags">Tags</Label>
                    <Input
                      id="bulk-tags"
                      placeholder="sales, onboarding, product (comma-separated)"
                      value={bulkTagsInput}
                      onChange={(e) => setBulkTagsInput(e.target.value)}
                    />
                    {bulkTagsInput && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {bulkTagsInput
                          .split(",")
                          .map((t) => t.trim())
                          .filter((t) => t.length > 0)
                          .map((tag, i) => (
                            <Badge key={i} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                      </div>
                    )}
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setBulkTagDialogOpen(false)} disabled={isBulkTagging}>
                    Cancel
                  </Button>
                  <Button onClick={handleBulkAddTags} disabled={isBulkTagging || !bulkTagsInput.trim()}>
                    {isBulkTagging ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Adding...
                      </>
                    ) : (
                      "Add Tags"
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 text-destructive hover:text-destructive"
                  disabled={isBulkDeleting || isBulkTagging}
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete {selectedDocIds.size} document{selectedDocIds.size > 1 ? "s" : ""}?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete the selected documents from your knowledge base. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleBulkDelete}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    {isBulkDeleting ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Deleting...
                      </>
                    ) : (
                      "Delete"
                    )}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearSelection}
              className="ml-auto"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}

        {filteredDocuments.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <FolderOpen className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-1">
                {documents.length === 0 ? "No documents yet" : "No matching documents"}
              </h3>
              <p className="text-sm text-muted-foreground">
                {documents.length === 0
                  ? "Upload your first document to get started"
                  : hasActiveFilters
                  ? "Try adjusting or clearing your filters"
                  : "Try adjusting your search query"}
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Select all row */}
            {filteredDocuments.length > 0 && selectedDocIds.size === 0 && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Checkbox
                  checked={false}
                  onCheckedChange={() => selectAllFiltered()}
                />
                <span>Select all {filteredDocuments.length} document{filteredDocuments.length > 1 ? "s" : ""}</span>
              </div>
            )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDocuments.map((doc) => {
              const FileIcon = getFileIcon(doc.file_type);
              const isSelected = selectedDocIds.has(doc.id);
              return (
                <Card 
                  key={doc.id} 
                  className={`group hover:shadow-md transition-shadow ${isSelected ? "ring-2 ring-primary" : ""}`}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start gap-3">
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => toggleDocSelection(doc.id)}
                        className="mt-1 shrink-0"
                      />
                      <div className="p-2 rounded-lg bg-muted shrink-0">
                        <FileIcon className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-sm font-medium truncate">
                          {doc.file_name}
                        </CardTitle>
                        <CardDescription className="text-xs mt-1">
                          {formatFileSize(doc.file_size)}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0 space-y-3">
                    {/* Processing status badge */}
                    {doc.processing_status === "processing" || processingDocIds.has(doc.id) ? (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        Processing...
                      </div>
                    ) : doc.is_processed ? (
                      <div className="flex items-center gap-2 text-xs text-emerald-600">
                        <CheckCircle2 className="h-3 w-3" />
                        Ready for AI
                      </div>
                    ) : doc.processing_status === "error" ? (
                      <div className="flex items-center gap-2 text-xs text-destructive">
                        <AlertCircle className="h-3 w-3" />
                        {doc.processing_error || "Processing failed"}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Sparkles className="h-3 w-3" />
                        Pending processing
                      </div>
                    )}

                    {doc.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {doc.description}
                      </p>
                    )}
                    {doc.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {doc.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {format(new Date(doc.created_at), "MMM d, yyyy")}
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {/* Process button */}
                        {!doc.is_processed && !processingDocIds.has(doc.id) && doc.processing_status !== "processing" && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => handleParseDocument(doc)}
                            title="Process for AI"
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                          </Button>
                        )}
                        {/* Preview button */}
                        {doc.is_processed && doc.extracted_content && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => setPreviewDoc(doc)}
                            title="View extracted content"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                        )}
                        {/* Edit button */}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => openEditDialog(doc)}
                          title="Edit metadata"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        {/* History button */}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => loadVersionHistory(doc)}
                          title="View version history"
                        >
                          <History className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => handleDownload(doc)}
                        >
                          <Download className="h-3.5 w-3.5" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete document?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently delete "{doc.file_name}" from your knowledge
                                base. This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDelete(doc)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          </>
        )}
      </div>

      {/* Preview Dialog */}
      <Dialog open={!!previewDoc} onOpenChange={(open) => !open && setPreviewDoc(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              {previewDoc?.file_name}
            </DialogTitle>
            <DialogDescription>
              Extracted content ready for AI context
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="h-[60vh] rounded-md border p-4">
            <pre className="text-sm whitespace-pre-wrap font-mono">
              {previewDoc?.extracted_content || "No content extracted"}
            </pre>
          </ScrollArea>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPreviewDoc(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Metadata Dialog */}
      <Dialog open={!!editingDoc} onOpenChange={(open) => !open && setEditingDoc(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Pencil className="h-5 w-5" />
              Edit Document
            </DialogTitle>
            <DialogDescription>
              Update description and tags for "{editingDoc?.file_name}"
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                placeholder="Brief description of this document..."
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-tags">Tags</Label>
              <Input
                id="edit-tags"
                placeholder="sales, onboarding, product (comma-separated)"
                value={editTagsInput}
                onChange={(e) => setEditTagsInput(e.target.value)}
              />
              {editTagsInput && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {editTagsInput
                    .split(",")
                    .map((t) => t.trim())
                    .filter((t) => t.length > 0)
                    .map((tag, i) => (
                      <Badge key={i} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingDoc(null)} disabled={isSavingEdit}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit} disabled={isSavingEdit}>
              {isSavingEdit ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Version History Dialog */}
      <Dialog open={!!historyDoc} onOpenChange={(open) => !open && setHistoryDoc(null)}>
        <DialogContent className="max-w-lg max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              Version History
            </DialogTitle>
            <DialogDescription>
              {historyDoc?.file_name} - View and restore previous versions
            </DialogDescription>
          </DialogHeader>
          {isLoadingVersions ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : versions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <History className="h-10 w-10 text-muted-foreground mb-3" />
              <p className="text-sm text-muted-foreground">No version history yet</p>
              <p className="text-xs text-muted-foreground mt-1">
                Versions are created when you edit document metadata
              </p>
            </div>
          ) : (
            <ScrollArea className="h-[400px] pr-4">
              <div className="space-y-3">
                {/* Current version indicator */}
                <div className="p-3 rounded-lg border bg-primary/5 border-primary/20">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="default" className="text-xs">Current</Badge>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {historyDoc && format(new Date(historyDoc.updated_at), "MMM d, yyyy h:mm a")}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {historyDoc?.description || "No description"}
                  </p>
                  {historyDoc && historyDoc.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {historyDoc.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                {/* Previous versions */}
                {versions.map((version) => (
                  <div key={version.id} className="p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          v{version.version_number}
                        </Badge>
                        <span className="text-xs text-muted-foreground capitalize">
                          {version.change_type.replace(/_/g, " ")}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(version.created_at), "MMM d, yyyy h:mm a")}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {version.description || "No description"}
                    </p>
                    {version.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {version.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mt-2 gap-1.5 h-7 text-xs"
                      onClick={() => handleRevertToVersion(version)}
                      disabled={isReverting}
                    >
                      {isReverting ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <RotateCcw className="h-3 w-3" />
                      )}
                      Restore this version
                    </Button>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setHistoryDoc(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
