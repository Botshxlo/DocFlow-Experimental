// app/api/repositories/user/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth, db } from "@/lib/auth";
import { repository, member } from "@/lib/schema";
import { eq } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession(request);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get all repositories where the user is a member of the organization
    const userRepositories = await db
      .select({
        id: repository.id,
        name: repository.name,
        fullName: repository.fullName,
        cloneUrl: repository.cloneUrl,
        defaultBranch: repository.defaultBranch,
        isActive: repository.isActive,
        productionDomain: repository.productionDomain,
        createdAt: repository.createdAt,
        organizationId: repository.organizationId,
      })
      .from(repository)
      .innerJoin(member, eq(repository.organizationId, member.organizationId))
      .where(eq(member.userId, session.user.id))
      .orderBy(repository.createdAt);

    return NextResponse.json({ repositories: userRepositories });
  } catch (error) {
    console.error("Repository fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch repositories" },
      { status: 500 }
    );
  }
}
