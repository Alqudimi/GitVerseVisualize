from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from src.routes import api
import os

app = FastAPI(
    title="GitHub Profile Analyzer",
    description="Comprehensive GitHub profile analysis with beautiful visualizations",
    version="1.0.0"
)

# Include API routes
app.include_router(api.router)

# Mount static files
app.mount("/static", StaticFiles(directory="static"), name="static")

# Serve frontend pages
@app.get("/")
async def home():
    return FileResponse("static/index.html")

@app.get("/profile")
async def profile_page():
    return FileResponse("static/profile.html")

@app.get("/repositories")
async def repositories_page():
    return FileResponse("static/repositories.html")

@app.get("/analytics")
async def analytics_page():
    return FileResponse("static/analytics.html")

@app.get("/ai-insights")
async def ai_insights_page():
    return FileResponse("static/ai-insights.html")

@app.get("/compare")
async def compare_page():
    return FileResponse("static/compare.html")

@app.get("/repository-detail")
async def repository_detail_page():
    return FileResponse("static/repository-detail.html")

@app.get("/discover")
async def discover_page():
    return FileResponse("static/discover.html")

@app.get("/network")
async def network_page():
    return FileResponse("static/network.html")

@app.get("/heatmap")
async def heatmap_page():
    return FileResponse("static/heatmap.html")

@app.get("/learning-path")
async def learning_path_page():
    return FileResponse("static/learning-path.html")

@app.get("/pr-analytics")
async def pr_analytics_page():
    return FileResponse("static/pr-analytics.html")

@app.get("/org-analytics")
async def org_analytics_page():
    return FileResponse("static/org-analytics.html")

@app.get("/tech-achievements")
async def tech_achievements_page():
    return FileResponse("static/tech-achievements.html")
