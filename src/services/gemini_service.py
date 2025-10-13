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


class DeveloperComparison(BaseModel):
    summary: str
    winner_categories: Dict[str, str]
    developer1_strengths: List[str]
    developer2_strengths: List[str]
    skill_comparison: str
    activity_comparison: str
    recommendations: Dict[str, str]


class RepositoryInsights(BaseModel):
    overview: str
    purpose_analysis: str
    key_features: List[str]
    technical_stack: List[str]
    code_quality_score: int
    maintainability_score: int
    community_health_score: int
    strengths: List[str]
    improvement_areas: List[str]
    recommendations: List[str]
    target_audience: str
    learning_value: str


class LearningPath(BaseModel):
    overview: str
    current_level: str
    target_role: str
    timeline_months: int
    phases: List[Dict[str, Any]]
    key_skills_to_develop: List[str]
    recommended_resources: List[Dict[str, str]]
    milestones: List[str]


class PullRequestInsights(BaseModel):
    collaboration_quality: str
    review_engagement: str
    pr_best_practices: List[str]
    improvement_areas: List[str]
    collaboration_style: str
    strengths: List[str]


class OrganizationInsights(BaseModel):
    team_overview: str
    team_strengths: List[str]
    collaboration_culture: str
    diversity_analysis: str
    technology_focus: List[str]
    growth_opportunities: List[str]
    recommended_practices: List[str]


class IssueHealthInsights(BaseModel):
    health_assessment: str
    response_quality: str
    triage_priorities: List[str]
    strengths: List[str]
    improvement_areas: List[str]
    best_practices: List[str]
    urgency_level: str


