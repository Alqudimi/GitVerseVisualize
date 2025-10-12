const API_BASE = "/api/github";

class GitHubService {
  private async fetchAPI(endpoint: string) {
    const response = await fetch(`${API_BASE}${endpoint}`);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: response.statusText }));
      if (response.status === 404) {
        throw new Error("User not found");
      }
      if (response.status === 403) {
        throw new Error("API rate limit exceeded. Please try again later.");
      }
      throw new Error(errorData.error || `API error: ${response.statusText}`);
    }

    return response.json();
  }

  async getUser(username: string) {
    return this.fetchAPI(`/user/${username}`);
  }

  async getRepositories(username: string) {
    return this.fetchAPI(`/repos/${username}`);
  }

  async getUserEvents(username: string) {
    return this.fetchAPI(`/events/${username}`);
  }

  async getContributions(username: string) {
    return this.fetchAPI(`/contributions/${username}`);
  }
}

export const githubService = new GitHubService();
