import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { getUncachableGitHubClient } from "./github";

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/github/user/:username", async (req, res) => {
    try {
      const { username } = req.params;
      const octokit = await getUncachableGitHubClient();
      
      const { data } = await octokit.users.getByUsername({ username });
      res.json(data);
    } catch (error: any) {
      console.error("Error fetching GitHub user:", error);
      if (error.status === 404) {
        res.status(404).json({ error: "User not found" });
      } else if (error.status === 403) {
        res.status(403).json({ error: "API rate limit exceeded" });
      } else {
        res.status(500).json({ error: error.message || "Failed to fetch user data" });
      }
    }
  });

  app.get("/api/github/repos/:username", async (req, res) => {
    try {
      const { username } = req.params;
      const octokit = await getUncachableGitHubClient();
      
      const { data } = await octokit.repos.listForUser({
        username,
        sort: 'updated',
        per_page: 50
      });
      
      const filteredRepos = data
        .filter((repo: any) => !repo.fork)
        .sort((a: any, b: any) => b.stargazers_count - a.stargazers_count);
      
      res.json(filteredRepos);
    } catch (error: any) {
      console.error("Error fetching GitHub repos:", error);
      if (error.status === 404) {
        res.status(404).json({ error: "User not found" });
      } else if (error.status === 403) {
        res.status(403).json({ error: "API rate limit exceeded" });
      } else {
        res.status(500).json({ error: error.message || "Failed to fetch repositories" });
      }
    }
  });

  app.get("/api/github/events/:username", async (req, res) => {
    try {
      const { username } = req.params;
      const octokit = await getUncachableGitHubClient();
      
      const { data } = await octokit.activity.listPublicEventsForUser({
        username,
        per_page: 100
      });
      
      res.json(data);
    } catch (error: any) {
      console.error("Error fetching GitHub events:", error);
      if (error.status === 404) {
        res.status(404).json({ error: "User not found" });
      } else if (error.status === 403) {
        res.status(403).json({ error: "API rate limit exceeded" });
      } else {
        res.status(500).json({ error: error.message || "Failed to fetch events" });
      }
    }
  });

  app.get("/api/github/contributions/:username", async (req, res) => {
    try {
      const { username } = req.params;
      const octokit = await getUncachableGitHubClient();
      
      const allEvents: any[] = [];
      const maxPages = 10;
      
      for (let page = 1; page <= maxPages; page++) {
        const { data: events } = await octokit.activity.listPublicEventsForUser({
          username,
          per_page: 100,
          page
        });
        
        if (events.length === 0) break;
        allEvents.push(...events);
        
        if (events.length < 100) break;
      }
      
      const contributionMap = new Map<string, number>();
      const now = new Date();
      const yearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
      
      allEvents.forEach((event: any) => {
        const eventDate = new Date(event.created_at);
        if (eventDate >= yearAgo) {
          const dateKey = eventDate.toISOString().split('T')[0];
          contributionMap.set(dateKey, (contributionMap.get(dateKey) || 0) + 1);
        }
      });
      
      const contributions = [];
      const maxContributions = Math.max(...Array.from(contributionMap.values()), 1);
      
      for (let d = new Date(yearAgo); d <= now; d.setDate(d.getDate() + 1)) {
        const dateKey = d.toISOString().split('T')[0];
        const count = contributionMap.get(dateKey) || 0;
        contributions.push({
          date: dateKey,
          count,
          intensity: Math.min(Math.floor((count / maxContributions) * 4), 4)
        });
      }
      
      res.json(contributions);
    } catch (error: any) {
      console.error("Error fetching GitHub contributions:", error);
      if (error.status === 404) {
        res.status(404).json({ error: "User not found" });
      } else if (error.status === 403) {
        res.status(403).json({ error: "API rate limit exceeded" });
      } else {
        res.status(500).json({ error: error.message || "Failed to fetch contributions" });
      }
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
