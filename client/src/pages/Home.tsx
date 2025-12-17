import { useLocation } from "wouter";
import { Header } from "@/components/Header";
import { RequestCard, DataType } from "@/components/RequestCard";
import { BentoGrid } from "@/components/BentoGrid";
import { StatsCard } from "@/components/StatsCard";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import {
  Waves,
  Fish,
  TrendingUp,
  Users,
  Plus,
  ArrowRight,
  Sparkles,
  Video,
  Image,
  AudioLines,
  FileText,
  Filter,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function Home() {
  const [, navigate] = useLocation();
  const { isAuthenticated } = useAuth();

  // Fetch featured requests (latest open ones)
  const { data: requests, isLoading } = trpc.requests.list.useQuery({
    status: "open",
    limit: 6,
  });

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

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl" />

        <div className="container relative py-20 md:py-32">
          <div className="max-w-3xl">
            <Badge variant="outline" className="mb-6 gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              AI Training Data Marketplace
            </Badge>

            <h1 className="font-display font-bold text-4xl md:text-6xl lg:text-7xl text-foreground mb-6 leading-tight">
              The Lake
              <span className="block gradient-text">Where Data Flows</span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl">
              A marketplace connecting data requesters with fishers. Post your data
              bounties and let the community help you catch the training data you need.
            </p>

            <div className="flex flex-wrap gap-4">
              {isAuthenticated ? (
                <>
                  <Button size="lg" onClick={() => navigate("/create")} className="gap-2">
                    <Plus className="w-5 h-5" />
                    Post a Request
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={() => navigate("/marketplace")}
                    className="gap-2"
                  >
                    <Fish className="w-5 h-5" />
                    Browse Marketplace
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </>
              ) : (
                <>
                  <Button size="lg" asChild className="gap-2">
                    <a href={getLoginUrl()}>
                      <Plus className="w-5 h-5" />
                      Get Started
                    </a>
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={() => navigate("/marketplace")}
                    className="gap-2"
                  >
                    <Fish className="w-5 h-5" />
                    Browse Marketplace
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-y border-border bg-card/50">
        <div className="container py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatsCard
              title="Active Requests"
              value={requests?.length || 0}
              icon={Waves}
            />
            <StatsCard
              title="Total Bounties"
              value={`$${requests?.reduce((sum, r) => sum + parseFloat(r.totalBounty), 0).toLocaleString() || "0"}`}
              icon={TrendingUp}
              variant="primary"
            />
            <StatsCard
              title="Data Types"
              value={4}
              icon={Filter}
            />
            <StatsCard
              title="Active Fishers"
              value={128}
              icon={Users}
              variant="accent"
            />
          </div>
        </div>
      </section>

      {/* Data Types Section */}
      <section className="container py-16">
        <div className="text-center mb-12">
          <h2 className="font-display font-bold text-2xl md:text-3xl text-foreground mb-3">
            All Types of Training Data
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            From video clips to text documents, find or provide any type of data for AI training
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: Video, label: "Video", desc: "Clips & recordings", color: "text-blue-500", bg: "bg-blue-500/10" },
            { icon: Image, label: "Photo", desc: "Images & photos", color: "text-green-500", bg: "bg-green-500/10" },
            { icon: AudioLines, label: "Audio", desc: "Sound & voice", color: "text-purple-500", bg: "bg-purple-500/10" },
            { icon: FileText, label: "Text", desc: "Documents & text", color: "text-orange-500", bg: "bg-orange-500/10" },
          ].map((type) => {
            const Icon = type.icon;
            return (
              <button
                key={type.label}
                onClick={() => navigate(`/marketplace?type=${type.label.toLowerCase()}`)}
                className="p-6 bg-card border border-border rounded-2xl hover:border-primary/50 transition-all text-left group"
              >
                <div className={cn("p-3 rounded-xl w-fit mb-4", type.bg)}>
                  <Icon className={cn("w-6 h-6", type.color)} />
                </div>
                <h3 className="font-semibold text-foreground mb-1 group-hover:text-primary transition-colors">
                  {type.label}
                </h3>
                <p className="text-sm text-muted-foreground">{type.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Requests */}
      <section className="container py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-display font-bold text-2xl md:text-3xl text-foreground mb-2">
              Latest Bounties
            </h2>
            <p className="text-muted-foreground">
              Fresh opportunities waiting to be fulfilled
            </p>
          </div>
          <Button variant="outline" onClick={() => navigate("/marketplace")} className="gap-2">
            View All
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>

        {isLoading ? (
          <BentoGrid>
            {Array.from({ length: 6 }).map((_, i) => (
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
        ) : requests && requests.length > 0 ? (
          <BentoGrid>
            {requests.map((request, index) => (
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
            title="No bounties yet"
            description="Be the first to post a data request and start the marketplace"
            action={
              isAuthenticated
                ? { label: "Post a Request", onClick: () => navigate("/create") }
                : { label: "Sign In to Post", onClick: () => window.location.href = getLoginUrl() }
            }
          />
        )}
      </section>

      {/* How It Works */}
      <section className="bg-card border-y border-border">
        <div className="container py-16">
          <div className="text-center mb-12">
            <h2 className="font-display font-bold text-2xl md:text-3xl text-foreground mb-3">
              How It Works
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Simple process for both requesters and fishers
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Post a Bounty",
                description: "Describe the data you need, set your price per item, and publish your request to the marketplace.",
                icon: Plus,
              },
              {
                step: "02",
                title: "Fishers Deliver",
                description: "Data providers browse requests and upload qualifying data to earn bounties.",
                icon: Fish,
              },
              {
                step: "03",
                title: "Review & Pay",
                description: "Review submissions, approve quality data, and payments are automatically processed.",
                icon: TrendingUp,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="relative">
                  <div className="text-6xl font-display font-bold text-muted/20 mb-4">
                    {item.step}
                  </div>
                  <div className="p-3 rounded-xl bg-primary/10 w-fit mb-4">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg text-foreground mb-2">{item.title}</h3>
                  <p className="text-muted-foreground text-sm">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container py-20">
        <div className="relative bg-gradient-to-br from-primary/10 via-primary/5 to-transparent rounded-3xl p-8 md:p-12 overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
          <div className="relative max-w-2xl">
            <h2 className="font-display font-bold text-2xl md:text-4xl text-foreground mb-4">
              Ready to dive in?
            </h2>
            <p className="text-muted-foreground mb-8">
              Join the marketplace today. Whether you need training data or want to earn by providing it,
              The Lake has opportunities for everyone.
            </p>
            <div className="flex flex-wrap gap-4">
              {isAuthenticated ? (
                <>
                  <Button size="lg" onClick={() => navigate("/create")} className="gap-2">
                    <Plus className="w-5 h-5" />
                    Post a Request
                  </Button>
                  <Button size="lg" variant="outline" onClick={() => navigate("/marketplace")} className="gap-2">
                    <Fish className="w-5 h-5" />
                    Start Fishing
                  </Button>
                </>
              ) : (
                <>
                  <Button size="lg" asChild className="gap-2">
                    <a href={getLoginUrl()}>
                      Get Started Free
                    </a>
                  </Button>
                  <Button size="lg" variant="outline" onClick={() => navigate("/marketplace")} className="gap-2">
                    Browse Marketplace
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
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
