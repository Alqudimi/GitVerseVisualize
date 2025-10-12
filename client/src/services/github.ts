const GITHUB_API_BASE = "https://api.github.com";

class GitHubService {
  private async fetchGitHub(endpoint: string) {
    const headers: HeadersInit = {
      "Accept": "application/vnd.github.v3+json",
      "User-Agent": "GitHub-Visualizer",
    };

    const response = await fetch(`${GITHUB_API_BASE}${endpoint}`, {
      headers,
    });

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error("User not found");
      }
      if (response.status === 403) {
        throw new Error("API rate limit exceeded. Please try again later.");
      }
      throw new Error(`GitHub API error: ${response.statusText}`);
    }

    return response.json();
  }

  async getUser(username: string) {
    return this.fetchGitHub(`/users/${username}`);
  }

  async getRepositories(username: string) {
    const repos = await this.fetchGitHub(`/users/${username}/repos?sort=updated&per_page=50`);
    
    // Filter out forks and sort by stars
    return repos
      .filter((repo: any) => !repo.fork)
      .sort((a: any, b: any) => b.stargazers_count - a.stargazers_count);
  }

  async getUserEvents(username: string) {
    return this.fetchGitHub(`/users/${username}/events/public?per_page=100`);
  }
}

export const githubService = new GitHubService();
