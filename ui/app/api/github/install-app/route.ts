// app/api/github/install-app/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession(request);

    if (!session?.user) {
      return NextResponse.redirect(new URL("/auth/signin", request.url));
    }

    // Your GitHub App details
    const GITHUB_APP_ID = process.env.GITHUB_APP_ID; // Add this to your .env.local
    const INSTALLATION_URL = `https://github.com/apps/docflow-deploy/installations/new`;

    // Add state parameter to track the user during installation
    const state = Buffer.from(
      JSON.stringify({
        userId: session.user.id,
        organizationId: session.session.activeOrganizationId,
        redirectUrl: "http://localhost:3000/settings/organization/github-app",
      })
    ).toString("base64");

    const installUrl = `${INSTALLATION_URL}?state=${state}`;

    return NextResponse.redirect(installUrl);
  } catch (error) {
    console.error("GitHub App installation error:", error);
    return NextResponse.json(
      { error: "Failed to initiate installation" },
      { status: 500 }
    );
  }
}
