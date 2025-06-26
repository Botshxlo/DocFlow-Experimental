import { NextRequest, NextResponse } from 'next/server';
import { getGitHubAccessToken } from '@/lib/auth';
import { createGitHubClient, forkRepository, getUserInfo } from '@/lib/github';

export async function POST(request: NextRequest) {
  try {
    // Get the GitHub access token using the helper function
    const githubToken = await getGitHubAccessToken(request);
    
    if (!githubToken) {
      return NextResponse.json({ error: 'GitHub account not connected or no access token' }, { status: 400 });
    }

    const { templateRepo, newRepoName, description } = await request.json();

    // Parse template repo (format: "owner/repo")
    const [templateOwner, templateName] = templateRepo.split('/');

    // Create Octokit client
    const octokit = createGitHubClient(githubToken);

    // Get user info
    const user = await getUserInfo(octokit);

    // Fork the repository
    const forkedRepo = await forkRepository(
      octokit,
      templateOwner, 
      templateName,
      {
        name: newRepoName,
        description: description,
      }
    );

    return NextResponse.json({
      success: true,
      repository: {
        name: forkedRepo.name,
        fullName: forkedRepo.full_name,
        url: forkedRepo.html_url,
        cloneUrl: forkedRepo.clone_url,
        defaultBranch: forkedRepo.default_branch,
        description: forkedRepo.description,
        id: forkedRepo.id,
      },
      user: {
        login: user.login,
        name: user.name,
        avatarUrl: user.avatar_url,
      }
    });

  } catch (error: any) {
    console.error('Fork repository error:', error);
    
    // Handle specific GitHub API errors
    if (error.status === 403) {
      return NextResponse.json({ error: 'Insufficient GitHub permissions' }, { status: 403 });
    }
    
    if (error.status === 422) {
      return NextResponse.json({ error: 'Repository already exists or invalid name' }, { status: 422 });
    }

    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Please sign in with GitHub' }, { status: 401 });
    }

    return NextResponse.json(
      { error: error.message || 'Failed to fork repository' },
      { status: 500 }
    );
  }
}