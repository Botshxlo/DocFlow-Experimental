import { NextRequest, NextResponse } from "next/server";
import { auth, db } from "@/lib/auth";
import { repository, member } from "@/lib/schema";
import { eq, and } from "drizzle-orm";

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers
    });
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      organizationId,
      githubRepoId,
      name,
      fullName,
      cloneUrl,
      defaultBranch = "main",
      productionDomain,
    } = body;

    // Validate required fields
    if (!organizationId || !githubRepoId || !name || !fullName || !cloneUrl) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Verify user has access to the organization
    const membership = await db.query.member.findFirst({
      where: and(
        eq(member.userId, session.user.id),
        eq(member.organizationId, organizationId)
      ),
    });

    if (!membership) {
      return NextResponse.json(
        { error: "Access denied to organization" },
        { status: 403 }
      );
    }

    // Check if repository already exists
    const existingRepo = await db.query.repository.findFirst({
      where: eq(repository.githubRepoId, githubRepoId),
    });

    if (existingRepo) {
      return NextResponse.json(
        { error: "Repository already exists" },
        { status: 409 }
      );
    }

    // Create repository
    const [newRepository] = await db
      .insert(repository)
      .values({
        organizationId,
        githubRepoId,
        name,
        fullName,
        cloneUrl,
        defaultBranch,
        productionDomain,
        createdBy: session.user.id,
        isActive: true,
      })
      .returning();

    // Sync to Convex for real-time dashboard
    await syncRepositoryToConvex(newRepository);

    return NextResponse.json({
      success: true,
      repository: newRepository,
    });
  } catch (error) {
    console.error("Repository creation error:", error);
    return NextResponse.json(
      { error: "Failed to create repository" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers
    });
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const organizationId = searchParams.get("organizationId");

    if (!organizationId) {
      return NextResponse.json(
        { error: "Organization ID required" },
        { status: 400 }
      );
    }

    // Verify user has access to the organization
    const membership = await db.query.member.findFirst({
      where: and(
        eq(member.userId, session.user.id),
        eq(member.organizationId, organizationId)
      ),
    });

    if (!membership) {
      return NextResponse.json(
        { error: "Access denied to organization" },
        { status: 403 }
      );
    }

    // Get repositories for the organization with relations
    const repositories = await db.query.repository.findMany({
      where: and(
        eq(repository.organizationId, organizationId),
        eq(repository.isActive, true)
      ),
      with: {
        creator: {
          columns: { name: true, email: true },
        },
      },
      orderBy: (repository, { desc }) => [desc(repository.createdAt)],
    });

    return NextResponse.json({ repositories });
  } catch (error) {
    console.error("Repository fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch repositories" },
      { status: 500 }
    );
  }
}

// Helper function to sync repository to Convex
async function syncRepositoryToConvex(repository: any) {
  try {
    // This will sync the repository to Convex for real-time dashboard queries
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_CONVEX_URL}/api/sync-repository`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postgresId: repository.id,
          organizationId: repository.organizationId,
          fullName: repository.fullName,
          defaultBranch: repository.defaultBranch,
          isActive: repository.isActive,
          createdAt: new Date(repository.createdAt).getTime(),
        }),
      }
    );

    if (!response.ok) {
      console.error("Failed to sync repository to Convex");
    }
  } catch (error) {
    console.error("Convex sync error:", error);
  }
}