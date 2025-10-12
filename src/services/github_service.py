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
    
    async def analyze_contributor_network(self, username: str) -> Dict[str, Any]:
        """Analyze user's contributor network and collaboration patterns"""
        import asyncio
        from collections import defaultdict
        
        # Get user's repositories
        repos = await self.get_user_repositories(username)
        
        # Track collaborators across all repos
        collaborator_stats = defaultdict(lambda: {
            'name': '',
            'avatar_url': '',
            'contributions': 0,
            'repos_shared': set(),
            'profile_url': ''
        })
        
        # Analyze contributors for each repository (limit to top 20 repos for performance)
        for repo in repos[:20]:
            if not repo.get('fork', False):  # Skip forked repos
                try:
                    contributors = await self.get_repository_contributors(username, repo['name'], limit=30)
                    
                    for contributor in contributors:
                        if contributor.get('login') and contributor['login'].lower() != username.lower():
                            login = contributor['login']
                            collaborator_stats[login]['name'] = login
                            collaborator_stats[login]['avatar_url'] = contributor.get('avatar_url', '')
                            collaborator_stats[login]['contributions'] += contributor.get('contributions', 0)
                            collaborator_stats[login]['repos_shared'].add(repo['name'])
                            collaborator_stats[login]['profile_url'] = contributor.get('html_url', '')
                except:
                    continue
        
        # Convert to list and format
        collaborators = []
        for login, stats in collaborator_stats.items():
            collaborators.append({
                'login': login,
                'name': stats['name'],
                'avatar_url': stats['avatar_url'],
                'profile_url': stats['profile_url'],
                'total_contributions': stats['contributions'],
                'repos_count': len(stats['repos_shared']),
                'repos_shared': list(stats['repos_shared'])
            })
        
        # Sort by repos_count (most collaborative) then contributions
        collaborators.sort(key=lambda x: (x['repos_count'], x['total_contributions']), reverse=True)
        
        # Get top collaborators
        top_collaborators = collaborators[:10]
        
        # Calculate network statistics
        total_collaborators = len(collaborators)
        total_contributions = sum(c['total_contributions'] for c in collaborators)
        avg_contributions_per_collaborator = total_contributions / total_collaborators if total_collaborators > 0 else 0
        
        # Find most collaborative repos (repos with most contributors)
        repo_contributor_count = defaultdict(int)
        for collab in collaborators:
            for repo in collab['repos_shared']:
                repo_contributor_count[repo] += 1
        
        most_collaborative_repos = sorted(
            repo_contributor_count.items(), 
            key=lambda x: x[1], 
            reverse=True
        )[:5]
        
        return {
            'top_collaborators': top_collaborators,
            'total_collaborators': total_collaborators,
            'total_contributions': total_contributions,
            'avg_contributions_per_collaborator': round(avg_contributions_per_collaborator, 1),
            'most_collaborative_repos': [
                {'name': repo, 'collaborators': count} 
                for repo, count in most_collaborative_repos
            ],
            'collaboration_score': min(100, int((total_collaborators / 50) * 100)) if total_collaborators > 0 else 0,
            'network_strength': 'Strong' if total_collaborators >= 20 else 'Moderate' if total_collaborators >= 10 else 'Developing'
        }
    
    async def get_activity_heatmap(self, username: str, days: int = 365) -> Dict[str, Any]:
        """Get user's activity heatmap data for the past N days"""
        from datetime import datetime, timedelta
        from collections import defaultdict
        
        # Get user events
        events = await self.get_user_events(username, limit=300)
        
        # Initialize date range
        end_date = datetime.now()
        start_date = end_date - timedelta(days=days)
        
        # Track activity by date
        activity_by_date = defaultdict(lambda: {
            'total_events': 0,
            'commits': 0,
            'prs': 0,
            'issues': 0,
            'reviews': 0,
            'other': 0
        })
        
        # Process events
        for event in events:
            if event.get('created_at'):
                event_date = datetime.strptime(event['created_at'], '%Y-%m-%dT%H:%M:%SZ')
                date_key = event_date.strftime('%Y-%m-%d')
                
                event_type = event.get('type', '')
                activity_by_date[date_key]['total_events'] += 1
                
                if event_type == 'PushEvent':
                    # Count commits
                    commits = event.get('payload', {}).get('commits', [])
                    activity_by_date[date_key]['commits'] += len(commits)
                elif event_type == 'PullRequestEvent':
                    activity_by_date[date_key]['prs'] += 1
                elif event_type in ['IssuesEvent', 'IssueCommentEvent']:
                    activity_by_date[date_key]['issues'] += 1
                elif event_type == 'PullRequestReviewEvent':
                    activity_by_date[date_key]['reviews'] += 1
                else:
                    activity_by_date[date_key]['other'] += 1
        
        # Convert to list format
        heatmap_data = []
        current_date = start_date
        while current_date <= end_date:
            date_key = current_date.strftime('%Y-%m-%d')
            day_data = activity_by_date.get(date_key, {
                'total_events': 0,
                'commits': 0,
                'prs': 0,
                'issues': 0,
                'reviews': 0,
                'other': 0
            })
            
            heatmap_data.append({
                'date': date_key,
                'day_of_week': current_date.strftime('%A'),
                'week_of_year': current_date.isocalendar()[1],
                'month': current_date.strftime('%B'),
                **day_data
            })
            
            current_date += timedelta(days=1)
        
        # Calculate statistics
        total_active_days = sum(1 for d in heatmap_data if d['total_events'] > 0)
        total_events = sum(d['total_events'] for d in heatmap_data)
        total_commits = sum(d['commits'] for d in heatmap_data)
        max_events_day = max(heatmap_data, key=lambda x: x['total_events']) if heatmap_data else None
        
        # Get streak information
        current_streak = 0
        longest_streak = 0
        temp_streak = 0
        
        for day in reversed(heatmap_data):
            if day['total_events'] > 0:
                temp_streak += 1
                if current_streak == 0:
                    current_streak = temp_streak
            else:
                if temp_streak > longest_streak:
                    longest_streak = temp_streak
                temp_streak = 0
        
        longest_streak = max(longest_streak, temp_streak)
        
        return {
            'heatmap_data': heatmap_data,
            'statistics': {
                'total_active_days': total_active_days,
                'total_events': total_events,
                'total_commits': total_commits,
                'avg_events_per_day': round(total_events / days, 2) if days > 0 else 0,
                'current_streak': current_streak,
                'longest_streak': longest_streak,
                'most_active_day': max_events_day['date'] if max_events_day else None,
                'max_events_in_day': max_events_day['total_events'] if max_events_day else 0
            },
            'date_range': {
                'start': start_date.strftime('%Y-%m-%d'),
                'end': end_date.strftime('%Y-%m-%d'),
                'days': days
            }
        }
