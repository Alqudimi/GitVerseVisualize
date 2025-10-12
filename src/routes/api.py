from fastapi import APIRouter, HTTPException
from src.services.github_service import GitHubService
from typing import Dict, Any

router = APIRouter(prefix="/api", tags=["api"])
github_service = GitHubService()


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
