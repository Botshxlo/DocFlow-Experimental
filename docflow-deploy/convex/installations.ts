import { query, mutation } from "./_generated/server.js";
import { v } from "convex/values";

// Create or update a GitHub installation
export const syncInstallation = mutation({
  args: {
    installationId: v.number(),
    appId: v.number(),
    appSlug: v.optional(v.string()),

    githubAccountId: v.number(),
    githubAccountLogin: v.string(),
    githubAccountType: v.string(),

    repositorySelection: v.string(), // "all" | "selected"
    accessTokensUrl: v.string(),
    repositoriesUrl: v.string(),
    htmlUrl: v.string(),

    targetId: v.number(),
    targetType: v.string(),

    permissions: v.any(),
    events: v.array(v.string()),

    repositories: v.array(
      v.object({
        id: v.number(),
        name: v.string(),
        fullName: v.string(),
      })
    ),

    userId: v.optional(v.string()),
    organizationId: v.optional(v.string()),

    singleFileName: v.optional(v.string()),
    singleFilePaths: v.optional(v.array(v.string())),
    suspendedAt: v.optional(v.string()),
    suspendedBy: v.optional(v.any()),

    createdAt: v.number(),
    updatedAt: v.number(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("installations")
      .withIndex("by_installation_id", (q) =>
        q.eq("installationId", args.installationId)
      )
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        ...args,
        createdAt: existing.createdAt, // Preserve original install time
      });
      return existing._id;
    } else {
      return await ctx.db.insert("installations", args);
    }
  },
});

export const getByInstallationId = query({
  args: { installationId: v.number() },
  handler: async (ctx, { installationId }) => {
    return await ctx.db
      .query("installations")
      .withIndex("by_installation_id", (q) =>
        q.eq("installationId", installationId)
      )
      .first();
  },
});

export const getByOrganization = query({
  args: { organizationId: v.string() },
  handler: async (ctx, { organizationId }) => {
    return await ctx.db
      .query("installations")
      .withIndex("by_organization", (q) =>
        q.eq("organizationId", organizationId)
      )
      .collect();
  },
});

export const deleteInstallation = mutation({
  args: { installationId: v.number() },
  handler: async (ctx, { installationId }) => {
    // Find the installation by installationId
    const installation = await ctx.db
      .query("installations")
      .withIndex("by_installation_id", (q) => 
        q.eq("installationId", installationId)
      )
      .unique();

    if (!installation) {
      throw new Error(`Installation with ID ${installationId} not found`);
    }

    // Delete the installation
    await ctx.db.delete(installation._id);
    
    return { 
      success: true, 
      deletedId: installation._id,
      installationId: installationId 
    };
  },
});

export const enrichWithUserContext = mutation({
  args: {
    installationId: v.number(),
    userId: v.string(),
    organizationId: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("installations")
      .withIndex("by_installation_id", (q) =>
        q.eq("installationId", args.installationId)
      )
      .first();

    if (!existing) {
      throw new Error("Installation not found");
    }

    await ctx.db.patch(existing._id, {
      organizationId: args.organizationId,
    });

    return existing._id;
  },
});