import { mutation } from "./_generated/server.js";
import { v } from "convex/values";

export const seedMockData = mutation({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {
    // Create sample deployments
    const mockDeployments = [
      {
        type: "production" as const,
        status: "success" as const,
        branch: "main",
        commitSha: "abc123def",
        commitMessage: "Update documentation homepage",
        deploymentUrl: "https://docs.example.com",
        duration: 45,
        createdAt: Date.now() - 1000 * 60 * 60 * 2, // 2 hours ago
        completedAt: Date.now() - 1000 * 60 * 60 * 2 + 45000,
      },
      {
        type: "preview" as const,
        status: "success" as const,
        branch: "feature/new-api",
        commitSha: "def456abc",
        commitMessage: "Add new API documentation",
        prNumber: 123,
        prUrl: "https://github.com/user/repo/pull/123",
        previewUrl: "https://feature-new-api-def456.docs.example.com",
        duration: 38,
        createdAt: Date.now() - 1000 * 60 * 30, // 30 minutes ago
        completedAt: Date.now() - 1000 * 60 * 30 + 38000,
      },
      {
        type: "preview" as const,
        status: "building" as const,
        branch: "feature/ui-update",
        commitSha: "ghi789jkl",
        commitMessage: "Update UI components",
        prNumber: 124,
        prUrl: "https://github.com/user/repo/pull/124",
        createdAt: Date.now() - 1000 * 60 * 5, // 5 minutes ago
      },
      {
        type: "production" as const,
        status: "failed" as const,
        branch: "main",
        commitSha: "mno012pqr",
        commitMessage: "Fix deployment configuration",
        duration: 22,
        createdAt: Date.now() - 1000 * 60 * 60 * 6, // 6 hours ago
        completedAt: Date.now() - 1000 * 60 * 60 * 6 + 22000,
      },
    ];

    const deploymentIds = [];

    for (const deployment of mockDeployments) {
      const logs: {
        timestamp: number;
        message: string;
        level: "info" | "success" | "error";
        step: string;
      }[] = [
        {
          timestamp: deployment.createdAt,
          message: `Starting ${deployment.type} deployment`,
          level: "info",
          step: "initialize"
        },
        {
          timestamp: deployment.createdAt + 5000,
          message: "Fetching repository content...",
          level: "info",
          step: "fetch"
        },
        {
          timestamp: deployment.createdAt + 15000,
          message: "Building application...",
          level: "info",
          step: "build"
        },
      ];

      if (deployment.status === "success") {
        logs.push({
          timestamp: deployment.completedAt!,
          message: "Deployment completed successfully!",
          level: "success" as const,
          step: "complete"
        });
      } else if (deployment.status === "failed") {
        logs.push({
          timestamp: deployment.completedAt!,
          message: "Deployment failed: Build error in configuration",
          level: "error" as const,
          step: "error"
        });
      } else if (deployment.status === "building") {
        logs.push({
          timestamp: deployment.createdAt + 25000,
          message: "Generating static files...",
          level: "info" as const,
          step: "generate"
        });
      }

      const deploymentId = await ctx.db.insert("deployments", {
        userId,
        ...deployment,
        logs,
      });

      deploymentIds.push(deploymentId);
    }

    return { created: deploymentIds.length, deploymentIds };
  },
});