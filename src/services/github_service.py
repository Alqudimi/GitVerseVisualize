import httpx
from typing import Dict, List, Optional, Any
from datetime import datetime, timedelta
import os


class GitHubService:
    def __init__(self):
        self.base_url = "https://api.github.com"
        self.token = os.getenv("GITHUB_TOKEN")
        self.headers = {
            "Accept": "application/vnd.github.v3+json",
        }
        if self.token:
            self.headers["Authorization"] = f"Bearer {self.token}"
    
    async def get_user_profile(self, username: str) -> Dict[str, Any]:
        """Fetch user profile information"""
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.base_url}/users/{username}",
                headers=self.headers
            )
            response.raise_for_status()
            return response.json()
    
    async def get_user_repositories(self, username: str) -> List[Dict[str, Any]]:
        """Fetch all repositories for a user"""
        repos = []
        page = 1
        per_page = 100
        
        async with httpx.AsyncClient() as client:
            while True:
                response = await client.get(
                    f"{self.base_url}/users/{username}/repos",
                    headers=self.headers,
                    params={"page": page, "per_page": per_page, "sort": "updated"}
                )
                response.raise_for_status()
                page_repos = response.json()
                
                if not page_repos:
                    break
                
                repos.extend(page_repos)
                page += 1
        
        return repos
    
    async def get_user_events(self, username: str, limit: int = 100) -> List[Dict[str, Any]]:
        """Fetch recent user events"""
        events = []
        page = 1
        per_page = 100
        
        async with httpx.AsyncClient() as client:
            while len(events) < limit:
                response = await client.get(
                    f"{self.base_url}/users/{username}/events",
                    headers=self.headers,
                    params={"page": page, "per_page": per_page}
                )
                response.raise_for_status()
                page_events = response.json()
                
                if not page_events:
                    break
                
                events.extend(page_events)
                page += 1
                
                if len(page_events) < per_page:
                    break
        
        return events[:limit]
    
    async def get_user_organizations(self, username: str) -> List[Dict[str, Any]]:
        """Fetch user organizations"""
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.base_url}/users/{username}/orgs",
                headers=self.headers
            )
            response.raise_for_status()
            return response.json()
    
    async def get_repository_languages(self, username: str, repo_name: str) -> Dict[str, int]:
        """Fetch repository languages"""
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.base_url}/repos/{username}/{repo_name}/languages",
                headers=self.headers
            )
            response.raise_for_status()
            return response.json()
    
    async def get_repository_commits(self, username: str, repo_name: str, limit: int = 100) -> List[Dict[str, Any]]:
        """Fetch repository commits"""
        commits = []
        page = 1
        per_page = 100
        
        async with httpx.AsyncClient() as client:
            while len(commits) < limit:
                try:
                    response = await client.get(
                        f"{self.base_url}/repos/{username}/{repo_name}/commits",
                        headers=self.headers,
                        params={"page": page, "per_page": per_page}
                    )
                    response.raise_for_status()
                    page_commits = response.json()
                    
                    if not page_commits:
                        break
                    
                    commits.extend(page_commits)
                    page += 1
                    
                    if len(page_commits) < per_page:
                        break
                except httpx.HTTPStatusError:
                    break
        
        return commits[:limit]
    
    async def analyze_user_profile(self, username: str) -> Dict[str, Any]:
        """Comprehensive user profile analysis"""
        profile = await self.get_user_profile(username)
        repos = await self.get_user_repositories(username)
        events = await self.get_user_events(username, limit=100)
        orgs = await self.get_user_organizations(username)
        
        # Calculate statistics
        total_stars = sum(repo.get('stargazers_count', 0) for repo in repos)
        total_forks = sum(repo.get('forks_count', 0) for repo in repos)
        total_watchers = sum(repo.get('watchers_count', 0) for repo in repos)
        
        # Language analysis
        language_stats = {}
        for repo in repos:
            if repo.get('language'):
                language_stats[repo['language']] = language_stats.get(repo['language'], 0) + 1
        
        # Repository size analysis
        total_size = sum(repo.get('size', 0) for repo in repos)
        
        # Activity analysis
        commit_events = [e for e in events if e['type'] == 'PushEvent']
        pr_events = [e for e in events if e['type'] == 'PullRequestEvent']
        issue_events = [e for e in events if e['type'] == 'IssuesEvent']
        
        # Account age
        created_at = datetime.strptime(profile['created_at'], '%Y-%m-%dT%H:%M:%SZ')
        account_age_days = (datetime.now() - created_at).days
        
        return {
            'profile': profile,
            'repositories': repos,
            'organizations': orgs,
            'statistics': {
                'total_repos': profile.get('public_repos', 0),
                'total_gists': profile.get('public_gists', 0),
                'followers': profile.get('followers', 0),
                'following': profile.get('following', 0),
                'total_stars': total_stars,
                'total_forks': total_forks,
                'total_watchers': total_watchers,
                'total_size_kb': total_size,
                'account_age_days': account_age_days,
                'recent_commits': len(commit_events),
                'recent_prs': len(pr_events),
                'recent_issues': len(issue_events),
            },
            'language_distribution': language_stats,
            'recent_activity': events[:30]
        }
