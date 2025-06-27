import { query, mutation } from "./_generated/server.js";
import { v } from "convex/values";

// Get all deployments for a user (for activity history)
export const listForUser = query({
  args: {
    userId: v.id("users"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, { userId, limit = 50 }) => {
    const deployments = await ctx.db
      .query("deployments")
      .withIndex("by_user_created", (q) => q.eq("userId", userId))
      .order("desc")
      .take(limit);

    return deployments;
  },
});

// Get a specific deployment by ID
export const getById = query({
  args: { id: v.id("deployments") },
  handler: async (ctx, { id }) => {
    const deployment = await ctx.db.get(id);
    if (!deployment) return null;

    // Get user info for display
    const user = await ctx.db.get(deployment.userId);

    return {
      ...deployment,
      user: user ? { name: user.name, avatar: user.avatar, githubUsername: user.githubUsername }
        : null,
    };
  },
});

// Get recent deployments across all users (for admin/overview)
export const getRecent = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, { limit = 20 }) => {
    const deployments = await ctx.db
      .query("deployments")
      .order("desc")
      .take(limit);

    // Get user info for each deployment
    const deploymentsWithUsers = await Promise.all(
      deployments.map(async (deployment) => {
        const user = await ctx.db.get(deployment.userId);
        return {
          ...deployment,
          user: user
            ? {
                name: user.name,
                avatar: user.avatar,
                githubUsername: user.githubUsername,
              }
            : null,
        };
      })
    );

    return deploymentsWithUsers;
  },
});

// Create a new deployment
export const create = mutation({
  args: {
    userId: v.id("users"),
    type: v.union(v.literal("production"), v.literal("preview")),
    branch: v.string(),
    commitSha: v.string(),
    commitMessage: v.string(),
    prNumber: v.optional(v.number()),
    prUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const deploymentId = await ctx.db.insert("deployments", {
      ...args,
      status: "pending",
      logs: [
        {
          timestamp: Date.now(),
          message: `Starting ${args.type} deployment`,
          level: "info",
          step: "initialize",
        },
      ],
      createdAt: Date.now(),
    });

    return deploymentId;
  },
});

// Update deployment status and add log
export const updateStatus = mutation({
  args: {
    id: v.id("deployments"),
    status: v.union(
      v.literal("pending"),
      v.literal("building"),
      v.literal("success"),
      v.literal("failed"),
      v.literal("cancelled")
    ),
    message: v.optional(v.string()),
    step: v.optional(v.string()),
    level: v.optional(
      v.union(
        v.literal("info"),
        v.literal("error"),
        v.literal("success"),
        v.literal("warning")
      )
    ),
    previewUrl: v.optional(v.string()),
    deploymentUrl: v.optional(v.string()),
    duration: v.optional(v.number()),
  },
  handler: async (
    ctx,
    { id, status, message, step, level, previewUrl, deploymentUrl, duration }
  ) => {
    const deployment = await ctx.db.get(id);
    if (!deployment) throw new Error("Deployment not found");

    const updates: any = { status };

    // Add completion timestamp for final states
    if (["success", "failed", "cancelled"].includes(status)) {
      updates.completedAt = Date.now();
    }

    // Add URLs if provided
    if (previewUrl) updates.previewUrl = previewUrl;
    if (deploymentUrl) updates.deploymentUrl = deploymentUrl;
    if (duration) updates.duration = duration;

    // Add log entry if message provided
    if (message) {
      const newLog = {
        timestamp: Date.now(),
        message,
        level: level || "info",
        ...(step && { step }),
      };
      updates.logs = [...deployment.logs, newLog];
    }

    await ctx.db.patch(id, updates);
    return id;
  },
});

// Get deployment statistics for a user
export const getStats = query({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {
    const deployments = await ctx.db
      .query("deployments")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const total = deployments.length;
    const successful = deployments.filter((d) => d.status === "success").length;
    const failed = deployments.filter((d) => d.status === "failed").length;
    const pending = deployments.filter((d) =>
      ["pending", "building"].includes(d.status)
    ).length;

    const successRate = total > 0 ? Math.round((successful / total) * 100) : 0;

    // Recent activity (last 7 days)
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recentDeployments = deployments.filter(
      (d) => d.createdAt > sevenDaysAgo
    );

    return {
      total,
      successful,
      failed,
      pending,
      successRate,
      recentCount: recentDeployments.length,
    };
  },
});
