import { query, mutation } from "./_generated/server.js";
import { v } from "convex/values";

// Get or create user by email
export const getOrCreate = mutation({
  args: {
    email: v.string(),
    name: v.string(),
    avatar: v.optional(v.string()),
  },
  handler: async (ctx, { email, name, avatar }) => {
    // Check if user exists
    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", email))
      .first();

    if (existingUser) {
      return existingUser._id;
    }

    // Create new user
    const userId = await ctx.db.insert("users", {
      email,
      name,
      avatar,
      createdAt: Date.now(),
    });

    return userId;
  },
});

// Get user by ID
export const getById = query({
  args: { id: v.id("users") },
  handler: async (ctx, { id }) => {
    return await ctx.db.get(id);
  },
});

// Update user GitHub info
export const updateGitHubInfo = mutation({
  args: {
    id: v.id("users"),
    githubUsername: v.string(),
    installationId: v.number(),
  },
  handler: async (ctx, { id, githubUsername, installationId }) => {
    await ctx.db.patch(id, {
      githubUsername,
      installationId,
    });
    return id;
  },
});
