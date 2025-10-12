const API_BASE = '/api';

let currentUsername = '';

async function loadAIInsights() {
    const urlParams = new URLSearchParams(window.location.search);
    currentUsername = urlParams.get('username') || localStorage.getItem('github_username');

    if (!currentUsername) {
        showError('No username provided. Please search for a GitHub user first from the home page.');
        return;
    }
    
    localStorage.setItem('github_username', currentUsername);

    document.getElementById('username-display').textContent = `Analyzing ${currentUsername}'s profile`;

    try {
        await Promise.all([
            loadProfileSummary(),
            loadSkillsAnalysis(),
            loadRecommendations(),
            loadCodeQuality()
        ]);

        document.getElementById('loading').classList.add('hidden');
        document.getElementById('content').classList.remove('hidden');
    } catch (error) {
        console.error('Error loading AI insights:', error);
        showError('Failed to load AI insights. Please try again.');
    }
}

async function loadProfileSummary() {
    try {
        const response = await fetch(`${API_BASE}/ai/profile-summary/${currentUsername}`);
        const result = await response.json();

        if (result.success && result.data) {
            const data = result.data;
            document.getElementById('ai-summary').textContent = data.summary;
            
            const strengthsList = document.getElementById('strengths-list');
            strengthsList.innerHTML = data.strengths.map(s => 
                `<li class="text-gray-300"><i class="fas fa-check text-green-400 mr-2"></i>${s}</li>`
            ).join('');

            const expertiseList = document.getElementById('expertise-list');
            expertiseList.innerHTML = data.expertise_areas.map(e => 
                `<li class="text-gray-300"><i class="fas fa-star text-yellow-400 mr-2"></i>${e}</li>`
            ).join('');

            document.getElementById('recommended-focus').textContent = data.recommended_focus;
        } else {
            throw new Error('Failed to load profile summary');
        }
    } catch (error) {
        console.error('Error loading profile summary:', error);
        document.getElementById('ai-summary').innerHTML = '<span class="text-red-400"><i class="fas fa-exclamation-circle mr-2"></i>Unable to generate AI summary. Please try again later.</span>';
    }
}

async function loadSkillsAnalysis() {
    try {
        const response = await fetch(`${API_BASE}/ai/skills-analysis/${currentUsername}`);
        const result = await response.json();

        if (result.success && result.data) {
            const data = result.data;
            
            const levelBadge = document.getElementById('skill-level-badge');
            levelBadge.textContent = data.skill_level;
            levelBadge.className = 'ml-4 px-3 py-1 rounded-full text-sm ' + getSkillLevelColor(data.skill_level);

            const primarySkills = document.getElementById('primary-skills');
            primarySkills.innerHTML = data.primary_skills.map(skill => `
                <div class="bg-gray-700 bg-opacity-50 p-3 rounded-lg">
                    <div class="flex justify-between items-center mb-1">
                        <span class="font-semibold">${skill.skill}</span>
                        <span class="text-sm px-2 py-1 rounded ${getLevelColor(skill.level)}">${skill.level}</span>
                    </div>
                    <p class="text-sm text-gray-400">${skill.description}</p>
                </div>
            `).join('');

            const secondarySkills = document.getElementById('secondary-skills');
            secondarySkills.innerHTML = data.secondary_skills.map(skill => 
                `<span class="px-3 py-1 bg-purple-900 bg-opacity-50 rounded-full text-sm">${skill}</span>`
            ).join('');

            const growthAreas = document.getElementById('growth-areas');
            growthAreas.innerHTML = data.growth_areas.map(area => 
                `<li class="text-gray-300"><i class="fas fa-arrow-up text-blue-400 mr-2"></i>${area}</li>`
            ).join('');
        } else {
            throw new Error('Failed to load skills analysis');
        }
    } catch (error) {
        console.error('Error loading skills analysis:', error);
        document.getElementById('skills-content').innerHTML = '<p class="text-red-400"><i class="fas fa-exclamation-circle mr-2"></i>Unable to analyze skills. Please try again later.</p>';
    }
}

