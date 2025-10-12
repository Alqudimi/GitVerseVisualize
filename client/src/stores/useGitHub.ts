import { create } from "zustand";
import { GitHubUser, GitHubRepository, ContributionDay } from "../types/github";

interface GitHubState {
  user: GitHubUser | null;
  repositories: GitHubRepository[];
  contributions: ContributionDay[];
  isLoading: boolean;
  error: string | null;

  // Actions
  setUser: (user: GitHubUser) => void;
  setRepositories: (repos: GitHubRepository[]) => void;
  setContributions: (contributions: ContributionDay[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useGitHub = create<GitHubState>((set) => ({
  user: null,
  repositories: [],
  contributions: [],
  isLoading: false,
  error: null,

  setUser: (user) => set({ user }),
  setRepositories: (repositories) => set({ repositories }),
  setContributions: (contributions) => set({ contributions }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  reset: () =>
    set({
      user: null,
      repositories: [],
      contributions: [],
      isLoading: false,
      error: null,
    }),
}));