class ReleaseCadenceInsights(BaseModel):
    cadence_assessment: str
    delivery_discipline: str
    release_recommendations: List[str]
    strengths: List[str]
    improvement_areas: List[str]
    best_practices: List[str]
    maturity_level: str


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
    
    @staticmethod
    async def compare_developers(
        user1_data: Dict[str, Any], 
        user1_repos: List[Dict],
        user1_stats: Dict[str, Any],
        user2_data: Dict[str, Any],
        user2_repos: List[Dict],
        user2_stats: Dict[str, Any]
    ) -> DeveloperComparison:
        """AI-powered comparison of two developers"""
        try:
            context = f"""
            Compare these two GitHub developers and provide detailed insights:
            
            Developer 1: {user1_data.get('login', 'N/A')}
            - Name: {user1_data.get('name', 'N/A')}
            - Bio: {user1_data.get('bio', 'N/A')}
            - Public Repos: {user1_data.get('public_repos', 0)}
            - Followers: {user1_data.get('followers', 0)}
            - Following: {user1_data.get('following', 0)}
            - Total Stars: {user1_stats.get('total_stars', 0)}
            - Total Forks: {user1_stats.get('total_forks', 0)}
            - Account Age (days): {user1_stats.get('account_age_days', 0)}
            - Top Repos: {json.dumps([r.get('name') for r in user1_repos[:5]], indent=2)}
            - Languages: {json.dumps(user1_stats.get('language_distribution', {}), indent=2)}
            
            Developer 2: {user2_data.get('login', 'N/A')}
            - Name: {user2_data.get('name', 'N/A')}
            - Bio: {user2_data.get('bio', 'N/A')}
            - Public Repos: {user2_data.get('public_repos', 0)}
            - Followers: {user2_data.get('followers', 0)}
            - Following: {user2_data.get('following', 0)}
            - Total Stars: {user2_stats.get('total_stars', 0)}
            - Total Forks: {user2_stats.get('total_forks', 0)}
            - Account Age (days): {user2_stats.get('account_age_days', 0)}
            - Top Repos: {json.dumps([r.get('name') for r in user2_repos[:5]], indent=2)}
            - Languages: {json.dumps(user2_stats.get('language_distribution', {}), indent=2)}
            """
            
            system_prompt = """You are an expert at comparing developer profiles. Analyze both developers and provide:
            1. A comprehensive comparison summary (3-4 sentences)
            2. Winner categories as a dictionary with keys like "Community", "Activity", "Experience", "Diversity", "Impact" and values being either the username or "Tie"
            3. Developer 1's unique strengths (3-5 items)
            4. Developer 2's unique strengths (3-5 items)
            5. Skill comparison analysis (2-3 sentences comparing their technical skills)
            6. Activity comparison analysis (2-3 sentences comparing their contribution patterns)
            7. Recommendations dictionary with keys "developer1" and "developer2" containing specific advice for each
            
            Be objective and highlight what makes each developer unique.
            Respond in JSON format matching the DeveloperComparison schema."""
            
            response = await run_in_threadpool(
                client.models.generate_content,
                model="gemini-2.5-flash",
                contents=[types.Content(role="user", parts=[types.Part(text=context)])],
                config=types.GenerateContentConfig(
                    system_instruction=system_prompt,
                    response_mime_type="application/json",
                    response_schema=DeveloperComparison,
                ),
            )
            
            if response.text:
                data = json.loads(response.text)
                return DeveloperComparison(**data)
            else:
                raise ValueError("Empty response from Gemini")
                
        except Exception as e:
            logging.error(f"Failed to compare developers: {e}")
            return DeveloperComparison(
                summary="Unable to generate comparison at this time.",
                winner_categories={},
                developer1_strengths=["Active contributor"],
                developer2_strengths=["Active contributor"],
                skill_comparison="Unable to compare skills at this time.",
                activity_comparison="Unable to compare activity at this time.",
                recommendations={
                    "developer1": "Continue building projects",
                    "developer2": "Continue building projects"
                }
            )
    
    @staticmethod
    async def analyze_repository_deep(
        repo_data: Dict[str, Any],
        languages: Dict[str, int],
        commits: List[Dict],
        contributors: List[Dict],
        issues: List[Dict],
        prs: List[Dict],
        readme: str
    ) -> RepositoryInsights:
        """AI-powered deep repository analysis"""
        try:
            # Prepare context for Gemini
            context = f"""
            Analyze this GitHub repository in depth and provide comprehensive insights:
            
            Repository: {repo_data.get('name', 'N/A')}
            Description: {repo_data.get('description', 'N/A')}
            Stars: {repo_data.get('stargazers_count', 0)}
            Forks: {repo_data.get('forks_count', 0)}
            Watchers: {repo_data.get('watchers_count', 0)}
            Open Issues: {repo_data.get('open_issues_count', 0)}
            Created: {repo_data.get('created_at', 'N/A')}
            Last Updated: {repo_data.get('updated_at', 'N/A')}
            
            Languages:
            {json.dumps(languages, indent=2)}
            
            Total Commits: {len(commits)}
            Total Contributors: {len(contributors)}
            Top Contributors: {json.dumps([c.get('login') for c in contributors[:5]], indent=2)}
            
            Recent Issues: {len([i for i in issues if i.get('state') == 'open'])} open, {len([i for i in issues if i.get('state') == 'closed'])} closed
            Pull Requests: {len([pr for pr in prs if pr.get('state') == 'open'])} open, {len([pr for pr in prs if pr.get('state') == 'closed'])} closed
            
            README Preview:
            {readme[:1000] if readme else 'No README available'}
            """
            
            system_prompt = """You are an expert code repository analyst. Analyze the repository and provide:
            1. A comprehensive overview (3-4 sentences about what the repository does)
            2. Purpose analysis (what problem it solves and why it exists)
            3. Key features (5-7 main features or capabilities)
            4. Technical stack (list of technologies, frameworks, languages used)
            5. Code quality score (1-100, based on commit patterns, documentation, and structure)
            6. Maintainability score (1-100, based on activity, contributors, and code organization)
            7. Community health score (1-100, based on issues, PRs, contributors, and responsiveness)
            8. Strengths (3-5 strong points of this repository)
            9. Improvement areas (3-5 areas that could be enhanced)
            10. Recommendations (3-5 specific actionable recommendations for improvement)
            11. Target audience (who should use this repository)
            12. Learning value (what developers can learn from this repository)
            
            Be specific, insightful, and constructive.
            Respond in JSON format matching the RepositoryInsights schema."""
            
            response = await run_in_threadpool(
                client.models.generate_content,
                model="gemini-2.5-flash",
                contents=[types.Content(role="user", parts=[types.Part(text=context)])],
                config=types.GenerateContentConfig(
                    system_instruction=system_prompt,
                    response_mime_type="application/json",
                    response_schema=RepositoryInsights,
                ),
            )
            
            if response.text:
                data = json.loads(response.text)
                return RepositoryInsights(**data)
            else:
                raise ValueError("Empty response from Gemini")
                
        except Exception as e:
            logging.error(f"Failed to analyze repository: {e}")
            return RepositoryInsights(
                overview="Unable to generate repository analysis at this time.",
                purpose_analysis="Analysis unavailable",
                key_features=[],
                technical_stack=[],
                code_quality_score=0,
                maintainability_score=0,
                community_health_score=0,
                strengths=[],
                improvement_areas=[],
                recommendations=[],
                target_audience="General developers",
                learning_value="Various programming concepts"
            )
    
    @staticmethod
    async def generate_learning_path(
        user_data: Dict[str, Any],
        repos_data: List[Dict],
        languages_data: Dict[str, int],
        skills_analysis: Dict[str, Any]
    ) -> LearningPath:
        """Generate AI-powered personalized learning path"""
        try:
            context = f"""
            Create a personalized learning path for this developer based on their GitHub profile:
            
            Developer: {user_data.get('login', 'N/A')}
            Bio: {user_data.get('bio', 'N/A')}
            Public Repos: {user_data.get('public_repos', 0)}
            
            Current Skills (from analysis):
            - Primary Skills: {json.dumps(skills_analysis.get('primary_skills', [])[:5], indent=2)}
            - Skill Level: {skills_analysis.get('skill_level', 'Unknown')}
            - Growth Areas: {json.dumps(skills_analysis.get('growth_areas', []), indent=2)}
            
            Top Languages:
            {json.dumps(languages_data, indent=2)}
            
            Sample Projects:
            {json.dumps([{'name': r.get('name'), 'language': r.get('language'), 'description': r.get('description')} for r in repos_data[:5]], indent=2)}
            """
            
            system_prompt = """You are an expert career development advisor for software developers.
            Create a comprehensive, personalized learning path that includes:
            
            1. Overview: A motivating 2-3 sentence summary of the learning journey
            2. Current Level: Assessment of where they are now (Junior/Mid/Senior/Expert)
            3. Target Role: Suggested career goal based on their interests (e.g., "Senior Full-Stack Developer", "ML Engineer")
            4. Timeline: Realistic timeline in months (6-24 months)
            5. Phases: 3-5 learning phases, each with:
               - phase_number: 1, 2, 3...
               - title: Phase name
               - duration_weeks: Duration in weeks
               - focus_areas: List of 3-5 specific topics to learn
               - projects: List of 2-3 project ideas to practice
               - resources: List of learning resources (courses, books, docs)
            6. Key Skills to Develop: List of 5-7 essential skills they need to master
            7. Recommended Resources: List of 5-8 high-quality learning resources with:
               - type: "course", "book", "documentation", "tutorial", "practice"
               - title: Resource name
               - description: Brief description
               - priority: "high", "medium", or "low"
            8. Milestones: List of 5-7 measurable milestones to track progress
            
            Make it specific, actionable, and tailored to their current skill set and interests.
            Respond in JSON format matching the LearningPath schema."""
            
            response = await run_in_threadpool(
                client.models.generate_content,
                model="gemini-2.5-flash",
                contents=[types.Content(role="user", parts=[types.Part(text=context)])],
                config=types.GenerateContentConfig(
                    system_instruction=system_prompt,
                    response_mime_type="application/json",
                    response_schema=LearningPath,
                ),
            )
            
            if response.text:
                data = json.loads(response.text)
                return LearningPath(**data)
            else:
                raise ValueError("Empty response from Gemini")
                
        except Exception as e:
            logging.error(f"Failed to generate learning path: {e}")
            return LearningPath(
                overview="Unable to generate learning path at this time.",
                current_level="Unknown",
                target_role="Software Developer",
                timeline_months=12,
                phases=[],
                key_skills_to_develop=[],
                recommended_resources=[],
                milestones=[]
            )
    
    @staticmethod
    async def analyze_pull_request_patterns(pr_data: Dict[str, Any], pr_list: List[Dict]) -> PullRequestInsights:
        """Analyze pull request patterns and collaboration quality"""
        try:
            context = f"""
            Analyze this developer's pull request activity and collaboration patterns:
            
            PR Statistics:
            - Total PRs: {pr_data.get('total_prs', 0)}
            - Merged: {pr_data.get('merged_prs', 0)} ({pr_data.get('merge_rate_percentage', 0)}%)
            - Open: {pr_data.get('open_prs', 0)}
            - Closed: {pr_data.get('closed_prs', 0)}
            - Total Reviews: {pr_data.get('total_reviews', 0)}
            - Avg Merge Time: {pr_data.get('avg_merge_time_hours', 0)} hours
            - Collaboration Score: {pr_data.get('collaboration_score', 0)}/100
            - Repositories with PRs: {pr_data.get('repos_with_prs', 0)}
            
            Recent PR Sample:
            {json.dumps(pr_list[:5], indent=2)}
            """
            
            system_prompt = """You are an expert in code collaboration and pull request analysis.
            Analyze the developer's PR activity and provide:
            1. Collaboration Quality: 2-3 sentence assessment of their collaboration quality
            2. Review Engagement: 2-3 sentence analysis of their code review involvement
            3. PR Best Practices: List of 3-5 best practices they follow
            4. Improvement Areas: List of 3-5 areas they could improve
            5. Collaboration Style: 1-2 sentence description of their collaboration approach
            6. Strengths: List of 3-5 key strengths in their PR workflow
            
            Respond in JSON format matching the PullRequestInsights schema."""
            
            response = await run_in_threadpool(
                client.models.generate_content,
                model="gemini-2.5-flash",
                contents=[types.Content(role="user", parts=[types.Part(text=context)])],
                config=types.GenerateContentConfig(
                    system_instruction=system_prompt,
                    response_mime_type="application/json",
                    response_schema=PullRequestInsights,
                ),
            )
            
            if response.text:
                data = json.loads(response.text)
                return PullRequestInsights(**data)
            else:
                raise ValueError("Empty response from Gemini")
                
        except Exception as e:
            logging.error(f"Failed to analyze pull requests: {e}")
            return PullRequestInsights(
                collaboration_quality="Unable to analyze at this time.",
                review_engagement="Data unavailable",
                pr_best_practices=[],
                improvement_areas=[],
                collaboration_style="Unknown",
                strengths=[]
            )
    
    @staticmethod
    async def analyze_organization_team(org_data: Dict[str, Any], stats: Dict[str, Any], languages: Dict, members: List[Dict]) -> OrganizationInsights:
        """Analyze organization/team dynamics and culture"""
        try:
            context = f"""
            Analyze this GitHub organization's team dynamics and culture:
            
            Organization: {org_data.get('name', 'Unknown')}
            Description: {org_data.get('description', 'N/A')}
            
            Statistics:
            - Members: {stats.get('total_members', 0)}
            - Repositories: {stats.get('total_repos', 0)}
            - Total Stars: {stats.get('total_stars', 0)}
            - Average Stars per Repo: {stats.get('avg_stars_per_repo', 0)}
            - Unique Locations: {stats.get('unique_locations', 0)}
            - Unique Companies: {stats.get('unique_companies', 0)}
            
            Top Languages:
            {json.dumps(dict(sorted(languages.items(), key=lambda x: x[1], reverse=True)[:5]), indent=2)}
            
            Team Members (sample):
            {json.dumps([{'login': m.get('login'), 'name': m.get('name'), 'bio': m.get('bio', '')[:100] if m.get('bio') else None} for m in members[:5]], indent=2)}
            """
            
            system_prompt = """You are an expert in organizational analysis and team dynamics.
            Analyze the organization and provide:
            1. Team Overview: 3-4 sentence comprehensive overview of the team and its work
            2. Team Strengths: List of 4-6 key organizational strengths
            3. Collaboration Culture: 2-3 sentence assessment of the team's collaboration culture
            4. Diversity Analysis: 2-3 sentence analysis of team diversity (geographic, skill, etc.)
            5. Technology Focus: List of 3-5 main technology areas the team focuses on
            6. Growth Opportunities: List of 3-5 opportunities for organizational growth
            7. Recommended Practices: List of 3-5 best practices for team improvement
            
            Respond in JSON format matching the OrganizationInsights schema."""
            
            response = await run_in_threadpool(
                client.models.generate_content,
                model="gemini-2.5-flash",
                contents=[types.Content(role="user", parts=[types.Part(text=context)])],
                config=types.GenerateContentConfig(
                    system_instruction=system_prompt,
                    response_mime_type="application/json",
                    response_schema=OrganizationInsights,
                ),
            )
            
            if response.text:
                data = json.loads(response.text)
                return OrganizationInsights(**data)
            else:
                raise ValueError("Empty response from Gemini")
                
        except Exception as e:
            logging.error(f"Failed to analyze organization: {e}")
            return OrganizationInsights(
                team_overview="Unable to analyze organization at this time.",
                team_strengths=[],
                collaboration_culture="Data unavailable",
                diversity_analysis="Unknown",
                technology_focus=[],
                growth_opportunities=[],
                recommended_practices=[]
            )
    
    @staticmethod
    async def analyze_issue_health(issue_summary: Dict[str, Any], repo_breakdown: List[Dict], recent_issues: List[Dict]) -> IssueHealthInsights:
        """AI-powered analysis of issue health and support responsiveness"""
        try:
            context = f"""
            Analyze this developer's issue management and support responsiveness:
            
            Overall Summary:
            - Total Issues: {issue_summary.get('total_issues', 0)}
            - Open: {issue_summary.get('total_open', 0)}
            - Closed: {issue_summary.get('total_closed', 0)}
            - Stale (>90 days): {issue_summary.get('total_stale', 0)} ({issue_summary.get('stale_percentage', 0)}%)
            - Average Close Rate: {issue_summary.get('avg_close_rate', 0)}%
            - Median Response Time: {issue_summary.get('median_response_hours', 'N/A')} hours
            - Health Score: {issue_summary.get('health_score', 0)}/100
            
            Repository Breakdown (Top repos by open issues):
            {json.dumps(repo_breakdown[:10], indent=2)}
            
            Recent Issues Sample:
            {json.dumps(recent_issues[:10], indent=2)}
            """
            
            system_prompt = """You are an issue management and support quality expert. Analyze the issue data and provide:
            1. Health Assessment: 2-3 sentence overall assessment of issue management health
            2. Response Quality: 2-3 sentence evaluation of response time and engagement quality
            3. Triage Priorities: 3-5 specific action items to prioritize (e.g., "Address 15 stale issues in repo X", "Improve response time for bug reports")
            4. Strengths: 3-5 positive aspects of their issue management
            5. Improvement Areas: 3-5 areas that need attention
            6. Best Practices: 3-5 specific recommendations for better issue hygiene
            7. Urgency Level: Overall urgency ("Low", "Moderate", "High", "Critical") based on backlog health
            
            Respond in JSON format matching the IssueHealthInsights schema."""
            
            response = await run_in_threadpool(
                client.models.generate_content,
                model="gemini-2.5-flash",
                contents=[types.Content(role="user", parts=[types.Part(text=context)])],
                config=types.GenerateContentConfig(
                    system_instruction=system_prompt,
                    response_mime_type="application/json",
                    response_schema=IssueHealthInsights,
                ),
            )
            
            if response.text:
                data = json.loads(response.text)
                return IssueHealthInsights(**data)
            else:
                raise ValueError("Empty response from Gemini")
                
        except Exception as e:
            logging.error(f"Failed to analyze issue health: {e}")
            return IssueHealthInsights(
                health_assessment="Unable to analyze issue health at this time.",
                response_quality="Data unavailable",
                triage_priorities=[],
                strengths=[],
                improvement_areas=[],
                best_practices=[],
                urgency_level="Unknown"
            )
    
    @staticmethod
    async def analyze_release_cadence(release_summary: Dict[str, Any], repo_breakdown: List[Dict], dormant_repos: List[Dict]) -> ReleaseCadenceInsights:
        """AI-powered analysis of release cadence and delivery discipline"""
        try:
            context = f"""
            Analyze this developer's release cadence and delivery discipline:
            
            Overall Summary:
            - Total Releases: {release_summary.get('total_releases', 0)}
            - Repos with Releases: {release_summary.get('repos_with_releases', 0)} / {release_summary.get('total_repos_analyzed', 0)} ({release_summary.get('release_percentage', 0)}%)
            - Average Release Interval: {release_summary.get('avg_release_interval_days', 'N/A')} days
            - Median Days Since Last Release: {release_summary.get('median_days_since_last_release', 'N/A')} days
            - Average Commit Velocity: {release_summary.get('avg_commit_velocity', 0)} commits/day
            - Dormant Repos: {release_summary.get('dormant_repos_count', 0)}
            - Cadence Score: {release_summary.get('cadence_score', 0)}/100
            
            Repository Breakdown (Top repos by release count):
            {json.dumps(repo_breakdown[:10], indent=2)}
            
            Dormant Repositories (inactive >180 days):
            {json.dumps(dormant_repos, indent=2)}
            """
            
            system_prompt = """You are a software delivery and release management expert. Analyze the release data and provide:
            1. Cadence Assessment: 2-3 sentence overall assessment of release cadence and shipping discipline
            2. Delivery Discipline: 2-3 sentence evaluation of release consistency and frequency
            3. Release Recommendations: 3-5 specific actionable recommendations (e.g., "Establish release schedule for top 3 repos", "Revive or archive dormant projects")
            4. Strengths: 3-5 positive aspects of their release management
            5. Improvement Areas: 3-5 areas that need attention
            6. Best Practices: 3-5 specific recommendations for better release discipline
            7. Maturity Level: Overall release maturity ("Emerging", "Developing", "Mature", "Optimized") based on cadence and consistency
            
            Respond in JSON format matching the ReleaseCadenceInsights schema."""
            
            response = await run_in_threadpool(
                client.models.generate_content,
                model="gemini-2.5-flash",
                contents=[types.Content(role="user", parts=[types.Part(text=context)])],
                config=types.GenerateContentConfig(
                    system_instruction=system_prompt,
                    response_mime_type="application/json",
                    response_schema=ReleaseCadenceInsights,
                ),
            )
            
            if response.text:
                data = json.loads(response.text)
                return ReleaseCadenceInsights(**data)
            else:
                raise ValueError("Empty response from Gemini")
                
        except Exception as e:
            logging.error(f"Failed to analyze release cadence: {e}")
            return ReleaseCadenceInsights(
                cadence_assessment="Unable to analyze release cadence at this time.",
                delivery_discipline="Data unavailable",
                release_recommendations=[],
                strengths=[],
                improvement_areas=[],
                best_practices=[],
                maturity_level="Unknown"
            )
