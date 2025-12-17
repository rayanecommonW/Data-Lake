import { useState } from "react";
import { useLocation } from "wouter";
import { Header } from "@/components/Header";
import { RequestCard, DataType } from "@/components/RequestCard";
import { BentoGrid } from "@/components/BentoGrid";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import {
  Search,
  Waves,
  Fish,
  Video,
  Image,
  AudioLines,
  FileText,
  SlidersHorizontal,
  ArrowUpDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

const dataTypeFilters: { value: DataType | "all"; label: string; icon: typeof Video }[] = [
  { value: "all", label: "All Types", icon: Waves },
  { value: "video", label: "Video", icon: Video },
  { value: "photo", label: "Photo", icon: Image },
  { value: "audio", label: "Audio", icon: AudioLines },
  { value: "text", label: "Text", icon: FileText },
];

const statusFilters = [
  { value: "all", label: "All Status" },
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In Progress" },
  { value: "fulfilled", label: "Fulfilled" },
];

export default function Marketplace() {
  const [, navigate] = useLocation();
  const { isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<DataType | "all">("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("open");
  const [sortBy, setSortBy] = useState<string>("newest");

  const { data: requests, isLoading } = trpc.requests.list.useQuery({
    dataType: selectedType === "all" ? undefined : selectedType,
    search: searchQuery || undefined,
    status: selectedStatus === "all" ? undefined : selectedStatus as any,
  });

  // Sort requests based on selection
  const sortedRequests = requests ? [...requests].sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case "oldest":
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      case "bounty_high":
        return parseFloat(b.totalBounty) - parseFloat(a.totalBounty);
      case "bounty_low":
        return parseFloat(a.totalBounty) - parseFloat(b.totalBounty);
      case "quantity":
        return (b.quantityNeeded - b.quantityFulfilled) - (a.quantityNeeded - a.quantityFulfilled);
      default:
        return 0;
    }
  }) : [];

  const handleFishThis = (requestId: number) => {
    if (!isAuthenticated) {
      window.location.href = getLoginUrl();
      return;
    }
    navigate(`/request/${requestId}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="container py-8">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-xl bg-primary/10">
              <Fish className="w-6 h-6 text-primary" />
            </div>
            <h1 className="font-display font-bold text-3xl text-foreground">
              Marketplace
            </h1>
          </div>
          <p className="text-muted-foreground max-w-2xl">
            Browse all data bounties posted by requesters. Find opportunities to earn by 
            providing the training data they need.
          </p>
        </div>

        {/* Filters Section */}
        <div className="bg-card border border-border rounded-2xl p-4 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search bounties..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Data Type Filter */}
            <Tabs
              value={selectedType}
              onValueChange={(v) => setSelectedType(v as DataType | "all")}
              className="w-full lg:w-auto"
            >
              <TabsList className="w-full lg:w-auto">
                {dataTypeFilters.map((filter) => {
                  const Icon = filter.icon;
                  return (
                    <TabsTrigger key={filter.value} value={filter.value} className="gap-1.5">
                      <Icon className="w-4 h-4" />
                      <span className="hidden sm:inline">{filter.label}</span>
                    </TabsTrigger>
                  );
                })}
              </TabsList>
            </Tabs>
          </div>

          {/* Second Row - Status & Sort */}
          <div className="flex flex-col sm:flex-row gap-4 mt-4">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-muted-foreground" />
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  {statusFilters.map((filter) => (
                    <SelectItem key={filter.value} value={filter.value}>
                      {filter.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <ArrowUpDown className="w-4 h-4 text-muted-foreground" />
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="oldest">Oldest First</SelectItem>
                  <SelectItem value="bounty_high">Highest Bounty</SelectItem>
                  <SelectItem value="bounty_low">Lowest Bounty</SelectItem>
                  <SelectItem value="quantity">Most Needed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1" />

            <Badge variant="outline" className="gap-1.5 self-center">
              <Fish className="w-3.5 h-3.5" />
              {sortedRequests.length} Bounties
            </Badge>
          </div>
        </div>

        {/* Results Grid */}
        {isLoading ? (
          <BentoGrid>
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="bg-card border border-border rounded-2xl p-5 animate-pulse"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-muted rounded-xl" />
                  <div className="w-16 h-6 bg-muted rounded-full" />
                </div>
                <div className="h-6 bg-muted rounded mb-2 w-3/4" />
                <div className="h-4 bg-muted rounded mb-4 w-full" />
                <div className="h-2 bg-muted rounded-full mb-4" />
                <div className="h-10 bg-muted rounded-lg" />
              </div>
            ))}
          </BentoGrid>
        ) : sortedRequests.length > 0 ? (
          <BentoGrid>
            {sortedRequests.map((request, index) => (
              <RequestCard
                key={request.id}
                id={request.id}
                title={request.title}
                description={request.description || undefined}
                dataType={request.dataType as DataType}
                quantityNeeded={request.quantityNeeded}
                quantityFulfilled={request.quantityFulfilled}
                bountyPerItem={request.bountyPerItem}
                totalBounty={request.totalBounty}
                deadline={request.deadline}
                status={request.status}
                tags={request.tags ? JSON.parse(request.tags) : undefined}
                size={index < 2 ? "large" : "default"}
                onClick={() => navigate(`/request/${request.id}`)}
                onFishThis={() => handleFishThis(request.id)}
              />
            ))}
          </BentoGrid>
        ) : (
          <EmptyState
            icon={Waves}
            title="No bounties found"
            description={
              searchQuery || selectedType !== "all" || selectedStatus !== "all"
                ? "Try adjusting your filters to find more bounties"
                : "No bounties have been posted yet. Be the first to create one!"
            }
            action={
              isAuthenticated
                ? { label: "Post a Bounty", onClick: () => navigate("/create") }
                : { label: "Sign In to Post", onClick: () => window.location.href = getLoginUrl() }
            }
          />
        )}

        {/* CTA for non-authenticated users */}
        {!isAuthenticated && sortedRequests.length > 0 && (
          <div className="mt-12 text-center">
            <div className="inline-block bg-card border border-border rounded-2xl p-8 max-w-md">
              <Fish className="w-12 h-12 text-primary mx-auto mb-4" />
              <h3 className="font-display font-semibold text-xl mb-2">
                Ready to start fishing?
              </h3>
              <p className="text-muted-foreground text-sm mb-6">
                Sign in to submit data and earn bounties, or post your own data requests.
              </p>
              <Button asChild size="lg">
                <a href={getLoginUrl()}>Sign In to Get Started</a>
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-border py-8 mt-12">
        <div className="container">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Fish className="w-5 h-5 text-primary" />
              <span className="font-display font-semibold">Data Lake</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 Data Lake. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
