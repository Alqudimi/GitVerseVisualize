const username = localStorage.getItem('analyzedUsername');

if (!username) {
    window.location.href = '/';
}

document.getElementById('username-display').textContent = `Release Cadence Analysis for @${username}`;

async function loadReleaseCadence() {
    try {
        const response = await fetch(`/api/releases/cadence/${username}`);
        const data = await response.json();
        
        if (!data.success) {
            showError('Failed to load release cadence data');
            return;
        }
        
        displayReleaseCadence(data.data);
    } catch (error) {
        console.error('Error loading release cadence:', error);
        showError(error.message);
    }
}

function displayReleaseCadence(data) {
    const { summary, repository_breakdown, dormant_repos, ai_insights } = data;
    
    document.getElementById('cadence-score').textContent = summary.cadence_score;
    const cadenceBar = document.getElementById('cadence-bar');
    cadenceBar.style.width = `${summary.cadence_score}%`;
    
    if (summary.cadence_score >= 75) {
        cadenceBar.style.backgroundColor = '#10b981';
    } else if (summary.cadence_score >= 50) {
        cadenceBar.style.backgroundColor = '#f59e0b';
    } else {
        cadenceBar.style.backgroundColor = '#ef4444';
    }
    
    document.getElementById('total-releases').textContent = summary.total_releases;
    document.getElementById('release-percentage').textContent = `${summary.release_percentage}%`;
    document.getElementById('avg-interval').textContent = summary.avg_release_interval_days 
        ? `${summary.avg_release_interval_days}d` 
        : 'N/A';
    document.getElementById('dormant-count').textContent = summary.dormant_repos_count;
    
    if (ai_insights) {
        document.getElementById('ai-cadence-assessment').textContent = ai_insights.cadence_assessment;
        document.getElementById('ai-delivery-discipline').textContent = ai_insights.delivery_discipline;
        
        const maturityBadge = document.getElementById('maturity-badge');
        maturityBadge.textContent = ai_insights.maturity_level;
        const maturityColors = {
            'Emerging': 'bg-gray-500',
            'Developing': 'bg-blue-500',
            'Mature': 'bg-green-500',
            'Optimized': 'bg-purple-500'
        };
        maturityBadge.className = `px-3 py-1 rounded-full text-sm font-semibold ${maturityColors[ai_insights.maturity_level] || 'bg-gray-500'}`;
        
        const recommendationsList = document.getElementById('release-recommendations');
        recommendationsList.innerHTML = ai_insights.release_recommendations.map(rec => `
            <li class="flex items-start">
                <i class="fas fa-rocket text-indigo-400 mt-1 mr-2"></i>
                <span class="text-gray-300">${rec}</span>
            </li>
        `).join('');
        
        const strengthsList = document.getElementById('ai-strengths');
        strengthsList.innerHTML = ai_insights.strengths.map(strength => `
            <li class="flex items-start">
                <i class="fas fa-check-circle text-green-400 mt-1 mr-2 text-sm"></i>
                <span class="text-gray-300 text-sm">${strength}</span>
            </li>
        `).join('');
        
        const improvementList = document.getElementById('ai-improvement-areas');
        improvementList.innerHTML = ai_insights.improvement_areas.map(area => `
            <li class="flex items-start">
                <i class="fas fa-arrow-up text-yellow-400 mt-1 mr-2 text-sm"></i>
                <span class="text-gray-300 text-sm">${area}</span>
            </li>
        `).join('');
        
        const practicesList = document.getElementById('ai-best-practices');
        practicesList.innerHTML = ai_insights.best_practices.map(practice => `
            <li class="flex items-start">
                <i class="fas fa-lightbulb text-blue-400 mt-1 mr-2 text-sm"></i>
                <span class="text-gray-300 text-sm">${practice}</span>
            </li>
        `).join('');
    }
    
    const repoTable = document.getElementById('repo-breakdown');
    repoTable.innerHTML = repository_breakdown.map(repo => `
        <tr class="border-b border-gray-800 hover:bg-gray-800 hover:bg-opacity-30 transition">
            <td class="py-3 pr-4">
                <div class="flex items-center">
                    <i class="fas fa-folder text-indigo-400 mr-2"></i>
                    <span class="font-semibold">${repo.repo_name}</span>
                    ${repo.repo_stars > 0 ? `<span class="ml-2 text-yellow-400 text-sm"><i class="fas fa-star"></i> ${repo.repo_stars}</span>` : ''}
                </div>
            </td>
            <td class="py-3 pr-4 text-center ${repo.release_count > 0 ? 'text-green-400' : 'text-gray-500'}">${repo.release_count}</td>
            <td class="py-3 pr-4 text-center">${repo.avg_release_interval_days ? repo.avg_release_interval_days + 'd' : 'N/A'}</td>
            <td class="py-3 pr-4 text-center">${repo.days_since_last_release ? repo.days_since_last_release + 'd' : 'N/A'}</td>
            <td class="py-3 pr-4 text-center">${repo.commit_velocity.toFixed(2)}</td>
            <td class="py-3 pr-4 text-center">
                ${repo.is_dormant 
                    ? '<span class="px-2 py-1 bg-red-500 bg-opacity-20 text-red-400 rounded text-xs">Dormant</span>'
                    : '<span class="px-2 py-1 bg-green-500 bg-opacity-20 text-green-400 rounded text-xs">Active</span>'}
            </td>
        </tr>
    `).join('');
    
    if (dormant_repos.length > 0) {
        document.getElementById('dormant-section').classList.remove('hidden');
        const dormantContainer = document.getElementById('dormant-repos');
        dormantContainer.innerHTML = dormant_repos.map(repo => `
            <div class="bg-red-900 bg-opacity-20 p-4 rounded-lg border border-red-500 border-opacity-30">
                <div class="flex items-center justify-between mb-2">
                    <div class="flex items-center">
                        <i class="fas fa-moon text-red-400 mr-2"></i>
                        <span class="font-semibold">${repo.repo_name}</span>
                    </div>
                    ${repo.stars > 0 ? `<span class="text-yellow-400 text-sm"><i class="fas fa-star"></i> ${repo.stars}</span>` : ''}
                </div>
                <div class="text-sm text-gray-400">
                    <i class="fas fa-clock mr-1"></i>Inactive for ${repo.days_inactive} days
                </div>
            </div>
        `).join('');
    }
    
    createReleaseDistributionChart(repository_breakdown);
    createRepoStatusChart(summary, repository_breakdown);
    
    document.getElementById('loading').classList.add('hidden');
    document.getElementById('content').classList.remove('hidden');
}

