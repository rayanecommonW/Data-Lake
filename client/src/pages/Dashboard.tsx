import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Header } from "@/components/Header";
import { StatsCard } from "@/components/StatsCard";
import { RequestCard, DataType } from "@/components/RequestCard";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import {
  DollarSign,
  Fish,
  FileCheck,
  Clock,
  Plus,
  ArrowRight,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Waves,
  Upload,
  BarChart3,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const statusConfig = {
  pending: { icon: Clock, color: "text-yellow-500", bg: "bg-yellow-500/10", label: "Pending Review" },
  approved: { icon: CheckCircle2, color: "text-green-500", bg: "bg-green-500/10", label: "Approved" },
  rejected: { icon: XCircle, color: "text-red-500", bg: "bg-red-500/10", label: "Rejected" },
  revision_needed: { icon: AlertCircle, color: "text-orange-500", bg: "bg-orange-500/10", label: "Needs Revision" },
};

export default function Dashboard() {
  const [, navigate] = useLocation();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState("fisher");

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      window.location.href = getLoginUrl();
    }
  }, [authLoading, isAuthenticated]);

  // Fetch data only when authenticated
  const { data: overview, isLoading: overviewLoading } = trpc.dashboard.overview.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );
  const { data: myCatches, isLoading: catchesLoading } = trpc.uploads.myCatches.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );
  const { data: myRequests, isLoading: requestsLoading } = trpc.requests.myRequests.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );
  const { data: transactions } = trpc.transactions.list.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  // Show loading while checking auth
  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Don't render dashboard if not authenticated (will redirect)
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const getInitials = (name?: string | null) => {
    if (!name) return "U";
    return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="container py-8">
        {/* Profile Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6 mb-8">
          <Avatar className="w-20 h-20">
            <AvatarImage src={user?.avatarUrl || undefined} />
            <AvatarFallback className="bg-primary/10 text-primary text-2xl">
              {getInitials(user?.name)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h1 className="font-display font-bold text-2xl text-foreground mb-1">
              {user?.name || "User"}
            </h1>
            <p className="text-muted-foreground mb-2">{user?.email}</p>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="gap-1">
                <Fish className="w-3.5 h-3.5" />
                Fisher
              </Badge>
              <Badge variant="secondary" className="gap-1">
                <Waves className="w-3.5 h-3.5" />
                Requester
              </Badge>
              {user?.verificationStatus === "verified" && (
                <Badge className="gap-1 bg-green-500/10 text-green-500 hover:bg-green-500/20">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Verified
                </Badge>
              )}
            </div>
          </div>
          <Button onClick={() => navigate("/create")} className="gap-2">
            <Plus className="w-4 h-4" />
            New Request
          </Button>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="fisher" className="gap-2">
              <Fish className="w-4 h-4" />
              Fisher Dashboard
            </TabsTrigger>
            <TabsTrigger value="requester" className="gap-2">
              <Waves className="w-4 h-4" />
              Requester Dashboard
            </TabsTrigger>
          </TabsList>

          {/* Fisher Dashboard */}
          <TabsContent value="fisher" className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatsCard
                title="Total Earnings"
                value={`$${overview?.fisher.totalEarnings.toFixed(2) || "0.00"}`}
                icon={DollarSign}
                variant="primary"
                trend={{ value: 12, isPositive: true }}
              />
              <StatsCard
                title="Total Catches"
                value={overview?.fisher.totalCatches || 0}
                icon={Fish}
              />
              <StatsCard
                title="Pending Review"
                value={overview?.fisher.pendingCatches || 0}
                icon={Clock}
                variant="accent"
              />
              <StatsCard
                title="Approved"
                value={overview?.fisher.approvedCatches || 0}
                icon={FileCheck}
              />
            </div>

            {/* My Catches */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>My Catches</CardTitle>
                    <CardDescription>Track your uploaded data submissions</CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => navigate("/marketplace")}>
                    Browse Requests
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {catchesLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="animate-pulse flex gap-4 p-4 border rounded-xl">
                        <div className="w-12 h-12 bg-muted rounded-lg" />
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-muted rounded w-1/3" />
                          <div className="h-3 bg-muted rounded w-1/2" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : myCatches && myCatches.length > 0 ? (
                  <div className="space-y-4">
                    {myCatches.map((upload) => {
                      const status = statusConfig[upload.status as keyof typeof statusConfig];
                      const StatusIcon = status.icon;
                      return (
                        <div
                          key={upload.id}
                          className="flex items-center gap-4 p-4 border border-border rounded-xl hover:border-primary/30 transition-colors"
                        >
                          <div className={cn("p-3 rounded-lg", status.bg)}>
                            <StatusIcon className={cn("w-5 h-5", status.color)} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-foreground truncate">
                              {upload.request?.title || "Unknown Request"}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {upload.quantity} items • {new Date(upload.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <Badge variant="outline" className={cn("shrink-0", status.color)}>
                            {status.label}
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <EmptyState
                    icon={Upload}
                    title="No catches yet"
                    description="Start fishing by browsing open data requests"
                    action={{
                      label: "Browse Requests",
                      onClick: () => navigate("/marketplace"),
                    }}
                  />
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Requester Dashboard */}
          <TabsContent value="requester" className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatsCard
                title="Total Spent"
                value={`$${overview?.requester.totalSpent.toFixed(2) || "0.00"}`}
                icon={DollarSign}
                variant="primary"
              />
              <StatsCard
                title="Active Requests"
                value={overview?.requester.activeRequests || 0}
                icon={Waves}
                variant="accent"
              />
              <StatsCard
                title="Completed"
                value={overview?.requester.completedRequests || 0}
                icon={CheckCircle2}
              />
              <StatsCard
                title="Total Requests"
                value={(overview?.requester.activeRequests || 0) + (overview?.requester.completedRequests || 0)}
                icon={BarChart3}
              />
            </div>

            {/* My Requests */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>My Requests</CardTitle>
                    <CardDescription>Manage your data bounties</CardDescription>
                  </div>
                  <Button onClick={() => navigate("/create")} className="gap-2">
                    <Plus className="w-4 h-4" />
                    New Request
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {requestsLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[1, 2].map((i) => (
                      <div key={i} className="animate-pulse p-5 border rounded-2xl">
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
                  </div>
                ) : myRequests && myRequests.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {myRequests.map((request) => (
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
                        onClick={() => navigate(`/request/${request.id}`)}
                        onFishThis={() => navigate(`/request/${request.id}`)}
                      />
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    icon={Waves}
                    title="No requests yet"
                    description="Create your first data request to start collecting training data"
                    action={{
                      label: "Create Request",
                      onClick: () => navigate("/create"),
                    }}
                  />
                )}
              </CardContent>
            </Card>

            {/* Recent Transactions */}
            {transactions && transactions.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Recent Transactions</CardTitle>
                  <CardDescription>Your payment history</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {transactions.slice(0, 5).map((tx) => (
                      <div
                        key={tx.id}
                        className="flex items-center justify-between p-3 border border-border rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-primary/10">
                            <DollarSign className="w-4 h-4 text-primary" />
                          </div>
                          <div>
                            <p className="text-sm font-medium">
                              {tx.requesterId === user?.id ? "Payment Sent" : "Payment Received"}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(tx.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={cn(
                            "font-medium",
                            tx.requesterId === user?.id ? "text-destructive" : "text-green-500"
                          )}>
                            {tx.requesterId === user?.id ? "-" : "+"}${tx.netAmount}
                          </p>
                          <Badge variant="outline" className="text-xs">
                            {tx.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
