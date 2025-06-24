import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    email: v.string(),
    name: v.string(),
    githubUsername: v.optional(v.string()),
    avatar: v.optional(v.string()),
    installationId: v.optional(v.number()), // GitHub App installation ID
    createdAt: v.number(),
  }).index("by_email", ["email"]),

  deployments: defineTable({
    userId: v.id("users"),
    type: v.union(v.literal("production"), v.literal("preview")),
    status: v.union(
      v.literal("pending"),
      v.literal("building"), 
      v.literal("success"),
      v.literal("failed"),
      v.literal("cancelled")
    ),
    branch: v.string(),
    commitSha: v.string(),
    commitMessage: v.string(),
    prNumber: v.optional(v.number()),
    prUrl: v.optional(v.string()),
    previewUrl: v.optional(v.string()),
    deploymentUrl: v.optional(v.string()),
    githubCheckId: v.optional(v.number()),
    githubDeploymentId: v.optional(v.number()),
    duration: v.optional(v.number()), // seconds
    logs: v.array(v.object({
      timestamp: v.number(),
      message: v.string(),
      level: v.union(v.literal("info"), v.literal("error"), v.literal("success"), v.literal("warning")),
      step: v.optional(v.string()),
    })),
    createdAt: v.number(),
    completedAt: v.optional(v.number()),
  })
    .index("by_user", ["userId"])
    .index("by_user_created", ["userId", "createdAt"])
    .index("by_status", ["status"]),

  repositories: defineTable({
    userId: v.id("users"),
    fullName: v.string(), // "owner/repo"
    defaultBranch: v.string(),
    isActive: v.boolean(),
    productionDomain: v.optional(v.string()),
    previewDomainTemplate: v.optional(v.string()),
    coolifyProductionAppId: v.optional(v.string()),
    coolifyPreviewAppId: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_full_name", ["fullName"]),
});