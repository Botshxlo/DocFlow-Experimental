// convex/schema.ts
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
    repositoryId: v.optional(v.string()), // NEW: Link to PostgreSQL repository ID
    repositoryFullName: v.optional(v.string()), // NEW: For easy filtering/display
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
    logs: v.array(
      v.object({
        timestamp: v.number(),
        message: v.string(),
        level: v.union(
          v.literal("info"),
          v.literal("error"),
          v.literal("success"),
          v.literal("warning")
        ),
        step: v.optional(v.string()),
      })
    ),
    createdAt: v.number(),
    completedAt: v.optional(v.number()),
  })
    .index("by_user", ["userId"])
    .index("by_user_created", ["userId", "createdAt"])
    .index("by_status", ["status"])
    .index("by_repository", ["repositoryId"]), // NEW: Index for repository filtering

  repositories: defineTable({
    postgresId: v.string(), // Reference to PostgreSQL repository.id
    organizationId: v.string(), // Reference to PostgreSQL organization.id
    fullName: v.string(), // "owner/repo"
    name: v.string(),
    defaultBranch: v.string(),
    isActive: v.boolean(),
    productionDomain: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_postgres_id", ["postgresId"])
    .index("by_organization", ["organizationId"]),

  installations: defineTable({
    installationId: v.number(),
    appId: v.number(),
    appSlug: v.optional(v.string()),

    githubAccountId: v.number(),
    githubAccountLogin: v.string(),
    githubAccountType: v.string(), // "User" or "Organization"

    repositorySelection: v.string(), // "all" | "selected"
    accessTokensUrl: v.string(),
    repositoriesUrl: v.string(),
    htmlUrl: v.string(),

    targetId: v.number(),
    targetType: v.string(), // "User" or "Organization"

    permissions: v.any(), // for full flexibility
    events: v.array(v.string()),

    userId: v.optional(v.string()), // your internal user/org context
    organizationId: v.optional(v.string()),

    singleFileName: v.optional(v.string()),
    singleFilePaths: v.optional(v.array(v.string())),
    suspendedAt: v.optional(v.string()),
    suspendedBy: v.optional(v.any()),

    repositories: v.array(
      v.object({
        id: v.number(),
        name: v.string(),
        fullName: v.string(),
      })
    ),

    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_installation_id", ["installationId"])
    .index("by_organization", ["organizationId"]),
});
