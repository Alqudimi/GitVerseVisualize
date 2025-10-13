import httpx
import logging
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
    
    async def analyze_pull_requests(self, username: str) -> Dict[str, Any]:
        """Analyze pull request patterns and activity"""
        import asyncio
        
        repos = await self.get_user_repositories(username)
        all_prs = []
        pr_stats = {
            'total_prs': 0,
            'merged_prs': 0,
            'open_prs': 0,
            'closed_prs': 0,
            'total_reviews': 0,
            'repos_with_prs': 0
        }
        
        # Analyze top 15 repositories
        for repo in repos[:15]:
            try:
                async with httpx.AsyncClient() as client:
                    # Get PRs created by user
                    created_response = await client.get(
                        f"{self.base_url}/search/issues",
                        headers=self.headers,
                        params={
                            'q': f'type:pr author:{username} repo:{repo["owner"]["login"]}/{repo["name"]}',
                            'per_page': 100
                        }
                    )
                    
                    if created_response.status_code == 200:
                        created_data = created_response.json()
                        created_prs = created_data.get('items', [])
                        
                        if created_prs:
                            pr_stats['repos_with_prs'] += 1
                            
                        for pr in created_prs:
                            # Check if PR is merged by fetching detailed PR info
                            is_merged = False
                            merged_at = None
                            
                            try:
                                pr_detail_response = await client.get(
                                    f"{self.base_url}/repos/{repo['owner']['login']}/{repo['name']}/pulls/{pr['number']}",
                                    headers=self.headers
                                )
                                if pr_detail_response.status_code == 200:
                                    pr_detail_data = pr_detail_response.json()
                                    is_merged = pr_detail_data.get('merged', False)
                                    merged_at = pr_detail_data.get('merged_at')
                            except:
                                # Fallback: if PR is closed and has a pull_request URL, check if it's merged
                                pass
                            
                            pr_detail = {
                                'number': pr['number'],
                                'title': pr['title'],
                                'state': pr['state'],
                                'created_at': pr['created_at'],
                                'closed_at': pr.get('closed_at') or merged_at,
                                'repository': repo['name'],
                                'repository_url': repo['html_url'],
                                'url': pr['html_url'],
                                'merged': is_merged
                            }
                            
                            all_prs.append(pr_detail)
                            pr_stats['total_prs'] += 1
                            
                            if pr['state'] == 'open':
                                pr_stats['open_prs'] += 1
                            elif is_merged:
                                pr_stats['merged_prs'] += 1
                            else:
                                pr_stats['closed_prs'] += 1
                    
                    # Get PR reviews by user
                    review_response = await client.get(
                        f"{self.base_url}/search/issues",
                        headers=self.headers,
                        params={
                            'q': f'type:pr reviewed-by:{username} repo:{repo["owner"]["login"]}/{repo["name"]}',
                            'per_page': 100
                        }
                    )
                    
                    if review_response.status_code == 200:
                        review_data = review_response.json()
                        pr_stats['total_reviews'] += review_data.get('total_count', 0)
                        
            except Exception as e:
                continue
        
        # Calculate additional metrics
        merge_rate = (pr_stats['merged_prs'] / pr_stats['total_prs'] * 100) if pr_stats['total_prs'] > 0 else 0
        
        # Get merge time statistics
        merge_times = []
        for pr in all_prs:
            if pr['merged'] and pr['closed_at']:
                try:
                    created = datetime.strptime(pr['created_at'], '%Y-%m-%dT%H:%M:%SZ')
                    closed = datetime.strptime(pr['closed_at'], '%Y-%m-%dT%H:%M:%SZ')
                    hours = (closed - created).total_seconds() / 3600
                    merge_times.append(hours)
                except:
                    continue
        
        avg_merge_time_hours = sum(merge_times) / len(merge_times) if merge_times else 0
        
        # Sort PRs by date
        all_prs.sort(key=lambda x: x['created_at'], reverse=True)
        
        return {
            'statistics': {
                **pr_stats,
                'merge_rate_percentage': round(merge_rate, 2),
                'avg_merge_time_hours': round(avg_merge_time_hours, 2),
                'collaboration_score': min(100, round((pr_stats['total_reviews'] * 2 + pr_stats['merged_prs']) / 3, 2))
            },
            'recent_prs': all_prs[:20],
            'repositories_analyzed': min(15, len(repos))
        }
    
    async def analyze_organization(self, org_name: str) -> Dict[str, Any]:
        """Analyze GitHub organization/team data"""
        import asyncio
        
        try:
            async with httpx.AsyncClient() as client:
                # Get organization details
                org_response = await client.get(
                    f"{self.base_url}/orgs/{org_name}",
                    headers=self.headers
                )
                org_response.raise_for_status()
                org_data = org_response.json()
                
                # Get organization members
                members_response = await client.get(
                    f"{self.base_url}/orgs/{org_name}/members",
                    headers=self.headers,
                    params={'per_page': 100}
                )
                members_response.raise_for_status()
                members = members_response.json()
                
                # Get organization repositories
                repos_response = await client.get(
                    f"{self.base_url}/orgs/{org_name}/repos",
                    headers=self.headers,
                    params={'per_page': 100, 'sort': 'updated'}
                )
                repos_response.raise_for_status()
                repos = repos_response.json()
                
                # Calculate statistics
                total_stars = sum(repo.get('stargazers_count', 0) for repo in repos)
                total_forks = sum(repo.get('forks_count', 0) for repo in repos)
                total_watchers = sum(repo.get('watchers_count', 0) for repo in repos)
                
                # Language distribution
                language_stats = {}
                for repo in repos:
                    if repo.get('language'):
                        language_stats[repo['language']] = language_stats.get(repo['language'], 0) + 1
                
                # Get member details for top contributors
                member_details = []
                for member in members[:20]:  # Limit to top 20
                    try:
                        member_resp = await client.get(
                            f"{self.base_url}/users/{member['login']}",
                            headers=self.headers
                        )
                        if member_resp.status_code == 200:
                            member_details.append(member_resp.json())
                    except:
                        continue
                
                # Calculate team diversity metrics
                locations = {}
                companies = {}
                for member in member_details:
                    if member.get('location'):
                        loc = member['location']
                        locations[loc] = locations.get(loc, 0) + 1
                    if member.get('company'):
                        comp = member['company'].strip('@').lower()
                        companies[comp] = companies.get(comp, 0) + 1
                
                return {
                    'organization': org_data,
                    'statistics': {
                        'total_members': len(members),
                        'total_repos': len(repos),
                        'total_stars': total_stars,
                        'total_forks': total_forks,
                        'total_watchers': total_watchers,
                        'avg_stars_per_repo': round(total_stars / len(repos), 2) if repos else 0,
                        'unique_locations': len(locations),
                        'unique_companies': len(companies)
                    },
                    'language_distribution': language_stats,
                    'members': member_details,
                    'top_locations': sorted(locations.items(), key=lambda x: x[1], reverse=True)[:5],
                    'top_companies': sorted(companies.items(), key=lambda x: x[1], reverse=True)[:5],
                    'top_repos': sorted(repos, key=lambda x: x.get('stargazers_count', 0), reverse=True)[:10]
                }
        except Exception as e:
            raise Exception(f"Failed to analyze organization: {str(e)}")
    
    async def get_technology_trends(self, username: str) -> Dict[str, Any]:
        """Track technology adoption and usage trends"""
        repos = await self.get_user_repositories(username)
        
        trends = {}
        yearly_tech = {}
        
        for repo in repos:
            if repo.get('language') and repo.get('created_at'):
                year = repo['created_at'][:4]
                lang = repo['language']
                
                if year not in yearly_tech:
                    yearly_tech[year] = {}
                yearly_tech[year][lang] = yearly_tech[year].get(lang, 0) + 1
                
                if lang not in trends:
                    trends[lang] = {'count': 0, 'first_used': year, 'last_used': year, 'repos': []}
                
                trends[lang]['count'] += 1
                trends[lang]['repos'].append(repo['name'])
                if year < trends[lang]['first_used']:
                    trends[lang]['first_used'] = year
                if year > trends[lang]['last_used']:
                    trends[lang]['last_used'] = year
        
        return {
            'technology_trends': trends,
            'yearly_adoption': yearly_tech,
            'total_technologies': len(trends),
            'most_used': max(trends.items(), key=lambda x: x[1]['count'])[0] if trends else None
        }
    
    async def calculate_achievements(self, username: str) -> Dict[str, Any]:
        """Calculate developer achievements and badges"""
        user = await self.get_user_profile(username)
        repos = await self.get_user_repositories(username)
        events = await self.get_user_events(username, limit=300)
        
        achievements = []
        stats = {
            'total_stars': sum(r.get('stargazers_count', 0) for r in repos),
            'total_forks': sum(r.get('forks_count', 0) for r in repos),
            'total_repos': len(repos),
            'languages': len(set(r.get('language') for r in repos if r.get('language')))
        }
        
        if stats['total_stars'] >= 100:
            achievements.append({'name': 'Star Collector', 'description': 'Earned 100+ stars', 'icon': 'fa-star', 'color': 'yellow'})
        if stats['total_repos'] >= 50:
            achievements.append({'name': 'Prolific Creator', 'description': '50+ repositories', 'icon': 'fa-code', 'color': 'blue'})
        if stats['languages'] >= 5:
            achievements.append({'name': 'Polyglot', 'description': '5+ programming languages', 'icon': 'fa-language', 'color': 'purple'})
        if user.get('followers', 0) >= 100:
            achievements.append({'name': 'Influencer', 'description': '100+ followers', 'icon': 'fa-users', 'color': 'pink'})
        if len(events) >= 200:
            achievements.append({'name': 'Active Contributor', 'description': 'High activity', 'icon': 'fa-fire', 'color': 'orange'})
        
        commit_count = len([e for e in events if e['type'] == 'PushEvent'])
        if commit_count >= 100:
            achievements.append({'name': 'Commit Master', 'description': '100+ recent commits', 'icon': 'fa-code-commit', 'color': 'green'})
        
        return {
            'achievements': achievements,
            'statistics': stats,
            'achievement_count': len(achievements),
            'level': 'Bronze' if len(achievements) < 3 else ('Silver' if len(achievements) < 5 else 'Gold')
        }
    
    async def analyze_issue_health(self, username: str) -> Dict[str, Any]:
        """Analyze issue health and support responsiveness across user's repositories"""
        import asyncio
        import statistics
        
        # Get user repos
        repos = await self.get_user_repositories(username)
        
        # Filter non-forked repos with at least one issue
        active_repos = [r for r in repos if not r.get('fork', False) and r.get('open_issues_count', 0) > 0][:15]
        
        all_issues = []
        repo_issue_data = []
        
        # Fetch issues from top repositories
        for repo in active_repos:
            try:
                issues = await self.get_repository_issues(username, repo['name'], state="all", limit=100)
                
                # Filter out pull requests (GitHub API returns PRs in issues endpoint)
                actual_issues = [i for i in issues if not i.get('pull_request')]
                
                if actual_issues:
                    open_issues = [i for i in actual_issues if i.get('state') == 'open']
                    closed_issues = [i for i in actual_issues if i.get('state') == 'closed']
                    
                    # Calculate stale issues (open for more than 90 days)
                    stale_count = 0
                    now = datetime.now()
                    for issue in open_issues:
                        created_at = datetime.strptime(issue['created_at'], '%Y-%m-%dT%H:%M:%SZ')
                        age_days = (now - created_at).days
                        if age_days > 90:
                            stale_count += 1
                    
                    # Calculate median response time for closed issues
                    response_times = []
                    for issue in closed_issues[:20]:  # Sample recent closed issues
                        try:
                            # Get issue timeline to find first response
                            async with httpx.AsyncClient() as client:
                                timeline_response = await client.get(
                                    f"{self.base_url}/repos/{username}/{repo['name']}/issues/{issue['number']}/timeline",
                                    headers={**self.headers, "Accept": "application/vnd.github.mockingbird-preview+json"}
                                )
                                if timeline_response.status_code == 200:
                                    timeline = timeline_response.json()
                                    
                                    created_at = datetime.strptime(issue['created_at'], '%Y-%m-%dT%H:%M:%SZ')
                                    
                                    # Find first comment or labeled event (first response)
                                    for event in timeline:
                                        if event.get('event') in ['commented', 'labeled', 'assigned']:
                                            event_time = datetime.strptime(event['created_at'], '%Y-%m-%dT%H:%M:%SZ')
                                            response_time_hours = (event_time - created_at).total_seconds() / 3600
                                            response_times.append(response_time_hours)
                                            break
                        except:
                            pass
                    
                    repo_issue_data.append({
                        'repo_name': repo['name'],
                        'repo_stars': repo.get('stargazers_count', 0),
                        'total_issues': len(actual_issues),
                        'open_issues': len(open_issues),
                        'closed_issues': len(closed_issues),
                        'stale_issues': stale_count,
                        'avg_response_time_hours': statistics.median(response_times) if response_times else None,
                        'issue_close_rate': (len(closed_issues) / len(actual_issues) * 100) if actual_issues else 0
                    })
                    
                    all_issues.extend(actual_issues)
                    
            except Exception as e:
                logging.error(f"Error fetching issues for {repo['name']}: {e}")
                continue
        
        # Calculate overall statistics
        total_open = sum(r['open_issues'] for r in repo_issue_data)
        total_closed = sum(r['closed_issues'] for r in repo_issue_data)
        total_stale = sum(r['stale_issues'] for r in repo_issue_data)
        
        response_times = [r['avg_response_time_hours'] for r in repo_issue_data if r['avg_response_time_hours'] is not None]
        median_response_hours = statistics.median(response_times) if response_times else None
        
        close_rates = [r['issue_close_rate'] for r in repo_issue_data if r['issue_close_rate'] > 0]
        avg_close_rate = statistics.mean(close_rates) if close_rates else 0
        
        # Calculate health score (0-100)
        health_score = 0
        if total_open + total_closed > 0:
            # 40 points for close rate
            health_score += min(40, avg_close_rate * 0.4)
            
            # 30 points for low stale percentage
            stale_percentage = (total_stale / total_open * 100) if total_open > 0 else 0
            health_score += max(0, 30 - (stale_percentage * 0.3))
            
            # 30 points for fast response time
            if median_response_hours is not None:
                if median_response_hours < 24:
                    health_score += 30
                elif median_response_hours < 72:
                    health_score += 20
                elif median_response_hours < 168:
                    health_score += 10
        
        return {
            'summary': {
                'total_issues': len(all_issues),
                'total_open': total_open,
                'total_closed': total_closed,
                'total_stale': total_stale,
                'stale_percentage': round((total_stale / total_open * 100) if total_open > 0 else 0, 1),
                'avg_close_rate': round(avg_close_rate, 1),
                'median_response_hours': round(median_response_hours, 1) if median_response_hours else None,
                'health_score': round(health_score, 0),
                'analyzed_repos': len(repo_issue_data)
            },
            'repository_breakdown': sorted(repo_issue_data, key=lambda x: x['open_issues'], reverse=True),
            'recent_issues': sorted(all_issues, key=lambda x: x['created_at'], reverse=True)[:30]
        }
    
    async def analyze_release_cadence(self, username: str) -> Dict[str, Any]:
        """Analyze release cadence and delivery patterns across user's repositories"""
        import statistics
        
        # Get user repos
        repos = await self.get_user_repositories(username)
        
        # Filter non-forked repos
        owned_repos = [r for r in repos if not r.get('fork', False)][:20]
        
        repo_release_data = []
        all_releases = []
        dormant_repos = []
        
        for repo in owned_repos:
            try:
                # Fetch releases
                async with httpx.AsyncClient() as client:
                    response = await client.get(
                        f"{self.base_url}/repos/{username}/{repo['name']}/releases",
                        headers=self.headers,
                        params={"per_page": 100}
                    )
                    releases = response.json() if response.status_code == 200 else []
                    
                    # Fetch tags as fallback
                    tag_response = await client.get(
                        f"{self.base_url}/repos/{username}/{repo['name']}/tags",
                        headers=self.headers,
                        params={"per_page": 100}
                    )
                    tags = tag_response.json() if tag_response.status_code == 200 else []
                
                # Get commits for lead time calculation
                commits = await self.get_repository_commits(username, repo['name'], limit=50)
                
                # Calculate metrics
                release_count = len(releases)
                tag_count = len(tags)
                total_releases = max(release_count, tag_count)
                
                if releases:
                    # Calculate time between releases
                    release_dates = [datetime.strptime(r['published_at'] or r['created_at'], '%Y-%m-%dT%H:%M:%SZ') for r in releases if r.get('published_at') or r.get('created_at')]
                    release_dates.sort()
                    
                    intervals = []
                    for i in range(1, len(release_dates)):
                        interval_days = (release_dates[i] - release_dates[i-1]).days
                        intervals.append(interval_days)
                    
                    avg_interval = statistics.mean(intervals) if intervals else None
                    latest_release_date = release_dates[-1] if release_dates else None
                    days_since_release = (datetime.now() - latest_release_date).days if latest_release_date else None
                else:
                    avg_interval = None
                    latest_release_date = None
                    days_since_release = None
                
                # Calculate commit velocity
                if commits:
                    recent_commit_dates = [datetime.strptime(c['commit']['author']['date'], '%Y-%m-%dT%H:%M:%SZ') for c in commits if c.get('commit', {}).get('author', {}).get('date')]
                    if recent_commit_dates:
                        recent_commit_dates.sort()
                        days_span = (recent_commit_dates[-1] - recent_commit_dates[0]).days
                        commit_velocity = len(recent_commit_dates) / max(days_span, 1)
                    else:
                        commit_velocity = 0
                else:
                    commit_velocity = 0
                
                # Check if repo is dormant (no activity in 180 days)
                last_updated = datetime.strptime(repo['updated_at'], '%Y-%m-%dT%H:%M:%SZ')
                days_inactive = (datetime.now() - last_updated).days
                is_dormant = days_inactive > 180
                
                if is_dormant:
                    dormant_repos.append({
                        'repo_name': repo['name'],
                        'days_inactive': days_inactive,
                        'stars': repo.get('stargazers_count', 0)
                    })
                
                repo_data = {
                    'repo_name': repo['name'],
                    'repo_stars': repo.get('stargazers_count', 0),
                    'release_count': total_releases,
                    'avg_release_interval_days': round(avg_interval, 1) if avg_interval else None,
                    'days_since_last_release': days_since_release,
                    'commit_velocity': round(commit_velocity, 2),
                    'is_dormant': is_dormant,
                    'last_updated': repo['updated_at']
                }
                
                repo_release_data.append(repo_data)
                all_releases.extend(releases)
                
            except Exception as e:
                logging.error(f"Error fetching releases for {repo['name']}: {e}")
                continue
        
        # Calculate overall statistics
        total_releases_count = sum(r['release_count'] for r in repo_release_data)
        repos_with_releases = [r for r in repo_release_data if r['release_count'] > 0]
        
        avg_intervals = [r['avg_release_interval_days'] for r in repos_with_releases if r['avg_release_interval_days'] is not None]
        overall_avg_interval = statistics.median(avg_intervals) if avg_intervals else None
        
        days_since_last = [r['days_since_last_release'] for r in repos_with_releases if r['days_since_last_release'] is not None]
        median_days_since_last = statistics.median(days_since_last) if days_since_last else None
        
        velocities = [r['commit_velocity'] for r in repo_release_data if r['commit_velocity'] > 0]
        avg_commit_velocity = statistics.mean(velocities) if velocities else 0
        
        # Calculate cadence health score (0-100)
        cadence_score = 0
        
        # 40 points for having releases
        if len(repos_with_releases) > 0:
            release_percentage = len(repos_with_releases) / len(repo_release_data) * 100
            cadence_score += min(40, release_percentage * 0.4)
        
        # 30 points for consistent release intervals (30-90 days ideal)
        if overall_avg_interval:
            if 30 <= overall_avg_interval <= 90:
                cadence_score += 30
            elif 15 <= overall_avg_interval < 30 or 90 < overall_avg_interval <= 180:
                cadence_score += 20
            elif overall_avg_interval < 15 or overall_avg_interval > 180:
                cadence_score += 10
        
        # 30 points for low dormant repo percentage
        dormant_percentage = (len(dormant_repos) / len(repo_release_data) * 100) if repo_release_data else 0
        cadence_score += max(0, 30 - (dormant_percentage * 0.3))
        
        return {
            'summary': {
                'total_releases': total_releases_count,
                'repos_with_releases': len(repos_with_releases),
                'total_repos_analyzed': len(repo_release_data),
                'release_percentage': round((len(repos_with_releases) / len(repo_release_data) * 100) if repo_release_data else 0, 1),
                'avg_release_interval_days': round(overall_avg_interval, 1) if overall_avg_interval else None,
                'median_days_since_last_release': round(median_days_since_last, 1) if median_days_since_last else None,
                'avg_commit_velocity': round(avg_commit_velocity, 2),
                'dormant_repos_count': len(dormant_repos),
                'cadence_score': round(cadence_score, 0)
            },
            'repository_breakdown': sorted(repo_release_data, key=lambda x: x['release_count'], reverse=True),
            'dormant_repos': sorted(dormant_repos, key=lambda x: x['days_inactive'], reverse=True),
            'recent_releases': sorted(all_releases, key=lambda x: x.get('published_at') or x.get('created_at'), reverse=True)[:20]
        }
