import { Probot } from "probot";
import { api, convex } from "./client.js";

const BUILD_TIMESTAMP = new Date().toISOString();
const BUILD_VERSION = process.env.npm_package_version || "unknown";

export default (app: Probot) => {
  console.log("🚀 Probot app initialized");
  console.log(`📦 Build Version: ${BUILD_VERSION}`);
  console.log(`⏰ Build Timestamp: ${BUILD_TIMESTAMP}`);
  console.log(`🔧 Node Version: ${process.version}`);
  console.log(`📂 Working Directory: ${process.cwd()}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || "development"}`);
  console.log("✅ Ready to receive webhooks\n");

  app.on("installation.created", async (context) => {
    const startTime = Date.now();
    console.log("📥 Installation created event received");
    console.log(`🆔 Installation ID: ${context.payload.installation.id}`);
    console.log(
      `👤 Account: ${context.payload.installation.account.login} (${context.payload.installation.account.type})`
    );

    try {
      const payload = context.payload.installation;

      const response = await convex.mutation(
        api.installations.syncInstallation,
        {
          installationId: payload.id,
          appId: payload.app_id,
          appSlug: payload.app_slug ?? undefined,

          githubAccountId: payload.account.id,
          githubAccountLogin: payload.account.login,
          githubAccountType: payload.account.type,

          repositorySelection: payload.repository_selection,
          accessTokensUrl: payload.access_tokens_url,
          repositoriesUrl: payload.repositories_url,
          htmlUrl: payload.html_url,

          targetId: payload.target_id,
          targetType: payload.target_type,

          permissions: payload.permissions,
          events: payload.events ?? [],

          repositories: [], // You can sync these via another job later

          userId: undefined, // Will be filled in post-install redirect
          organizationId: undefined,

          singleFileName: payload.single_file_name ?? undefined,
          singleFilePaths: payload.single_file_paths ?? undefined,
          suspendedAt: payload.suspended_at ?? undefined,
          suspendedBy: payload.suspended_by ?? null,

          createdAt: Date.now(),
          updatedAt: Date.now(),
        }
      );

      const duration = Date.now() - startTime;
      console.log(`✅ Installation synced successfully in ${duration}ms`);
      console.log(`💾 Convex response ID: ${response || "N/A"}`);
    } catch (error) {
      const duration = Date.now() - startTime;
      console.error(
        `❌ Failed to sync installation after ${duration}ms:`,
        error
      );
      throw error; // Re-throw to ensure webhook fails appropriately
    }

    console.log(""); // Empty line for readability
  });

  app.on("installation.deleted", async (context) => {
    const startTime = Date.now();
    console.log("🗑️  Installation deleted event received");
    console.log(`🆔 App ID: ${context.payload.installation.app_id}`);
    console.log(`🆔 Installation ID: ${context.payload.installation.id}`);
    console.log(`👤 Account: ${context.payload.installation.account.login}`);

    try {
      const response = await convex.mutation(
        api.installations.deleteInstallation,
        {
          installationId: context.payload.installation.id,
        }
      );

      const duration = Date.now() - startTime;
      console.log(`✅ Installation deleted successfully in ${duration}ms`);
      console.log(`🗑️ Deleted installation: ${response.installationId}`);
      console.log(`💾 Convex document ID: ${response.deletedId}`);
    } catch (error) {
      const duration = Date.now() - startTime;
      console.error(
        `❌ Failed to delete installation after ${duration}ms:`,
        error
      );

      // Log the specific error details for debugging
      if (error.message?.includes("not found")) {
        console.warn(
          `⚠️  Installation ${context.payload.installation.id} was not found in database`
        );
      } else {
        console.error("🔍 Error details:", error);
      }
    }

    console.log(""); // Empty line for readability
  });

  app.on("issues.opened", async (context) => {
    const startTime = Date.now();
    console.log("🐛 Issue opened event received");

    try {
      const issueComment = context.issue({
        body: "Thanks for opening this issue!",
      });
      await context.octokit.issues.createComment(issueComment);

      const duration = Date.now() - startTime;
      console.log(`✅ Comment posted successfully in ${duration}ms`);
    } catch (error) {
      const duration = Date.now() - startTime;
      console.error(`❌ Failed to post comment after ${duration}ms:`, error);
    }

    console.log(""); // Empty line for readability
  });

  // Log when the app is ready
  console.log("🎯 Event handlers registered:");
  console.log("  - installation.created");
  console.log("  - installation.deleted");
  console.log("  - issues.opened");
  console.log("");
};
