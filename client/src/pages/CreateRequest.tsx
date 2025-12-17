import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";
import {
  ArrowLeft,
  Video,
  Image,
  AudioLines,
  FileText,
  DollarSign,
  Hash,
  Calendar,
  X,
  Plus,
  Info,
  Calculator,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const dataTypes = [
  { value: "video", label: "Video", icon: Video, description: "Video clips and recordings" },
  { value: "photo", label: "Photo", icon: Image, description: "Images and photographs" },
  { value: "audio", label: "Audio", icon: AudioLines, description: "Audio recordings and sounds" },
  { value: "text", label: "Text", icon: FileText, description: "Text documents and transcripts" },
];

export default function CreateRequest() {
  const [, navigate] = useLocation();
  const { isAuthenticated, loading: authLoading } = useAuth();

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dataType, setDataType] = useState<string>("");
  const [quantityNeeded, setQuantityNeeded] = useState<number>(100);
  const [bountyPerItem, setBountyPerItem] = useState<string>("0.50");
  const [formatRequirements, setFormatRequirements] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [deadline, setDeadline] = useState("");

  // Calculated values
  const totalBounty = (quantityNeeded * parseFloat(bountyPerItem || "0")).toFixed(2);
  const commission = (parseFloat(totalBounty) * 0.1).toFixed(2);
  const totalCost = (parseFloat(totalBounty) + parseFloat(commission)).toFixed(2);

  const createMutation = trpc.requests.create.useMutation({
    onSuccess: (data) => {
      toast.success("Request created successfully!");
      navigate(`/request/${data.id}`);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to create request");
    },
  });

  // Redirect to login if not authenticated (after loading completes)
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      window.location.href = getLoginUrl();
    }
  }, [authLoading, isAuthenticated]);

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title || !dataType || !quantityNeeded || !bountyPerItem) {
      toast.error("Please fill in all required fields");
      return;
    }

    createMutation.mutate({
      title,
      description: description || undefined,
      dataType: dataType as "video" | "photo" | "audio" | "text",
      quantityNeeded,
      bountyPerItem,
      formatRequirements: formatRequirements || undefined,
      tags: tags.length > 0 ? JSON.stringify(tags) : undefined,
      deadline: deadline ? new Date(deadline) : undefined,
    });
  };

  // Show loading while checking auth
  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Don't render form if not authenticated (will redirect)
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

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
          Back to Home
        </Button>

        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="font-display font-bold text-3xl text-foreground mb-2">
              Create a Data Request
            </h1>
            <p className="text-muted-foreground">
              Post your data bounty and let fishers help you collect the training data you need.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Main Form */}
              <div className="lg:col-span-2 space-y-6">
                {/* Basic Info */}
                <Card>
                  <CardHeader>
                    <CardTitle>Basic Information</CardTitle>
                    <CardDescription>
                      Describe what kind of data you're looking for
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">Title *</Label>
                      <Input
                        id="title"
                        placeholder="e.g., 1,000 Images of People Dancing"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        placeholder="Provide more details about the data you need..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={4}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Data Type *</Label>
                      <div className="grid grid-cols-2 gap-3">
                        {dataTypes.map((type) => {
                          const Icon = type.icon;
                          const isSelected = dataType === type.value;
                          return (
                            <button
                              key={type.value}
                              type="button"
                              onClick={() => setDataType(type.value)}
                              className={cn(
                                "flex items-start gap-3 p-4 rounded-xl border-2 transition-all text-left",
                                isSelected
                                  ? "border-primary bg-primary/5"
                                  : "border-border hover:border-primary/50"
                              )}
                            >
                              <div className={cn(
                                "p-2 rounded-lg",
                                isSelected ? "bg-primary/10" : "bg-muted"
                              )}>
                                <Icon className={cn(
                                  "w-5 h-5",
                                  isSelected ? "text-primary" : "text-muted-foreground"
                                )} />
                              </div>
                              <div>
                                <p className={cn(
                                  "font-medium",
                                  isSelected ? "text-primary" : "text-foreground"
                                )}>
                                  {type.label}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {type.description}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Bounty Settings */}
                <Card>
                  <CardHeader>
                    <CardTitle>Bounty Settings</CardTitle>
                    <CardDescription>
                      Set the quantity and price for your data request
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="quantity">Quantity Needed *</Label>
                        <div className="relative">
                          <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input
                            id="quantity"
                            type="number"
                            min={1}
                            placeholder="100"
                            value={quantityNeeded}
                            onChange={(e) => setQuantityNeeded(parseInt(e.target.value) || 0)}
                            className="pl-10"
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="bounty">Bounty per Item ($) *</Label>
                        <div className="relative">
                          <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input
                            id="bounty"
                            type="number"
                            min={0.01}
                            step={0.01}
                            placeholder="0.50"
                            value={bountyPerItem}
                            onChange={(e) => setBountyPerItem(e.target.value)}
                            className="pl-10"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="deadline">Deadline (Optional)</Label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="deadline"
                          type="date"
                          value={deadline}
                          onChange={(e) => setDeadline(e.target.value)}
                          className="pl-10"
                          min={new Date().toISOString().split("T")[0]}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Requirements */}
                <Card>
                  <CardHeader>
                    <CardTitle>Requirements & Tags</CardTitle>
                    <CardDescription>
                      Specify format requirements and add tags for discoverability
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="format">Format Requirements</Label>
                      <Textarea
                        id="format"
                        placeholder="e.g., Minimum 1080p resolution, MP4 format, 10-30 seconds duration..."
                        value={formatRequirements}
                        onChange={(e) => setFormatRequirements(e.target.value)}
                        rows={3}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Tags</Label>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Add a tag..."
                          value={tagInput}
                          onChange={(e) => setTagInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleAddTag();
                            }
                          }}
                        />
                        <Button type="button" variant="outline" onClick={handleAddTag}>
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                      {tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {tags.map((tag) => (
                            <Badge key={tag} variant="secondary" className="gap-1">
                              {tag}
                              <button
                                type="button"
                                onClick={() => handleRemoveTag(tag)}
                                className="hover:text-destructive"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar - Cost Summary */}
              <div className="lg:col-span-1">
                <div className="sticky top-24">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Calculator className="w-5 h-5" />
                        Cost Summary
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Quantity</span>
                          <span className="font-medium">{quantityNeeded} items</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Per Item</span>
                          <span className="font-medium">${bountyPerItem}</span>
                        </div>
                        <Separator />
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Total Bounty</span>
                          <span className="font-medium">${totalBounty}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Platform Fee (10%)</span>
                          <span className="font-medium">${commission}</span>
                        </div>
                        <Separator />
                        <div className="flex justify-between">
                          <span className="font-medium">Total Cost</span>
                          <span className="font-display font-bold text-xl gradient-text">
                            ${totalCost}
                          </span>
                        </div>
                      </div>

                      <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground">
                        <div className="flex gap-2">
                          <Info className="w-4 h-4 shrink-0 mt-0.5" />
                          <p>
                            Fishers receive 90% of the bounty. The platform takes a 10%
                            commission to facilitate transactions.
                          </p>
                        </div>
                      </div>

                      <Button
                        type="submit"
                        className="w-full"
                        size="lg"
                        disabled={createMutation.isPending || !title || !dataType}
                      >
                        {createMutation.isPending ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Creating...
                          </>
                        ) : (
                          "Post Request"
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
