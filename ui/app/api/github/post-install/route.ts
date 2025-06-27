import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { convex, api } from "@/lib/convex-client";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const stateParam = url.searchParams.get("state");
  const installationId = parseInt(url.searchParams.get("installation_id") || "", 10);
  const fallbackRedirect = "http://localhost:3000/settings/organization/github-app";

  try {
    const session = await auth.api.getSession(request);
    if (!session?.user) {
      console.warn("🔒 No session found, redirecting to sign-in.");
      return NextResponse.redirect(new URL("/auth/signin", request.url));
    }

    console.log("📥 Request URL:", url.toString());
    console.log("📦 Installation ID:", installationId);
    console.log("📦 State param (base64):", stateParam);

    if (!stateParam || isNaN(installationId)) {
      console.warn("⚠️ Missing or invalid state or installation ID.");
      const redirect = `${fallbackRedirect}?feedback=failure&reason=invalid-state`;
      return NextResponse.redirect(redirect);
    }

    const decodedState: {
      userId: string;
      organizationId: string;
      redirectUrl?: string;
    } = JSON.parse(Buffer.from(stateParam, "base64").toString());

    console.log("🔓 Decoded state:", decodedState);

    const result = await convex.mutation(api.installations.enrichWithUserContext, {
      installationId,
      userId: decodedState.userId,
      organizationId: decodedState.organizationId,
    });

    if (!result) {
      console.warn("⚠️ Convex enrichment returned no result.");
      const redirect = `${decodedState.redirectUrl || fallbackRedirect}?feedback=failure&reason=mutation-failed`;
      return NextResponse.redirect(redirect);
    }

    console.log("✅ Successfully enriched installation:", { installationId, result });

    const redirect = `${decodedState.redirectUrl || fallbackRedirect}?feedback=success`;
    return NextResponse.redirect(redirect);
  } catch (error: any) {
    console.error("❌ Exception during post-install handler:", {
      message: error.message,
      stack: error.stack,
    });
    const redirect = `${fallbackRedirect}?feedback=failure&reason=exception`;
    return NextResponse.redirect(redirect);
  }
}