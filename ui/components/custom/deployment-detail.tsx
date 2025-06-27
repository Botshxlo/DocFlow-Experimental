import React, { useEffect, useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Clock,
  GitBranch,
  ExternalLink,
  Loader2,
  AlertCircle,
  Timer,
  User,
  Calendar,
  Square,
  Download,
  Copy,
  RefreshCw,
  Terminal,
} from "lucide-react";

// Simple date formatting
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

const formatDuration = (seconds: number) => {
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}m ${remainingSeconds}s`;
};

interface DeploymentDetailProps {
  deploymentId: string;
  onBack: () => void;
}

export default function DeploymentDetail({
  deploymentId,
  onBack,
}: DeploymentDetailProps) {
  const [showFullLogs, setShowFullLogs] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "logs" | "changes">(
    "overview"
  );

  const deployment = useQuery(api.deployments.getById, {
    id: deploymentId as any,
  });

  if (!deployment) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="flex items-center gap-3 text-slate-600">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span className="text-lg">Loading deployment details...</span>
        </div>
      </div>
    );
  }

  const getStatusIcon = (status: string, size = "w-5 h-5") => {
    switch (status) {
      case "success":
        return <CheckCircle2 className={`${size} text-emerald-500`} />;
      case "failed":
        return <XCircle className={`${size} text-red-500`} />;
      case "building":
        return <Loader2 className={`${size} text-blue-500 animate-spin`} />;
      case "pending":
        return <Clock className={`${size} text-amber-500`} />;
      default:
        return <AlertCircle className={`${size} text-slate-400`} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "success":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "failed":
        return "bg-red-50 text-red-700 border-red-200";
      case "building":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "pending":
        return "bg-amber-50 text-amber-700 border-amber-200";
      default:
        return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  const getLogLevelIcon = (level: string) => {
    switch (level) {
      case "success":
        return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case "error":
        return <XCircle className="w-4 h-4 text-red-500" />;
      case "warning":
        return <AlertCircle className="w-4 h-4 text-amber-500" />;
      default:
        return <Terminal className="w-4 h-4 text-blue-500" />;
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-slate-200/60 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-6">
            <div className="flex items-center gap-4">
              <button
                onClick={onBack}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-slate-600" />
              </button>
              <div className="flex items-center gap-3">
                {getStatusIcon(deployment.status, "w-6 h-6")}
                <div>
                  <h1 className="text-xl font-bold text-slate-900">
                    {deployment.commitMessage}
                  </h1>
                  <p className="text-slate-600 text-sm">
                    {deployment.type} deployment • {deployment.branch}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {(deployment.previewUrl || deployment.deploymentUrl) && (
                <a
                  href={deployment.previewUrl || deployment.deploymentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  View Live
                </a>
              )}
              <button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-4 py-2 rounded-lg transition-all duration-200 flex items-center gap-2">
                <RefreshCw className="w-4 h-4" />
                Redeploy
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Status Overview */}
            <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-white/20 shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-slate-900">
                  Deployment Status
                </h2>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(
                    deployment.status
                  )}`}
                >
                  {getStatusIcon(deployment.status, "w-4 h-4")}
                  <span className="ml-2 capitalize">{deployment.status}</span>
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-slate-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="w-4 h-4 text-slate-500" />
                    <span className="text-sm font-medium text-slate-700">
                      Started
                    </span>
                  </div>
                  <p className="text-lg font-semibold text-slate-900">
                    {formatTimeAgo(new Date(deployment.createdAt))}
                  </p>
                  <p className="text-xs text-slate-500">
                    {new Date(deployment.createdAt).toLocaleString()}
                  </p>
                </div>

                {deployment.duration && (
                  <div className="bg-slate-50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Timer className="w-4 h-4 text-slate-500" />
                      <span className="text-sm font-medium text-slate-700">
                        Duration
                      </span>
                    </div>
                    <p className="text-lg font-semibold text-slate-900">
                      {formatDuration(deployment.duration)}
                    </p>
                  </div>
                )}

                <div className="bg-slate-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Terminal className="w-4 h-4 text-slate-500" />
                    <span className="text-sm font-medium text-slate-700">
                      Build Steps
                    </span>
                  </div>
                  <p className="text-lg font-semibold text-slate-900">
                    {deployment.logs?.length || 0}
                  </p>
                </div>
              </div>

              {/* Progress Timeline */}
              <div className="space-y-4">
                <h3 className="font-medium text-slate-900 mb-3">
                  Build Timeline
                </h3>
                {deployment.logs?.map((log: any, index: number) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="mt-1">{getLogLevelIcon(log.level)}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-slate-900">
                          {log.message}
                        </p>
                        <span className="text-xs text-slate-500">
                          {formatTimeAgo(new Date(log.timestamp))}
                        </span>
                      </div>
                      {log.step && (
                        <p className="text-xs text-slate-500 mt-1">
                          Step: {log.step}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Build Logs */}
            <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-white/20 shadow-lg">
              <div className="px-6 py-4 border-b border-slate-200/60">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-slate-900">
                    Build Logs
                  </h2>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowFullLogs(!showFullLogs)}
                      className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                    >
                      {showFullLogs ? "Show Less" : "Show All"}
                    </button>
                    <button className="p-1 hover:bg-slate-100 rounded">
                      <Download className="w-4 h-4 text-slate-500" />
                    </button>
                  </div>
                </div>
              </div>
              <div className="p-6">
                <div className="bg-slate-900 rounded-lg p-4 font-mono text-sm">
                  <div className="space-y-2">
                    {(showFullLogs
                      ? deployment.logs
                      : deployment.logs?.slice(0, 5)
                    )?.map((log: any, index: number) => (
                      <div key={index} className="flex items-start gap-3">
                        <span className="text-slate-400 text-xs">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </span>
                        <span
                          className={`text-xs ${
                            log.level === "error"
                              ? "text-red-400"
                              : log.level === "success"
                              ? "text-emerald-400"
                              : log.level === "warning"
                              ? "text-amber-400"
                              : "text-slate-300"
                          }`}
                        >
                          {log.message}
                        </span>
                      </div>
                    ))}
                    {deployment.status === "building" && (
                      <div className="flex items-center gap-2 text-blue-400">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        <span className="text-xs">Building...</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Deployment Info */}
            <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-white/20 shadow-lg p-6">
              <h3 className="font-semibold text-slate-900 mb-4">
                Deployment Info
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Type</span>
                  <span
                    className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                      deployment.type === "production"
                        ? "bg-purple-100 text-purple-700"
                        : "bg-orange-100 text-orange-700"
                    }`}
                  >
                    {deployment.type}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Branch</span>
                  <div className="flex items-center gap-1">
                    <GitBranch className="w-3 h-3 text-slate-500" />
                    <span className="text-sm font-mono text-slate-900">
                      {deployment.branch}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Commit</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-mono text-slate-900">
                      {deployment.commitSha}
                    </span>
                    <button
                      onClick={() => copyToClipboard(deployment.commitSha)}
                      className="p-1 hover:bg-slate-100 rounded"
                    >
                      <Copy className="w-3 h-3 text-slate-500" />
                    </button>
                  </div>
                </div>

                {deployment.prNumber && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Pull Request</span>
                    <span className="text-sm text-blue-600 font-medium">
                      #{deployment.prNumber}
                    </span>
                  </div>
                )}

                {deployment.user && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Deployed by</span>
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-slate-200 rounded-full flex items-center justify-center">
                        <User className="w-3 h-3 text-slate-600" />
                      </div>
                      <span className="text-sm text-slate-900">
                        {deployment.user.name}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-white/20 shadow-lg p-6">
              <h3 className="font-semibold text-slate-900 mb-4">
                Quick Actions
              </h3>
              <div className="space-y-3">
                <button className="w-full flex items-center gap-3 p-3 text-left hover:bg-slate-50 rounded-lg transition-colors">
                  <RefreshCw className="w-4 h-4 text-slate-500" />
                  <span className="text-sm text-slate-700">Redeploy</span>
                </button>

                <button className="w-full flex items-center gap-3 p-3 text-left hover:bg-slate-50 rounded-lg transition-colors">
                  <Download className="w-4 h-4 text-slate-500" />
                  <span className="text-sm text-slate-700">Download Logs</span>
                </button>

                {deployment.status === "building" && (
                  <button className="w-full flex items-center gap-3 p-3 text-left hover:bg-red-50 rounded-lg transition-colors text-red-600">
                    <Square className="w-4 h-4" />
                    <span className="text-sm">Cancel Deployment</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
