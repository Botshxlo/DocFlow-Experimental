// lib/github.ts
import { Octokit } from '@octokit/rest';

export function createGitHubClient(accessToken: string) {
  return new Octokit({
    auth: accessToken,
  });
}

export async function forkRepository(
  octokit: Octokit,
  owner: string,
  repo: string,
  options?: {
    name?: string;
    description?: string;
  }
) {
  try {
    // Fork the repository
    const { data: forkedRepo } = await octokit.rest.repos.createFork({
      owner,
      repo,
    });

    // If we want to rename or update the description
    if (options?.name || options?.description) {
      const { data: updatedRepo } = await octokit.rest.repos.update({
        owner: forkedRepo.owner.login,
        repo: forkedRepo.name,
        ...(options.name && { name: options.name }),
        ...(options.description && { description: options.description }),
      });
      return updatedRepo;
    }

    return forkedRepo;
  } catch (error) {
    console.error('Fork error:', error);
    throw error;
  }
}

export async function getUserInfo(octokit: Octokit) {
  const { data } = await octokit.rest.users.getAuthenticated();
  return data;
}