async function loadRecommendations() {
    try {
        const response = await fetch(`${API_BASE}/ai/recommendations/${currentUsername}`);
        const result = await response.json();

        if (result.success && result.data) {
            const data = result.data;
            
            document.getElementById('recommendations-reasoning').textContent = data.reasoning;

            const recommendationsList = document.getElementById('recommendations-list');
            recommendationsList.innerHTML = data.recommendations.map(rec => `
                <div class="bg-gray-700 bg-opacity-50 p-4 rounded-lg">
                    <div class="flex items-start justify-between">
                        <div class="flex-1">
                            <h5 class="font-semibold text-lg mb-1">
                                <i class="fas ${rec.type === 'existing_repo' ? 'fa-github' : 'fa-lightbulb'} text-purple-400 mr-2"></i>
                                ${rec.name}
                            </h5>
                            <p class="text-gray-300 text-sm">${rec.reason}</p>
                        </div>
                        <span class="px-2 py-1 rounded text-xs ${rec.type === 'existing_repo' ? 'bg-blue-900' : 'bg-green-900'} ml-3">
                            ${rec.type === 'existing_repo' ? 'Repository' : 'Project Idea'}
                        </span>
                    </div>
                </div>
            `).join('');
        } else {
            throw new Error('Failed to load recommendations');
        }
    } catch (error) {
        console.error('Error loading recommendations:', error);
        document.getElementById('recommendations-content').innerHTML = '<p class="text-red-400"><i class="fas fa-exclamation-circle mr-2"></i>Unable to generate recommendations. Please try again later.</p>';
    }
}

async function loadCodeQuality() {
    try {
        const response = await fetch(`${API_BASE}/ai/code-quality/${currentUsername}`);
        const result = await response.json();

        if (result.success && result.data) {
            const data = result.data;
            
            document.getElementById('quality-score').textContent = data.overall_score;
            
            const qualityBar = document.getElementById('quality-bar');
            qualityBar.style.width = `${data.overall_score}%`;
            qualityBar.className = `h-4 rounded-full transition-all duration-500 ${getQualityColor(data.overall_score)}`;

            document.getElementById('quality-summary').textContent = data.quality_summary;

            const strengths = document.getElementById('code-strengths');
            strengths.innerHTML = data.strengths.map(s => 
                `<li class="text-gray-300"><i class="fas fa-check-circle text-green-400 mr-2"></i>${s}</li>`
            ).join('');

            const improvements = document.getElementById('code-improvements');
            improvements.innerHTML = data.improvement_areas.map(i => 
                `<li class="text-gray-300"><i class="fas fa-arrow-circle-up text-yellow-400 mr-2"></i>${i}</li>`
            ).join('');

            const practices = document.getElementById('best-practices');
            practices.innerHTML = data.best_practices.map(p => 
                `<li class="text-gray-300"><i class="fas fa-star text-blue-400 mr-2"></i>${p}</li>`
            ).join('');
        } else {
            throw new Error('Failed to load code quality');
        }
    } catch (error) {
        console.error('Error loading code quality:', error);
        document.getElementById('code-quality-content').innerHTML = '<p class="text-red-400"><i class="fas fa-exclamation-circle mr-2"></i>Unable to analyze code quality. Please try again later.</p>';
    }
}

function getSkillLevelColor(level) {
    const lower = level.toLowerCase();
    if (lower.includes('expert')) return 'bg-purple-600';
    if (lower.includes('senior')) return 'bg-blue-600';
    if (lower.includes('mid')) return 'bg-green-600';
    return 'bg-gray-600';
}

function getLevelColor(level) {
    const lower = level.toLowerCase();
    if (lower === 'expert') return 'bg-purple-600';
    if (lower === 'advanced') return 'bg-blue-600';
    if (lower === 'intermediate') return 'bg-green-600';
    return 'bg-gray-600';
}

function getQualityColor(score) {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-blue-500';
    if (score >= 40) return 'bg-yellow-500';
    return 'bg-red-500';
}

function showError(message) {
    document.getElementById('loading').classList.add('hidden');
    document.getElementById('error').classList.remove('hidden');
    document.getElementById('error-message').textContent = message;
}

document.addEventListener('DOMContentLoaded', loadAIInsights);
