# GitHub Profile Analyzer

## Overview
A comprehensive web application built with FastAPI backend and multi-page frontend that analyzes GitHub profiles and provides detailed insights, analytics, and visualizations.

## Project Architecture

### Backend (FastAPI)
- **Main Application**: `src/main.py` - FastAPI app with routes for serving frontend pages
- **API Routes**: `src/routes/api.py` - RESTful API endpoints for GitHub data
- **GitHub Service**: `src/services/github_service.py` - Service layer for GitHub API interactions
- **Configuration**: `src/config.py` - Application settings and environment management

### Frontend (Multi-page)
- **Home Page**: `static/index.html` - Search and initial analysis
- **Profile Page**: `static/profile.html` - User profile overview with statistics
- **Repositories Page**: `static/repositories.html` - Repository listing and analysis
- **Analytics Page**: `static/analytics.html` - Activity analytics and visualizations
- **JavaScript**: Separate JS files for each page in `static/js/`
- **Styling**: Tailwind CSS with custom styles in `static/css/styles.css`

## Features

### Core Features
1. **GitHub Profile Analysis**
   - Complete user profile information
   - Followers, following, repositories count
   - Account age and member since date
   - Bio, location, company, website, social links

2. **Repository Insights**
   - All public repositories listing
   - Search and filter by language
   - Sort by stars, forks, name, or update date
   - Repository statistics (stars, forks, watchers)
   - Language distribution charts

3. **Analytics & Visualizations**
   - Recent activity events (commits, PRs, issues)
   - Activity distribution charts
   - Event types breakdown (pie chart)
   - Hourly activity timeline
   - Language distribution (doughnut chart)

4. **Multi-page Architecture**
   - Home/Search page for initial lookup
   - Dedicated profile overview page
   - Repositories deep-dive page
   - Analytics and insights page
   - Smooth navigation between pages

### Technical Stack
- **Backend**: FastAPI, Python 3.11, httpx, Pydantic
- **Frontend**: HTML5, Tailwind CSS, Vanilla JavaScript
- **Visualizations**: Chart.js
- **Icons**: Font Awesome
- **API**: GitHub REST API v3

## How to Use

1. Enter a GitHub username on the home page (e.g., "Alqudimi")
2. View quick statistics preview
3. Click "View Full Analysis" to see:
   - Complete profile on Profile page
   - Repository analysis on Repositories page
   - Activity analytics on Analytics page

## API Endpoints

- `GET /api/user/{username}` - Get basic user profile
- `GET /api/user/{username}/analyze` - Get comprehensive analysis
- `GET /api/user/{username}/repositories` - Get user repositories
- `GET /api/user/{username}/events` - Get user events
- `GET /api/repo/{username}/{repo_name}/languages` - Get repository languages
- `GET /api/repo/{username}/{repo_name}/commits` - Get repository commits

## Environment Variables

The application uses the GitHub integration for authentication (if configured). No additional setup required for basic functionality.

## Development Notes

- Server runs on port 5000
- Static files served from `/static` directory
- Data cached in localStorage for better performance
- Responsive design works on mobile and desktop

## Recent Changes

- **October 12, 2025**: Initial project setup
  - Created modular FastAPI backend with separate route handlers
  - Implemented GitHub API service layer
  - Built multi-page frontend with HTML/CSS/JS
  - Added Chart.js visualizations for all analytics
  - Configured workflows and deployment settings
