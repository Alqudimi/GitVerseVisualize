const urlParams = new URLSearchParams(window.location.search);
const username = urlParams.get('user');
const repoName = urlParams.get('repo');

if (!username || !repoName) {
    document.getElementById('loading').classList.add('hidden');
    document.getElementById('error').classList.remove('hidden');
    document.getElementById('error-message').textContent = 'Missing repository information. Please select a repository first.';
} else {
    loadRepositoryAnalysis();
}

async function loadRepositoryAnalysis() {
    try {
        const response = await fetch(`/api/repo/${username}/${repoName}/analyze`);
        const result = await response.json();

        if (!result.success) {
            throw new Error(result.detail || 'Failed to load repository analysis');
        }

        const data = result.data;
        displayRepositoryData(data);

        document.getElementById('loading').classList.add('hidden');
        document.getElementById('content').classList.remove('hidden');
    } catch (error) {
        console.error('Error loading repository:', error);
        document.getElementById('loading').classList.add('hidden');
        document.getElementById('error').classList.remove('hidden');
        document.getElementById('error-message').textContent = error.message;
    }
}

function displayRepositoryData(data) {
    const repo = data.repository;
    const stats = data.statistics;
    const ai = data.ai_insights;

    document.getElementById('repo-title').textContent = repo.full_name || `${username}/${repoName}`;
    document.getElementById('repo-description').textContent = repo.description || 'No description available';
    document.getElementById('github-link').href = repo.html_url;

    document.getElementById('stars').textContent = stats.stars.toLocaleString();
    document.getElementById('forks').textContent = stats.forks.toLocaleString();
    document.getElementById('watchers').textContent = stats.watchers.toLocaleString();
    document.getElementById('issues').textContent = stats.open_issues;

    updateScoreCircle('quality-score', 'quality-ring', ai.code_quality_score);
    updateScoreCircle('maintainability-score', 'maintainability-ring', ai.maintainability_score);
    updateScoreCircle('community-score', 'community-ring', ai.community_health_score);

    document.getElementById('ai-overview').textContent = ai.overview;
    document.getElementById('ai-purpose').textContent = ai.purpose_analysis;

    const techStackContainer = document.getElementById('tech-stack');
    techStackContainer.innerHTML = ai.technical_stack.map(tech => 
        `<div class="flex items-center py-2 px-3 bg-purple-900/30 rounded-lg">
            <i class="fas fa-check text-purple-400 mr-2"></i>
            <span>${tech}</span>
        </div>`
    ).join('');

    const featuresContainer = document.getElementById('key-features');
    featuresContainer.innerHTML = ai.key_features.map(feature => 
        `<div class="flex items-center py-2 px-3 bg-blue-900/30 rounded-lg">
            <i class="fas fa-star text-yellow-400 mr-2"></i>
            <span>${feature}</span>
        </div>`
    ).join('');

    if (data.languages && Object.keys(data.languages).length > 0) {
        renderLanguageChart(data.languages);
    }

    if (data.top_contributors && data.top_contributors.length > 0) {
        const contributorsContainer = document.getElementById('contributors');
        contributorsContainer.innerHTML = data.top_contributors.map(contributor => 
            `<div class="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                <div class="flex items-center">
                    <img src="${contributor.avatar_url}" class="w-10 h-10 rounded-full mr-3">
                    <div>
                        <a href="${contributor.html_url}" target="_blank" class="text-purple-400 hover:text-purple-300">
                            ${contributor.login}
                        </a>
                        <p class="text-sm text-gray-400">${contributor.contributions} contributions</p>
                    </div>
                </div>
            </div>`
        ).join('');
    }

    const strengthsList = document.getElementById('strengths');
    strengthsList.innerHTML = ai.strengths.map(strength => 
        `<li class="flex items-start">
            <i class="fas fa-check-circle text-green-400 mr-2 mt-1"></i>
            <span>${strength}</span>
        </li>`
    ).join('');

    const improvementsList = document.getElementById('improvements');
    improvementsList.innerHTML = ai.improvement_areas.map(area => 
        `<li class="flex items-start">
            <i class="fas fa-arrow-up text-orange-400 mr-2 mt-1"></i>
            <span>${area}</span>
        </li>`
    ).join('');

    const recommendationsContainer = document.getElementById('recommendations');
    recommendationsContainer.innerHTML = ai.recommendations.map((rec, index) => 
        `<div class="p-4 bg-blue-900/20 border border-blue-500/30 rounded-lg">
            <div class="flex items-start">
                <div class="bg-blue-600 rounded-full w-8 h-8 flex items-center justify-center mr-3 flex-shrink-0">
                    ${index + 1}
                </div>
                <p class="flex-1">${rec}</p>
            </div>
        </div>`
    ).join('');

    document.getElementById('target-audience').textContent = ai.target_audience;
    document.getElementById('learning-value').textContent = ai.learning_value;
}

function updateScoreCircle(valueId, ringId, score) {
    const valueElement = document.getElementById(valueId);
    const ringElement = document.getElementById(ringId);
    
    valueElement.textContent = score;
    
    const circumference = 2 * Math.PI * 45;
    const offset = circumference - (score / 100) * circumference;
    ringElement.style.strokeDasharray = circumference;
    ringElement.style.strokeDashoffset = offset;
    
    let color = '#ef4444';
    if (score >= 80) color = '#10b981';
    else if (score >= 60) color = '#3b82f6';
    else if (score >= 40) color = '#f59e0b';
    
    ringElement.style.stroke = color;
}

function renderLanguageChart(languages) {
    const ctx = document.getElementById('languageChart').getContext('2d');
    
    const sortedLanguages = Object.entries(languages)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8);
    
    const labels = sortedLanguages.map(([lang]) => lang);
    const data = sortedLanguages.map(([, bytes]) => bytes);
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: [
                    '#8b5cf6', '#ec4899', '#3b82f6', '#10b981',
                    '#f59e0b', '#ef4444', '#6366f1', '#14b8a6'
                ],
                borderColor: 'rgba(17, 24, 39, 0.8)',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#fff',
                        padding: 10,
                        font: { size: 11 }
                    }
                }
            }
        }
    });
}