function createReleaseDistributionChart(repoBreakdown) {
    const ctx = document.getElementById('release-distribution-chart');
    const topRepos = repoBreakdown.filter(r => r.release_count > 0).slice(0, 8);
    
    if (topRepos.length === 0) {
        ctx.parentElement.innerHTML = '<p class="text-gray-400 text-center py-8">No releases found</p>';
        return;
    }
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: topRepos.map(r => r.repo_name),
            datasets: [{
                label: 'Release Count',
                data: topRepos.map(r => r.release_count),
                backgroundColor: 'rgba(99, 102, 241, 0.8)',
                borderColor: 'rgba(99, 102, 241, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { color: '#9ca3af' },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' }
                },
                x: {
                    ticks: { 
                        color: '#9ca3af',
                        maxRotation: 45,
                        minRotation: 45
                    },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' }
                }
            },
            plugins: {
                legend: {
                    labels: { color: '#9ca3af' }
                }
            }
        }
    });
}

function createRepoStatusChart(summary, repoBreakdown) {
    const ctx = document.getElementById('repo-status-chart');
    const activeRepos = repoBreakdown.filter(r => !r.is_dormant).length;
    const dormantRepos = repoBreakdown.filter(r => r.is_dormant).length;
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Active', 'Dormant'],
            datasets: [{
                data: [activeRepos, dormantRepos],
                backgroundColor: [
                    'rgba(52, 211, 153, 0.8)',
                    'rgba(239, 68, 68, 0.8)'
                ],
                borderColor: [
                    'rgba(52, 211, 153, 1)',
                    'rgba(239, 68, 68, 1)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { 
                        color: '#9ca3af',
                        padding: 15
                    }
                }
            }
        }
    });
}

function showError(message) {
    document.getElementById('loading').classList.add('hidden');
    document.getElementById('error').classList.remove('hidden');
    document.getElementById('error-message').textContent = message;
}

loadReleaseCadence();
