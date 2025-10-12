import json
import logging
import os
from typing import Dict, Any, List
from google import genai
from google.genai import types
from pydantic import BaseModel
from starlette.concurrency import run_in_threadpool

# IMPORTANT: KEEP THIS COMMENT
# Follow these instructions when using this blueprint:
# - Note that the newest Gemini model series is "gemini-2.5-flash" or gemini-2.5-pro"
#   - do not change this unless explicitly requested by the user

# This API key is from Gemini Developer API Key, not vertex AI API Key
client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY"))


class DeveloperProfile(BaseModel):
    summary: str
    strengths: List[str]
    expertise_areas: List[str]
    recommended_focus: str


class SkillsAnalysis(BaseModel):
    primary_skills: List[Dict[str, Any]]
    secondary_skills: List[str]
    skill_level: str
    growth_areas: List[str]


class RepositoryRecommendation(BaseModel):
    recommendations: List[Dict[str, str]]
    reasoning: str


class CodeQualityInsights(BaseModel):
    overall_score: int
    quality_summary: str
    strengths: List[str]
    improvement_areas: List[str]
    best_practices: List[str]


class GeminiService:
    """Service for AI-powered analysis using Gemini"""
    
    @staticmethod
    async def generate_developer_profile_summary(user_data: Dict[str, Any], repos_data: List[Dict]) -> DeveloperProfile:
        """Generate AI-powered developer profile summary"""
        try:
            # Prepare context for Gemini
            context = f"""
            Analyze this GitHub developer profile and provide insights:
            
            User Profile:
            - Username: {user_data.get('login', 'N/A')}
            - Name: {user_data.get('name', 'N/A')}
            - Bio: {user_data.get('bio', 'N/A')}
            - Public Repos: {user_data.get('public_repos', 0)}
            - Followers: {user_data.get('followers', 0)}
            - Following: {user_data.get('following', 0)}
            
            Top Repositories (sample):
            {json.dumps(repos_data[:5], indent=2)}
            """
            
            system_prompt = """You are an expert developer profile analyst. 
            Analyze the GitHub profile and provide:
            1. A concise professional summary (2-3 sentences)
            2. Top 3-5 key strengths as a developer
            3. 3-5 expertise areas based on their work
            4. Recommended focus area for growth
            
            Respond in JSON format matching the DeveloperProfile schema."""
            
            response = await run_in_threadpool(
                client.models.generate_content,
                model="gemini-2.5-flash",
                contents=[types.Content(role="user", parts=[types.Part(text=context)])],
                config=types.GenerateContentConfig(
                    system_instruction=system_prompt,
                    response_mime_type="application/json",
                    response_schema=DeveloperProfile,
                ),
            )
            
            if response.text:
                data = json.loads(response.text)
                return DeveloperProfile(**data)
            else:
                raise ValueError("Empty response from Gemini")
                
        except Exception as e:
            logging.error(f"Failed to generate profile summary: {e}")
            # Return fallback response
            return DeveloperProfile(
                summary="Unable to generate AI summary at this time.",
                strengths=["Active contributor"],
                expertise_areas=["Software Development"],
                recommended_focus="Continue building diverse projects"
            )
    
    @staticmethod
    async def analyze_developer_skills(repos_data: List[Dict], languages_data: Dict[str, int]) -> SkillsAnalysis:
        """Analyze developer skills from repository and language data"""
        try:
            context = f"""
            Analyze this developer's skills based on their GitHub activity:
            
            Languages Used:
            {json.dumps(languages_data, indent=2)}
            
            Repository Sample:
            {json.dumps(repos_data[:10], indent=2)}
            """
            
            system_prompt = """You are a technical skills analyst. Analyze the developer's work and provide:
            1. Primary skills (top 5) with proficiency level (beginner/intermediate/advanced/expert) and brief description
            2. Secondary skills (3-5 complementary skills)
            3. Overall skill level assessment (Junior/Mid-Level/Senior/Expert)
            4. Growth areas (3-5 skills to develop further)
            
            For primary_skills, return array of objects: [{"skill": "Python", "level": "advanced", "description": "..."}]
            Respond in JSON format."""
            
            response = await run_in_threadpool(
                client.models.generate_content,
                model="gemini-2.5-flash",
                contents=[types.Content(role="user", parts=[types.Part(text=context)])],
                config=types.GenerateContentConfig(
                    system_instruction=system_prompt,
                    response_mime_type="application/json",
                    response_schema=SkillsAnalysis,
                ),
            )
            
            if response.text:
                data = json.loads(response.text)
                return SkillsAnalysis(**data)
            else:
                raise ValueError("Empty response from Gemini")
                
        except Exception as e:
            logging.error(f"Failed to analyze skills: {e}")
            return SkillsAnalysis(
                primary_skills=[],
                secondary_skills=[],
                skill_level="Unable to determine",
                growth_areas=[]
            )
    
    @staticmethod
    async def recommend_repositories(user_data: Dict, repos_data: List[Dict], languages_data: Dict) -> RepositoryRecommendation:
        """Generate personalized repository recommendations"""
        try:
            context = f"""
            Based on this developer's profile, recommend relevant GitHub repositories or project ideas:
            
            User: {user_data.get('login')}
            Top Languages: {list(languages_data.keys())[:5]}
            Current Projects: {[r.get('name') for r in repos_data[:5]]}
            """
            
            system_prompt = """You are a technical mentor providing repository recommendations.
            Suggest 5 interesting repositories or project ideas that would:
            1. Match their current skill level
            2. Help them grow
            3. Align with their interests
            
            For each recommendation provide: {"name": "repo/project name", "reason": "why it's relevant", "type": "existing_repo or project_idea"}
            Also provide overall reasoning for the recommendations.
            
            Respond in JSON format."""
            
            response = await run_in_threadpool(
                client.models.generate_content,
                model="gemini-2.5-flash",
                contents=[types.Content(role="user", parts=[types.Part(text=context)])],
                config=types.GenerateContentConfig(
                    system_instruction=system_prompt,
                    response_mime_type="application/json",
                    response_schema=RepositoryRecommendation,
                ),
            )
            
            if response.text:
                data = json.loads(response.text)
                return RepositoryRecommendation(**data)
            else:
                raise ValueError("Empty response from Gemini")
                
        except Exception as e:
            logging.error(f"Failed to generate recommendations: {e}")
            return RepositoryRecommendation(
                recommendations=[],
                reasoning="Unable to generate recommendations at this time"
            )
    
    @staticmethod
    async def analyze_code_quality(commits_data: List[Dict], repos_data: List[Dict]) -> CodeQualityInsights:
        """Analyze code quality based on commit patterns and repository data"""
        try:
            context = f"""
            Analyze code quality and development practices from commit history:
            
            Recent Commits Sample:
            {json.dumps(commits_data[:20], indent=2)}
            
            Repositories:
            {json.dumps(repos_data[:5], indent=2)}
            """
            
            system_prompt = """You are a code quality expert. Analyze the commit patterns and provide:
            1. Overall quality score (1-100)
            2. Quality summary (2-3 sentences)
            3. Top 3-5 strengths in their development practices
            4. Top 3-5 improvement areas
            5. Best practices recommendations (3-5 specific actionable items)
            
            Respond in JSON format."""
            
            response = await run_in_threadpool(
                client.models.generate_content,
                model="gemini-2.5-flash",
                contents=[types.Content(role="user", parts=[types.Part(text=context)])],
                config=types.GenerateContentConfig(
                    system_instruction=system_prompt,
                    response_mime_type="application/json",
                    response_schema=CodeQualityInsights,
                ),
            )
            
            if response.text:
                data = json.loads(response.text)
                return CodeQualityInsights(**data)
            else:
                raise ValueError("Empty response from Gemini")
                
        except Exception as e:
            logging.error(f"Failed to analyze code quality: {e}")
            return CodeQualityInsights(
                overall_score=0,
                quality_summary="Unable to analyze code quality at this time",
                strengths=[],
                improvement_areas=[],
                best_practices=[]
            )
