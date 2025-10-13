from fastapi import APIRouter, HTTPException
from src.services.github_service import GitHubService
from src.services.gemini_service import GeminiService
from typing import Dict, Any, Optional

router = APIRouter(prefix="/api", tags=["api"])
github_service = GitHubService()
gemini_service = GeminiService()


@router.get("/health")
async def health_check() -> Dict[str, Any]:
    """Health check endpoint for monitoring"""
    return {
        "status": "healthy",
        "service": "GitHub Profile Analyzer",
        "version": "1.0.0"
    }


@router.get("/user/{username}")
async def get_user_profile(username: str) -> Dict[str, Any]:
    """Get basic user profile"""
    try:
        profile = await github_service.get_user_profile(username)
        return {"success": True, "data": profile}
    except Exception as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/user/{username}/analyze")
async def analyze_user(username: str) -> Dict[str, Any]:
    """Get comprehensive user analysis"""
    try:
        analysis = await github_service.analyze_user_profile(username)
        return {"success": True, "data": analysis}
    except Exception as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/user/{username}/repositories")
async def get_user_repositories(username: str) -> Dict[str, Any]:
    """Get user repositories"""
    try:
        repos = await github_service.get_user_repositories(username)
        return {"success": True, "data": repos}
    except Exception as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/user/{username}/events")
async def get_user_events(username: str, limit: int = 100) -> Dict[str, Any]:
    """Get user events"""
    try:
        events = await github_service.get_user_events(username, limit)
        return {"success": True, "data": events}
    except Exception as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/repo/{username}/{repo_name}/languages")
async def get_repo_languages(username: str, repo_name: str) -> Dict[str, Any]:
    """Get repository languages"""
    try:
        languages = await github_service.get_repository_languages(username, repo_name)
        return {"success": True, "data": languages}
    except Exception as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/repo/{username}/{repo_name}/commits")
async def get_repo_commits(username: str, repo_name: str, limit: int = 100) -> Dict[str, Any]:
    """Get repository commits"""
    try:
        commits = await github_service.get_repository_commits(username, repo_name, limit)
        return {"success": True, "data": commits}
    except Exception as e:
        raise HTTPException(status_code=404, detail=str(e))


