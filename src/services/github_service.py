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
    
    async def get_repository_details(self, username: str, repo_name: str) -> Dict[str, Any]:
        """Get detailed repository information"""
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.base_url}/repos/{username}/{repo_name}",
                headers=self.headers
            )
            response.raise_for_status()
            return response.json()
    
    async def get_repository_contributors(self, username: str, repo_name: str, limit: int = 50) -> List[Dict[str, Any]]:
        """Fetch repository contributors"""
        contributors = []
        page = 1
        per_page = 100
        
        async with httpx.AsyncClient() as client:
            while len(contributors) < limit:
                try:
                    response = await client.get(
                        f"{self.base_url}/repos/{username}/{repo_name}/contributors",
                        headers=self.headers,
                        params={"page": page, "per_page": per_page}
                    )
                    response.raise_for_status()
                    page_contributors = response.json()
                    
                    if not page_contributors:
                        break
                    
                    contributors.extend(page_contributors)
                    page += 1
                    
                    if len(page_contributors) < per_page:
                        break
                except httpx.HTTPStatusError:
                    break
        
        return contributors[:limit]
    
    async def get_repository_issues(self, username: str, repo_name: str, state: str = "all", limit: int = 50) -> List[Dict[str, Any]]:
        """Fetch repository issues"""
        issues = []
        page = 1
        per_page = 100
        
        async with httpx.AsyncClient() as client:
            while len(issues) < limit:
                try:
                    response = await client.get(
                        f"{self.base_url}/repos/{username}/{repo_name}/issues",
                        headers=self.headers,
                        params={"page": page, "per_page": per_page, "state": state}
                    )
                    response.raise_for_status()
                    page_issues = response.json()
                    
                    if not page_issues:
                        break
                    
                    issues.extend(page_issues)
                    page += 1
                    
                    if len(page_issues) < per_page:
                        break
                except httpx.HTTPStatusError:
                    break
        
        return issues[:limit]
    
    async def get_repository_pull_requests(self, username: str, repo_name: str, state: str = "all", limit: int = 50) -> List[Dict[str, Any]]:
        """Fetch repository pull requests"""
        prs = []
        page = 1
        per_page = 100
        
        async with httpx.AsyncClient() as client:
            while len(prs) < limit:
                try:
                    response = await client.get(
                        f"{self.base_url}/repos/{username}/{repo_name}/pulls",
                        headers=self.headers,
                        params={"page": page, "per_page": per_page, "state": state}
                    )
                    response.raise_for_status()
                    page_prs = response.json()
                    
                    if not page_prs:
                        break
                    
                    prs.extend(page_prs)
                    page += 1
                    
                    if len(page_prs) < per_page:
                        break
                except httpx.HTTPStatusError:
                    break
        
        return prs[:limit]
    
    async def get_repository_readme(self, username: str, repo_name: str) -> Optional[str]:
        """Fetch repository README content"""
        async with httpx.AsyncClient() as client:
            try:
                response = await client.get(
                    f"{self.base_url}/repos/{username}/{repo_name}/readme",
                    headers=self.headers
                )
                response.raise_for_status()
                readme_data = response.json()
                
                import base64
                content = base64.b64decode(readme_data.get('content', '')).decode('utf-8')
                return content
            except:
                return None
    
    async def analyze_repository(self, username: str, repo_name: str) -> Dict[str, Any]:
        """Comprehensive repository analysis"""
        import asyncio
        
        # Fetch all repository data in parallel
        repo_task = self.get_repository_details(username, repo_name)
        languages_task = self.get_repository_languages(username, repo_name)
        commits_task = self.get_repository_commits(username, repo_name, limit=100)
        contributors_task = self.get_repository_contributors(username, repo_name, limit=50)
        issues_task = self.get_repository_issues(username, repo_name, limit=50)
        prs_task = self.get_repository_pull_requests(username, repo_name, limit=50)
        readme_task = self.get_repository_readme(username, repo_name)
        
        repo, languages, commits, contributors, issues, prs, readme = await asyncio.gather(
            repo_task, languages_task, commits_task, contributors_task,
            issues_task, prs_task, readme_task,
            return_exceptions=True
        )
        
        # Handle potential errors
        if isinstance(repo, Exception):
            raise repo
        if isinstance(languages, Exception):
            languages = {}
        if isinstance(commits, Exception):
            commits = []
        if isinstance(contributors, Exception):
            contributors = []
        if isinstance(issues, Exception):
            issues = []
        if isinstance(prs, Exception):
            prs = []
        if isinstance(readme, Exception):
            readme = None
        
        # Calculate commit activity timeline
        commit_dates = {}
        for commit in commits:
            if commit.get('commit', {}).get('author', {}).get('date'):
                date_str = commit['commit']['author']['date'][:10]
                commit_dates[date_str] = commit_dates.get(date_str, 0) + 1
        
        # Contributor statistics
        total_contributions = sum(c.get('contributions', 0) for c in contributors)
        
        # Issue and PR statistics
        open_issues = [i for i in issues if i.get('state') == 'open']
        closed_issues = [i for i in issues if i.get('state') == 'closed']
        open_prs = [pr for pr in prs if pr.get('state') == 'open']
        closed_prs = [pr for pr in prs if pr.get('state') == 'closed']
        
        return {
            'repository': repo,
            'languages': languages,
            'commits': commits,
            'contributors': contributors,
            'issues': issues,
            'pull_requests': prs,
            'readme': readme,
            'statistics': {
                'stars': repo.get('stargazers_count', 0),
                'forks': repo.get('forks_count', 0),
                'watchers': repo.get('watchers_count', 0),
                'open_issues': len(open_issues),
                'closed_issues': len(closed_issues),
                'open_prs': len(open_prs),
                'closed_prs': len(closed_prs),
                'total_commits': len(commits),
                'total_contributors': len(contributors),
                'total_contributions': total_contributions,
                'size_kb': repo.get('size', 0),
                'default_branch': repo.get('default_branch', 'main'),
                'has_wiki': repo.get('has_wiki', False),
                'has_pages': repo.get('has_pages', False),
                'has_downloads': repo.get('has_downloads', False),
            },
            'commit_timeline': commit_dates,
            'top_contributors': contributors[:10]
        }
    
    async def search_developers(
        self, 
        language: Optional[str] = None, 
        location: Optional[str] = None, 
        min_followers: int = 10,
        limit: int = 30
    ) -> List[Dict[str, Any]]:
        """Search for developers based on criteria"""
        query_parts = []
        
        if language:
            query_parts.append(f"language:{language}")
        if location:
            query_parts.append(f"location:{location}")
        if min_followers > 0:
            query_parts.append(f"followers:>={min_followers}")
        
        query_parts.append("type:user")
        query = " ".join(query_parts)
        
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.base_url}/search/users",
                headers=self.headers,
                params={
                    "q": query,
                    "sort": "followers",
                    "order": "desc",
                    "per_page": min(limit, 100)
                }
            )
            response.raise_for_status()
            data = response.json()
            
            users = data.get('items', [])
            
            detailed_users = []
            for user in users[:limit]:
                try:
                    user_details = await self.get_user_profile(user['login'])
                    detailed_users.append(user_details)
                except:
                    detailed_users.append(user)
            
            return detailed_users
