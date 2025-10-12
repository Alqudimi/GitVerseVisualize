from fastapi import APIRouter, HTTPException
from src.services.github_service import GitHubService
from src.services.gemini_service import GeminiService
from typing import Dict, Any

router = APIRouter(prefix="/api", tags=["api"])
github_service = GitHubService()
gemini_service = GeminiService()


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