# AI-Powered Features
@router.get("/ai/profile-summary/{username}")
async def get_ai_profile_summary(username: str) -> Dict[str, Any]:
    """Get AI-generated developer profile summary"""
    try:
        # Fetch GitHub data
        user = await github_service.get_user_profile(username)
        repos = await github_service.get_user_repositories(username)
        
        # Generate AI summary
        summary = await gemini_service.generate_developer_profile_summary(user, repos)
        
        return {"success": True, "data": summary.model_dump()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/ai/skills-analysis/{username}")
async def get_ai_skills_analysis(username: str) -> Dict[str, Any]:
    """Get AI-powered skills analysis"""
    try:
        # Fetch GitHub data
        repos = await github_service.get_user_repositories(username)
        
        # Aggregate language data from all repos
        languages_data = {}
        for repo in repos[:20]:  # Limit to top 20 repos for performance
            if repo.get('language'):
                languages_data[repo['language']] = languages_data.get(repo['language'], 0) + 1
        
        # Generate AI analysis
        analysis = await gemini_service.analyze_developer_skills(repos, languages_data)
        
        return {"success": True, "data": analysis.model_dump()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/ai/recommendations/{username}")
async def get_ai_recommendations(username: str) -> Dict[str, Any]:
    """Get AI-powered repository recommendations"""
    try:
        # Fetch GitHub data
        user = await github_service.get_user_profile(username)
        repos = await github_service.get_user_repositories(username)
        
        # Get language distribution
        languages_data = {}
        for repo in repos:
            if repo.get('language'):
                languages_data[repo['language']] = languages_data.get(repo['language'], 0) + 1
        
        # Generate recommendations
        recommendations = await gemini_service.recommend_repositories(user, repos, languages_data)
        
        return {"success": True, "data": recommendations.model_dump()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/ai/code-quality/{username}")
async def get_ai_code_quality(username: str) -> Dict[str, Any]:
    """Get AI-powered code quality insights"""
    try:
        # Fetch GitHub data
        repos = await github_service.get_user_repositories(username)
        
        # Get commits from top repositories
        all_commits = []
        for repo in repos[:5]:  # Analyze top 5 repos
            commits = await github_service.get_repository_commits(username, repo['name'], limit=20)
            all_commits.extend(commits)
        
        # Generate quality insights
        insights = await gemini_service.analyze_code_quality(all_commits, repos)
        
        return {"success": True, "data": insights.model_dump()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/ai/compare/{username1}/{username2}")
async def compare_developers(username1: str, username2: str) -> Dict[str, Any]:
    """Compare two developers with AI-powered insights"""
    try:
        import asyncio
        
        # Fetch data for both developers in parallel
        user1_task = github_service.get_user_profile(username1)
        user1_repos_task = github_service.get_user_repositories(username1)
        user1_analysis_task = github_service.analyze_user_profile(username1)
        
        user2_task = github_service.get_user_profile(username2)
        user2_repos_task = github_service.get_user_repositories(username2)
        user2_analysis_task = github_service.analyze_user_profile(username2)
        
        user1, user1_repos, user1_analysis, user2, user2_repos, user2_analysis = await asyncio.gather(
            user1_task, user1_repos_task, user1_analysis_task,
            user2_task, user2_repos_task, user2_analysis_task
        )
        
        # Generate AI comparison
        comparison = await gemini_service.compare_developers(
            user1, user1_repos, user1_analysis['statistics'],
            user2, user2_repos, user2_analysis['statistics']
        )
        
        # Return combined data
        return {
            "success": True,
            "data": {
                "developer1": {
                    "profile": user1,
                    "statistics": user1_analysis['statistics'],
                    "top_repos": user1_repos[:5],
                    "languages": user1_analysis['language_distribution']
                },
                "developer2": {
                    "profile": user2,
                    "statistics": user2_analysis['statistics'],
                    "top_repos": user2_repos[:5],
                    "languages": user2_analysis['language_distribution']
                },
                "comparison": comparison.model_dump()
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/repo/{username}/{repo_name}/analyze")
async def analyze_repository(username: str, repo_name: str) -> Dict[str, Any]:
    """Get comprehensive repository analysis with AI insights"""
    try:
        # Get comprehensive repository data
        repo_analysis = await github_service.analyze_repository(username, repo_name)
        
        # Generate AI insights
        ai_insights = await gemini_service.analyze_repository_deep(
            repo_analysis['repository'],
            repo_analysis['languages'],
            repo_analysis['commits'],
            repo_analysis['contributors'],
            repo_analysis['issues'],
            repo_analysis['pull_requests'],
            repo_analysis['readme']
        )
        
        return {
            "success": True,
            "data": {
                **repo_analysis,
                "ai_insights": ai_insights.model_dump()
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/discover/developers")
async def discover_developers(
    language: Optional[str] = None,
    location: Optional[str] = None,
    min_followers: int = 10,
    limit: int = 30
) -> Dict[str, Any]:
    """Discover trending developers by language, location, or followers"""
    try:
        developers = await github_service.search_developers(
            language=language,
            location=location,
            min_followers=min_followers,
            limit=limit
        )
        
        return {
            "success": True,
            "data": {
                "developers": developers,
                "count": len(developers),
                "filters": {
                    "language": language,
                    "location": location,
                    "min_followers": min_followers
                }
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/network/{username}")
async def get_contributor_network(username: str) -> Dict[str, Any]:
    """Get contributor network analysis for a developer"""
    try:
        network_data = await github_service.analyze_contributor_network(username)
        
        return {
            "success": True,
            "data": network_data
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/activity/heatmap/{username}")
async def get_activity_heatmap(username: str, days: int = 365) -> Dict[str, Any]:
    """Get activity heatmap data for a developer"""
    try:
        heatmap_data = await github_service.get_activity_heatmap(username, days)
        
        return {
            "success": True,
            "data": heatmap_data
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/ai/learning-path/{username}")
async def get_learning_path(username: str) -> Dict[str, Any]:
    """Get AI-generated personalized learning path for a developer"""
    try:
        # Fetch GitHub data
        user = await github_service.get_user_profile(username)
        repos = await github_service.get_user_repositories(username)
        
        # Get language distribution
        languages_data = {}
        for repo in repos:
            if repo.get('language'):
                languages_data[repo['language']] = languages_data.get(repo['language'], 0) + 1
        
        # Get skills analysis first
        skills_analysis = await gemini_service.analyze_developer_skills(repos, languages_data)
        
        # Generate learning path
        learning_path = await gemini_service.generate_learning_path(
            user, 
            repos, 
            languages_data,
            skills_analysis.model_dump()
        )
        
        return {
            "success": True,
            "data": learning_path.model_dump()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/pr-analytics/{username}")
async def get_pr_analytics(username: str) -> Dict[str, Any]:
    """Get pull request analytics and collaboration insights"""
    try:
        # Get PR data from GitHub
        pr_data = await github_service.analyze_pull_requests(username)
        
        # Generate AI insights
        ai_insights = await gemini_service.analyze_pull_request_patterns(
            pr_data['statistics'],
            pr_data['recent_prs']
        )
        
        return {
            "success": True,
            "data": {
                **pr_data,
                "ai_insights": ai_insights.model_dump()
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/org-analytics/{org_name}")
async def get_org_analytics(org_name: str) -> Dict[str, Any]:
    """Get organization/team analytics and insights"""
    try:
        # Get organization data from GitHub
        org_data = await github_service.analyze_organization(org_name)
        
        # Generate AI insights
        ai_insights = await gemini_service.analyze_organization_team(
            org_data['organization'],
            org_data['statistics'],
            org_data['language_distribution'],
            org_data['members']
        )
        
        return {
            "success": True,
            "data": {
                **org_data,
                "ai_insights": ai_insights.model_dump()
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/tech-trends/{username}")
async def get_tech_trends(username: str) -> Dict[str, Any]:
    """Get technology trends and adoption patterns"""
    try:
        trends = await github_service.get_technology_trends(username)
        return {"success": True, "data": trends}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/achievements/{username}")
async def get_achievements(username: str) -> Dict[str, Any]:
    """Get developer achievements and badges"""
    try:
        achievements = await github_service.calculate_achievements(username)
        return {"success": True, "data": achievements}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/issues/health/{username}")
async def get_issue_health(username: str) -> Dict[str, Any]:
    """Get issue health and support responsiveness analysis"""
    try:
        # Get issue health data from GitHub
        issue_data = await github_service.analyze_issue_health(username)
        
        # Generate AI insights
        ai_insights = await gemini_service.analyze_issue_health(
            issue_data['summary'],
            issue_data['repository_breakdown'],
            issue_data['recent_issues']
        )
        
        return {
            "success": True,
            "data": {
                **issue_data,
                "ai_insights": ai_insights.model_dump()
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/releases/cadence/{username}")
async def get_release_cadence(username: str) -> Dict[str, Any]:
    """Get release cadence and delivery discipline analysis"""
    try:
        # Get release cadence data from GitHub
        release_data = await github_service.analyze_release_cadence(username)
        
        # Generate AI insights
        ai_insights = await gemini_service.analyze_release_cadence(
            release_data['summary'],
            release_data['repository_breakdown'],
            release_data['dormant_repos']
        )
        
        return {
            "success": True,
            "data": {
                **release_data,
                "ai_insights": ai_insights.model_dump()
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
