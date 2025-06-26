"use client";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
// Simple date formatting function
const formatTimeAgo = (date: Date) => {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
};
import {
  CheckCircle2,
  XCircle,
  Clock,
  GitBranch,
  ExternalLink,
  Loader2,
  Activity,
  AlertCircle,
  Plus,
  BarChart3,
  GitCommit,
  Timer,
  Zap,
  LogOutIcon,
} from "lucide-react";
import DeploymentDetail from "@/components/custom/DeploymentDetail";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export default function MintlifyDashboard() {
  const deployments = useQuery(api.deployments.getRecent, { limit: 10 });
  const seedMockData = useMutation(api.mockData.seedMockData);
  const createUser = useMutation(api.users.getOrCreate);

  const [selectedDeploymentId, setSelectedDeploymentId] = useState<
    string | null
  >(null);

  // Calculate stats from deployments
  const stats = deployments
    ? {
        total: deployments.length,
        successful: deployments.filter((d) => d.status === "success").length,
        failed: deployments.filter((d) => d.status === "failed").length,
        inProgress: deployments.filter((d) =>
          ["pending", "building"].includes(d.status)
        ).length,
      }
    : null;

  const handleSeedData = async () => {
    try {
      const userId = await createUser({
        email: "test@example.com",
        name: "Test User",
        avatar: "https://github.com/github.png",
      });
      await seedMockData({ userId });
    } catch (error) {
      console.error("Failed to seed data:", error);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case "failed":
        return <XCircle className="w-4 h-4 text-red-500" />;
      case "building":
        return <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />;
      case "pending":
        return <Clock className="w-4 h-4 text-amber-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-slate-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const baseClasses =
      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    switch (status) {
      case "success":
        return `${baseClasses} bg-emerald-50 text-emerald-700 border border-emerald-200`;
      case "failed":
        return `${baseClasses} bg-red-50 text-red-700 border border-red-200`;
      case "building":
        return `${baseClasses} bg-blue-50 text-blue-700 border border-blue-200`;
      case "pending":
        return `${baseClasses} bg-amber-50 text-amber-700 border border-amber-200`;
      default:
        return `${baseClasses} bg-slate-50 text-slate-700 border border-slate-200`;
    }
  };

  const getTypeBadge = (type: string) => {
    return type === "production"
      ? "bg-purple-50 text-purple-700 border border-purple-200"
      : "bg-orange-50 text-orange-700 border border-orange-200";
  };

  if (deployments === undefined) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="flex items-center gap-3 text-slate-600">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span className="text-lg">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  if (selectedDeploymentId) {
    return (
      <DeploymentDetail
        deploymentId={selectedDeploymentId}
        onBack={() => setSelectedDeploymentId(null)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-slate-200/60 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-6">
            <div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">
                    Deployment Hub
                  </h1>
                  <p className="text-slate-600 text-sm">
                    Real-time deployment monitoring
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {deployments.length === 0 && (
                <button
                  onClick={handleSeedData}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg transition-colors text-sm font-medium"
                >
                  🌱 Add Sample Data
                </button>
              )}
              <button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-4 py-2 rounded-lg transition-all duration-200 flex items-center gap-2 font-medium">
                <Plus className="w-4 h-4" />
                Deploy Now
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-600 text-sm font-medium">
                    Total Deployments
                  </p>
                  <p className="text-3xl font-bold text-slate-900 mt-1">
                    {stats.total}
                  </p>
                </div>
                <div className="bg-slate-100 p-3 rounded-xl">
                  <BarChart3 className="w-6 h-6 text-slate-600" />
                </div>
              </div>
            </div>

            <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-600 text-sm font-medium">
                    Successful
                  </p>
                  <p className="text-3xl font-bold text-emerald-600 mt-1">
                    {stats.successful}
                  </p>
                </div>
                <div className="bg-emerald-100 p-3 rounded-xl">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                </div>
              </div>
            </div>

            <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-600 text-sm font-medium">Failed</p>
                  <p className="text-3xl font-bold text-red-600 mt-1">
                    {stats.failed}
                  </p>
                </div>
                <div className="bg-red-100 p-3 rounded-xl">
                  <XCircle className="w-6 h-6 text-red-600" />
                </div>
              </div>
            </div>

            <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-600 text-sm font-medium">
                    In Progress
                  </p>
                  <p className="text-3xl font-bold text-blue-600 mt-1">
                    {stats.inProgress}
                  </p>
                </div>
                <div className="bg-blue-100 p-3 rounded-xl">
                  <Activity className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Activity Feed */}
        <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-white/20 shadow-lg overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-200/60">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Recent Activity
                </h2>
                <p className="text-slate-600 text-sm mt-1">
                  Latest deployment history and status updates
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-slate-600">Live</span>
              </div>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {deployments.length === 0 ? (
              <div className="p-12 text-center">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Activity className="w-8 h-8 text-slate-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  No deployments yet
                </h3>
                <p className="text-slate-600 mb-6">
                  Get started by deploying your first application or adding
                  sample data.
                </p>
                <button
                  onClick={handleSeedData}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-lg transition-all duration-200 font-medium"
                >
                  🌱 Add Sample Deployments
                </button>
              </div>
            ) : (
              deployments.map((deployment: any, index: number) => (
                <div
                  key={deployment._id}
                  className="p-6 hover:bg-slate-50/50 transition-all duration-200 group cursor-pointer"
                  onClick={() => setSelectedDeploymentId(deployment._id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="mt-1 relative">
                        {getStatusIcon(deployment.status)}
                        {index < deployments.length - 1 && (
                          <div className="absolute top-6 left-2 w-0.5 h-8 bg-slate-200"></div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-3">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(
                              deployment.status
                            )}`}
                          >
                            {deployment.status}
                          </span>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTypeBadge(
                              deployment.type
                            )}`}
                          >
                            {deployment.type}
                          </span>
                          {deployment.prNumber && (
                            <span className="text-slate-500 text-xs bg-slate-100 px-2 py-1 rounded-full">
                              PR #{deployment.prNumber}
                            </span>
                          )}
                        </div>

                        <p className="text-slate-900 font-semibold mb-2 group-hover:text-blue-600 transition-colors">
                          {deployment.commitMessage}
                        </p>

                        <div className="flex items-center gap-6 text-sm text-slate-600">
                          <div className="flex items-center gap-1.5">
                            <GitBranch className="w-4 h-4" />
                            <span className="font-medium">
                              {deployment.branch}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <GitCommit className="w-4 h-4" />
                            <span className="font-mono">
                              {deployment.commitSha}
                            </span>
                          </div>
                          {deployment.duration && (
                            <div className="flex items-center gap-1.5">
                              <Timer className="w-4 h-4" />
                              <span>{deployment.duration}s</span>
                            </div>
                          )}
                          {deployment.user && (
                            <span>by {deployment.user.name}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 ml-4">
                      <span className="text-sm text-slate-500 whitespace-nowrap">
                        {formatTimeAgo(new Date(deployment.createdAt))}
                      </span>
                      {(deployment.previewUrl || deployment.deploymentUrl) && (
                        <a
                          href={
                            deployment.previewUrl || deployment.deploymentUrl
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-slate-400 hover:text-blue-600 transition-colors p-1 hover:bg-blue-50 rounded"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        <Button
          onClick={() => authClient.signOut()}
          className="bg-slate-100 mt-4 hover:cursor-pointer hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg transition-colors text-sm font-medium"
        >
          <LogOutIcon /> Logout
        </Button>
      </div>
    </div>
  );
}
