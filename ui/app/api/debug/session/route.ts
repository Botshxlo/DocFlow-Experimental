import { NextRequest, NextResponse } from 'next/server';
import { auth, db, getGitHubAccessToken } from '@/lib/auth';
import { account } from '@/lib/schema';
import { eq } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession(request);

    if (!session) {
      return NextResponse.json({ error: 'No session found' }, { status: 401 });
    }

    // Get all accounts for this user from the database using Drizzle
    const accounts = await db.query.account.findMany({
      where: eq(account.userId, session.user.id),
    });

    // Try to get GitHub access token
    let githubToken = null;
    try {
      githubToken = await getGitHubAccessToken(request);
    } catch (error) {
      // Token not available
      console.error('Error getting GitHub access token:', error);
    }

    return NextResponse.json({
      user: session.user,
      sessionId: session.session.id,
      accounts: accounts.map(acc => ({
        id: acc.id,
        providerId: acc.providerId,
        accountId: acc.accountId,
        hasAccessToken: !!acc.accessToken,
        accessTokenPreview: acc.accessToken ? `${acc.accessToken.substring(0, 10)}...` : null,
        createdAt: acc.createdAt,
      })),
      githubTokenAvailable: !!githubToken,
      githubTokenPreview: githubToken ? `${githubToken.substring(0, 10)}...` : null,
    });

  } catch (error) {
    console.error('Session debug error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Session error' },
      { status: 500 }
    );
  }
}