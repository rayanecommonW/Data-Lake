import { useState, useRef } from "react";
import { useLocation, useParams } from "wouter";
import { Header } from "@/components/Header";
import { DataTypeBadge } from "@/components/DataTypeIcon";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";
import {
  ArrowLeft,
  Clock,
  DollarSign,
  Users,
  Calendar,
  Upload,
  FileText,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Fish,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { DataType } from "@/components/RequestCard";

const statusConfig = {
  pending: { icon: Clock, color: "text-yellow-500", bg: "bg-yellow-500/10", label: "Pending" },
  approved: { icon: CheckCircle2, color: "text-green-500", bg: "bg-green-500/10", label: "Approved" },
  rejected: { icon: XCircle, color: "text-red-500", bg: "bg-red-500/10", label: "Rejected" },
  revision_needed: { icon: AlertCircle, color: "text-orange-500", bg: "bg-orange-500/10", label: "Needs Revision" },
};

export default function RequestDetail() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadNotes, setUploadNotes] = useState("");
  const [uploading, setUploading] = useState(false);

  const requestId = parseInt(params.id || "0");

  const { data: request, isLoading, refetch } = trpc.requests.getById.useQuery(
    { id: requestId },
    { enabled: requestId > 0 }
  );

  const { data: uploads, refetch: refetchUploads } = trpc.uploads.list.useQuery(
    { requestId },
    { enabled: requestId > 0 }
  );

  const uploadMutation = trpc.uploads.create.useMutation({
    onSuccess: () => {
      toast.success("Upload submitted successfully!");
      setUploadDialogOpen(false);
      setSelectedFile(null);
      setUploadNotes("");
      refetch();
      refetchUploads();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to submit upload");
    },
  });

  const reviewMutation = trpc.uploads.review.useMutation({
    onSuccess: () => {
      toast.success("Review submitted!");
      refetch();
      refetchUploads();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to submit review");
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !isAuthenticated) return;

    setUploading(true);
    try {
      // For demo purposes, we'll create a mock upload
      // In production, you'd upload to S3 first using storagePut
      const mockFileUrl = `https://storage.example.com/uploads/${Date.now()}-${selectedFile.name}`;
      const mockFileKey = `uploads/${Date.now()}-${selectedFile.name}`;

      await uploadMutation.mutateAsync({
        requestId,
        fileUrl: mockFileUrl,
        fileKey: mockFileKey,
        fileName: selectedFile.name,
        fileSize: selectedFile.size,
        mimeType: selectedFile.type,
        quantity: 1,
        notes: uploadNotes || undefined,
      });
    } finally {
      setUploading(false);
    }
  };

  const handleReview = (uploadId: number, status: "approved" | "rejected") => {
    reviewMutation.mutate({ id: uploadId, status });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-muted rounded w-1/4" />
            <div className="h-64 bg-muted rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container py-8">
          <EmptyState
            icon={Fish}
            title="Request not found"
            description="This request may have been removed or doesn't exist"
            action={{ label: "Back to The Lake", onClick: () => navigate("/") }}
          />
        </div>
      </div>
    );
  }

  const progress = Math.round((request.quantityFulfilled / request.quantityNeeded) * 100);
  const remaining = request.quantityNeeded - request.quantityFulfilled;
  const isOwner = user?.id === request.requesterId;

  const getInitials = (name?: string | null) => {
    if (!name) return "U";
    return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="container py-8">
        {/* Back button */}
        <Button
          variant="ghost"
          size="sm"
          className="mb-6 gap-2"
          onClick={() => navigate("/")}
        >
          <ArrowLeft className="w-4 h-4" />
          Back to The Lake
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Request Header */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <DataTypeBadge type={request.dataType as DataType} />
                  <Badge
                    variant={request.status === "open" ? "default" : "secondary"}
                    className={cn(
                      request.status === "fulfilled" && "bg-green-500/10 text-green-500",
                      request.status === "cancelled" && "bg-red-500/10 text-red-500"
                    )}
                  >
                    {request.status.replace("_", " ")}
                  </Badge>
                </div>

                <h1 className="font-display font-bold text-2xl md:text-3xl text-foreground mb-4">
                  {request.title}
                </h1>

                {request.description && (
                  <p className="text-muted-foreground mb-6">{request.description}</p>
                )}

                {/* Tags */}
                {request.tags && (
                  <div className="flex flex-wrap gap-2 mb-6">
                    {JSON.parse(request.tags).map((tag: string, i: number) => (
                      <Badge key={i} variant="outline">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}

                {/* Progress */}
                <div className="mb-6">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-medium">
                      {request.quantityFulfilled} / {request.quantityNeeded} ({progress}%)
                    </span>
                  </div>
                  <Progress value={progress} className="h-3" />
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-muted/50 rounded-xl">
                    <Users className="w-5 h-5 text-muted-foreground mb-2" />
                    <p className="text-2xl font-display font-bold">{remaining}</p>
                    <p className="text-sm text-muted-foreground">Items Needed</p>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-xl">
                    <DollarSign className="w-5 h-5 text-muted-foreground mb-2" />
                    <p className="text-2xl font-display font-bold">${request.bountyPerItem}</p>
                    <p className="text-sm text-muted-foreground">Per Item</p>
                  </div>
                  <div className="p-4 bg-primary/5 rounded-xl">
                    <DollarSign className="w-5 h-5 text-primary mb-2" />
                    <p className="text-2xl font-display font-bold gradient-text">${request.totalBounty}</p>
                    <p className="text-sm text-muted-foreground">Total Bounty</p>
                  </div>
                  {request.deadline && (
                    <div className="p-4 bg-muted/50 rounded-xl">
                      <Calendar className="w-5 h-5 text-muted-foreground mb-2" />
                      <p className="text-lg font-display font-bold">
                        {new Date(request.deadline).toLocaleDateString()}
                      </p>
                      <p className="text-sm text-muted-foreground">Deadline</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Format Requirements */}
            {request.formatRequirements && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Format Requirements
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground whitespace-pre-wrap">
                    {request.formatRequirements}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Uploads Section */}
            {(isOwner || uploads?.length) && (
              <Card>
                <CardHeader>
                  <CardTitle>Submissions</CardTitle>
                  <CardDescription>
                    {isOwner ? "Review submissions from fishers" : "All submissions for this request"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {uploads && uploads.length > 0 ? (
                    <div className="space-y-4">
                      {uploads.map((upload) => {
                        const status = statusConfig[upload.status as keyof typeof statusConfig];
                        const StatusIcon = status.icon;
                        return (
                          <div
                            key={upload.id}
                            className="flex items-center gap-4 p-4 border border-border rounded-xl"
                          >
                            <div className={cn("p-3 rounded-lg", status.bg)}>
                              <StatusIcon className={cn("w-5 h-5", status.color)} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium truncate">{upload.fileName || "Unnamed file"}</p>
                              <p className="text-sm text-muted-foreground">
                                {upload.quantity} items • {new Date(upload.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                            <Badge variant="outline" className={status.color}>
                              {status.label}
                            </Badge>
                            {isOwner && upload.status === "pending" && (
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-green-500 hover:text-green-600"
                                  onClick={() => handleReview(upload.id, "approved")}
                                  disabled={reviewMutation.isPending}
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-red-500 hover:text-red-600"
                                  onClick={() => handleReview(upload.id, "rejected")}
                                  disabled={reviewMutation.isPending}
                                >
                                  <XCircle className="w-4 h-4" />
                                </Button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <EmptyState
                      icon={Upload}
                      title="No submissions yet"
                      description="Be the first to submit data for this request"
                    />
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Requester Info */}
              <Card>
                <CardHeader>
                  <CardTitle>Posted by</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={request.requester?.avatarUrl || undefined} />
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {getInitials(request.requester?.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{request.requester?.name || "Anonymous"}</p>
                      <p className="text-sm text-muted-foreground">
                        Posted {new Date(request.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Action Card */}
              {!isOwner && request.status === "open" && (
                <Card className="border-primary/50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Fish className="w-5 h-5 text-primary" />
                      Fish This Request
                    </CardTitle>
                    <CardDescription>
                      Upload data to earn ${request.bountyPerItem} per item
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="p-4 bg-primary/5 rounded-xl">
                        <p className="text-sm text-muted-foreground mb-1">Your potential earnings</p>
                        <p className="text-2xl font-display font-bold gradient-text">
                          ${(parseFloat(request.bountyPerItem) * 0.9).toFixed(2)}
                          <span className="text-sm font-normal text-muted-foreground"> / item</span>
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          After 10% platform fee
                        </p>
                      </div>

                      <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
                        <DialogTrigger asChild>
                          <Button
                            className="w-full gap-2"
                            size="lg"
                            onClick={() => {
                              if (!isAuthenticated) {
                                window.location.href = getLoginUrl();
                                return;
                              }
                              setUploadDialogOpen(true);
                            }}
                          >
                            <Upload className="w-5 h-5" />
                            Upload Data
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Submit Data</DialogTitle>
                            <DialogDescription>
                              Upload your data to fulfill this request
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4 py-4">
                            <div className="space-y-2">
                              <Label>Select File</Label>
                              <input
                                ref={fileInputRef}
                                type="file"
                                onChange={handleFileSelect}
                                className="hidden"
                              />
                              <Button
                                variant="outline"
                                className="w-full h-24 border-dashed"
                                onClick={() => fileInputRef.current?.click()}
                              >
                                {selectedFile ? (
                                  <div className="text-center">
                                    <p className="font-medium">{selectedFile.name}</p>
                                    <p className="text-sm text-muted-foreground">
                                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                                    </p>
                                  </div>
                                ) : (
                                  <div className="text-center">
                                    <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                                    <p className="text-muted-foreground">Click to select file</p>
                                  </div>
                                )}
                              </Button>
                            </div>
                            <div className="space-y-2">
                              <Label>Notes (Optional)</Label>
                              <Textarea
                                placeholder="Add any notes about your submission..."
                                value={uploadNotes}
                                onChange={(e) => setUploadNotes(e.target.value)}
                              />
                            </div>
                            <Button
                              className="w-full"
                              onClick={handleUpload}
                              disabled={!selectedFile || uploading}
                            >
                              {uploading ? (
                                <>
                                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                  Uploading...
                                </>
                              ) : (
                                "Submit"
                              )}
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Owner Actions */}
              {isOwner && (
                <Card>
                  <CardHeader>
                    <CardTitle>Manage Request</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button variant="outline" className="w-full" onClick={() => navigate(`/edit/${request.id}`)}>
                      Edit Request
                    </Button>
                    {request.status === "open" && (
                      <Button variant="destructive" className="w-full">
                        Cancel Request
                      </Button>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
