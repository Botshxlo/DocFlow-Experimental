import { query, mutation } from "./_generated/server.js";
import { v } from "convex/values";


export const syncRepository = mutation({
  args: {
    postgresId: v.string(),
    organizationId: v.string(),
    fullName: v.string(),
    name: v.string(),
    defaultBranch: v.string(),
    isActive: v.boolean(),
    createdAt: v.number(),
    productionDomain: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Check if repository already exists
    const existingRepo = await ctx.db
      .query("repositories")
      .withIndex("by_postgres_id", (q) => q.eq("postgresId", args.postgresId))
      .first();

    if (existingRepo) {
      // Update existing repository
      await ctx.db.patch(existingRepo._id, {
        fullName: args.fullName,
        name: args.name,
        defaultBranch: args.defaultBranch,
        isActive: args.isActive,
        productionDomain: args.productionDomain,
      });
      return existingRepo._id;
    } else {
      // Create new repository
      return await ctx.db.insert("repositories", args);
    }
  },
});

// Get repositories by organization
export const getByOrganization = query({
  args: { organizationId: v.string() },
  handler: async (ctx, { organizationId }) => {
    return await ctx.db
      .query("repositories")
      .withIndex("by_organization", (q) => q.eq("organizationId", organizationId))
      .filter((q) => q.eq(q.field("isActive"), true))
      .order("desc")
      .collect();
  },
});

// Get all repositories for a user (across all organizations they're part of)
export const getByUser = query({
  handler: async (ctx, { postgresUserId }) => {
    // For now, get all active repositories
    // Later we can filter by user's organization memberships
    console.log("Fetching repositories for user:", postgresUserId);
    return await ctx.db
      .query("repositories")
      .filter((q) => q.eq(q.field("isActive"), true))
      .order("desc")
      .collect();
  },
});

// Update repository status
export const updateStatus = mutation({
  args: {
    postgresId: v.string(),
    isActive: v.boolean(),
    productionDomain: v.optional(v.string()),
  },
  handler: async (ctx, { postgresId, isActive, productionDomain }) => {
    const repo = await ctx.db
      .query("repositories")
      .withIndex("by_postgres_id", (q) => q.eq("postgresId", postgresId))
      .first();

    if (!repo) {
      throw new Error("Repository not found");
    }

    await ctx.db.patch(repo._id, {
      isActive,
      ...(productionDomain && { productionDomain }),
    });

    return repo._id;
  },
});