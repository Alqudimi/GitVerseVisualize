# 🚀 GitHub Profile Analyzer

A beautiful, comprehensive web application that analyzes GitHub profiles and provides detailed insights, analytics, and stunning visualizations.

![GitHub Analyzer](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

## ✨ Features

### 🔍 Comprehensive Profile Analysis
- Complete user profile information with bio, location, company, and social links
- Follower and following statistics
- Account age and creation date tracking
- Total repositories, stars, and gists count

### 📊 Repository Insights
- View all public repositories with detailed statistics
- Search and filter repositories by name or language
- Sort by stars, forks, name, or last update
- Repository language distribution charts
- Stars, forks, and watchers metrics for each repo

### 📈 Analytics & Visualizations
- **Activity Distribution Charts** - Track contribution patterns over time
- **Event Types Breakdown** - Pie chart showing different event types
- **Hourly Activity Timeline** - See when you're most active
- **Language Distribution** - Doughnut chart of programming languages used
- **Recent Events Feed** - Chronological list of recent activities

### 🎨 Beautiful UI/UX
- Responsive design that works on all devices
- Dark theme with gradient backgrounds
- Smooth animations and transitions
- Icon-rich interface with Font Awesome
- Navigation between multiple pages

## 🏗️ Architecture

### Backend (FastAPI)
```
src/
├── main.py              # FastAPI application entry point
├── config.py            # Application settings
├── routes/
│   └── api.py          # RESTful API endpoints
└── services/
    └── github_service.py # GitHub API interaction layer
```

### Frontend (Multi-page)
```
static/
├── index.html           # Home/Search page
├── profile.html         # User profile overview
├── repositories.html    # Repository analysis
├── analytics.html       # Activity analytics
├── css/
│   └── styles.css      # Custom styles
└── js/
    ├── main.js         # Home page logic
    ├── profile.js      # Profile page logic
    ├── repositories.js # Repositories page logic
    └── analytics.js    # Analytics page logic
```

## 🚀 Getting Started

### Prerequisites
- Python 3.11+
- GitHub account (optional: GitHub token for higher API rate limits)

### Installation

The application is already configured and ready to run!

1. **Start the server** (already running):
   ```bash
   uvicorn src.main:app --host 0.0.0.0 --port 5000
   ```

2. **Open your browser** and navigate to the application

3. **Enter a GitHub username** in any of these formats:
   - Just the username: `Alqudimi`
   - Full URL: `https://github.com/Alqudimi`
   - With @ symbol: `@Alqudimi`

4. **Explore the analysis**:
   - Quick statistics preview on home page
   - Click "View Full Analysis" for detailed insights
   - Navigate between Profile, Repositories, and Analytics pages

## 📡 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/user/{username}` | GET | Get basic user profile |
| `/api/user/{username}/analyze` | GET | Get comprehensive analysis |
| `/api/user/{username}/repositories` | GET | Get all repositories |
| `/api/user/{username}/events` | GET | Get recent events |
| `/api/repo/{username}/{repo}/languages` | GET | Get repository languages |
| `/api/repo/{username}/{repo}/commits` | GET | Get repository commits |

## 🎯 How to Use

1. **Search for a Profile**
   - Enter any GitHub username on the home page
   - The app accepts usernames, URLs, or @mentions
   - View quick statistics preview

2. **Profile Overview**
   - See complete user information
   - View follower/following stats
   - Check language distribution chart
   - See recent activity feed

3. **Repository Analysis**
   - Browse all repositories
   - Search by name or description
   - Filter by programming language
   - Sort by stars, forks, or update date
   - View repository statistics charts

4. **Analytics Dashboard**
   - Track recent commits, PRs, and issues
   - View activity distribution over time
   - See event types breakdown
   - Analyze hourly activity patterns
   - Browse recent events chronologically

## 🔧 Technology Stack

**Backend:**
- FastAPI - Modern, fast web framework
- httpx - Async HTTP client for GitHub API
- Pydantic - Data validation
- Uvicorn - ASGI server

**Frontend:**
- HTML5 & CSS3
- Vanilla JavaScript (ES6+)
- Tailwind CSS - Utility-first CSS framework
- Chart.js - Beautiful data visualizations
- Font Awesome - Icon library

**API:**
- GitHub REST API v3

## 🌟 Features Highlights

- ✅ **Multi-page Architecture** - Organized, maintainable code structure
- ✅ **Real-time Data** - Fetches live data from GitHub API
- ✅ **Smart Caching** - Stores data in localStorage for performance
- ✅ **Responsive Design** - Works on desktop, tablet, and mobile
- ✅ **Interactive Charts** - Visual representation of data with Chart.js
- ✅ **URL Support** - Accepts GitHub URLs, not just usernames
- ✅ **Error Handling** - Graceful error messages and fallbacks
- ✅ **Clean Architecture** - Separation of concerns with services layer

## 📝 Development Notes

- The application caches analyzed data in browser localStorage for better performance
- GitHub API has rate limits (60 requests/hour without token, 5000 with token)
- For production use, consider adding a GitHub personal access token
- The app uses GitHub REST API v3 for all data fetching

## 🚢 Deployment

The application is configured for deployment with:
- **Deployment Type**: Autoscale (serverless)
- **Run Command**: `uvicorn src.main:app --host 0.0.0.0 --port 5000`
- **Port**: 5000

You can deploy this application directly from the Replit interface!

## 📄 License

This project is open source and available for educational and personal use.

## 🤝 Contributing

The codebase is structured for easy expansion:
- Add new API endpoints in `src/routes/api.py`
- Add new GitHub service methods in `src/services/github_service.py`
- Create new pages in `static/` directory
- Add visualizations using Chart.js

---

**Built with ❤️ using FastAPI and modern web technologies**
