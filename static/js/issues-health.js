// Get username from localStorage
const username = localStorage.getItem('analyzedUsername');

if (!username) {
    window.location.href = '/';
}

document.getElementById('username-display').textContent = `Issue Health Analysis for @${username}`;

// Fetch and display issue health data
async function loadIssueHealth() {
    try {
        const response = await fetch(`/api/issues/health/${username}`);
        const data = await response.json();
        
        if (!data.success) {
            showError('Failed to load issue health data');
            return;
        }
        
        displayIssueHealth(data.data);
    } catch (error) {
        console.error('Error loading issue health:', error);
        showError(error.message);
    }
}

function displayIssueHealth(data) {
    const { summary, repository_breakdown, recent_issues, ai_insights } = data;
    
    // Display health score
    document.getElementById('health-score').textContent = summary.health_score;
    const healthBar = document.getElementById('health-bar');
    healthBar.style.width = `${summary.health_score}%`;
    
    // Color the health bar based on score
    if (summary.health_score >= 75) {
        healthBar.style.backgroundColor = '#10b981'; // green
    } else if (summary.health_score >= 50) {
        healthBar.style.backgroundColor = '#f59e0b'; // yellow
    } else {
        healthBar.style.backgroundColor = '#ef4444'; // red
    }
    
    // Display statistics
    document.getElementById('total-issues').textContent = summary.total_issues;
    document.getElementById('close-rate').textContent = `${summary.avg_close_rate}%`;
    document.getElementById('response-time').textContent = summary.median_response_hours 
        ? `${summary.median_response_hours}h` 
        : 'N/A';
    document.getElementById('stale-count').textContent = `${summary.total_stale} (${summary.stale_percentage}%)`;
    
    // Display AI insights
    if (ai_insights) {
        document.getElementById('ai-health-assessment').textContent = ai_insights.health_assessment;
        document.getElementById('ai-response-quality').textContent = ai_insights.response_quality;
        
        // Urgency badge
        const urgencyBadge = document.getElementById('urgency-badge');
        urgencyBadge.textContent = ai_insights.urgency_level;
        const urgencyColors = {
            'Low': 'bg-green-500',
            'Moderate': 'bg-yellow-500',
            'High': 'bg-orange-500',
            'Critical': 'bg-red-500'
        };
        urgencyBadge.className = `px-3 py-1 rounded-full text-sm font-semibold ${urgencyColors[ai_insights.urgency_level] || 'bg-gray-500'}`;
        
        // Triage priorities
        const triageList = document.getElementById('triage-priorities');
        triageList.innerHTML = ai_insights.triage_priorities.map(priority => `
            <li class="flex items-start">
                <i class="fas fa-exclamation-circle text-orange-400 mt-1 mr-2"></i>
                <span class="text-gray-300">${priority}</span>
            </li>
        `).join('');
        
        // Strengths
        const strengthsList = document.getElementById('ai-strengths');
        strengthsList.innerHTML = ai_insights.strengths.map(strength => `
            <li class="flex items-start">
                <i class="fas fa-check-circle text-green-400 mt-1 mr-2 text-sm"></i>
                <span class="text-gray-300 text-sm">${strength}</span>
            </li>
        `).join('');
        
        // Improvement areas
        const improvementList = document.getElementById('ai-improvement-areas');
        improvementList.innerHTML = ai_insights.improvement_areas.map(area => `
            <li class="flex items-start">
                <i class="fas fa-arrow-up text-yellow-400 mt-1 mr-2 text-sm"></i>
                <span class="text-gray-300 text-sm">${area}</span>
            </li>
        `).join('');
        
        // Best practices
        const practicesList = document.getElementById('ai-best-practices');
        practicesList.innerHTML = ai_insights.best_practices.map(practice => `
            <li class="flex items-start">
                <i class="fas fa-lightbulb text-blue-400 mt-1 mr-2 text-sm"></i>
                <span class="text-gray-300 text-sm">${practice}</span>
            </li>
        `).join('');
    }
    
    // Display repository breakdown
    const repoTable = document.getElementById('repo-breakdown');
    repoTable.innerHTML = repository_breakdown.map(repo => `
        <tr class="border-b border-gray-800 hover:bg-gray-800 hover:bg-opacity-30 transition">
            <td class="py-3 pr-4">
                <div class="flex items-center">
                    <i class="fas fa-folder text-purple-400 mr-2"></i>
                    <span class="font-semibold">${repo.repo_name}</span>
                    ${repo.repo_stars > 0 ? `<span class="ml-2 text-yellow-400 text-sm"><i class="fas fa-star"></i> ${repo.repo_stars}</span>` : ''}
                </div>
            </td>
            <td class="py-3 pr-4 text-center text-orange-400">${repo.open_issues}</td>
            <td class="py-3 pr-4 text-center text-green-400">${repo.closed_issues}</td>
            <td class="py-3 pr-4 text-center text-red-400">${repo.stale_issues}</td>
            <td class="py-3 pr-4 text-center">${repo.issue_close_rate.toFixed(1)}%</td>
            <td class="py-3 pr-4 text-center">${repo.avg_response_time_hours ? repo.avg_response_time_hours.toFixed(1) + 'h' : 'N/A'}</td>
        </tr>
    `).join('');
    
    // Display recent issues
    const recentIssuesList = document.getElementById('recent-issues');
    recentIssuesList.innerHTML = recent_issues.slice(0, 10).map(issue => {
        const createdDate = new Date(issue.created_at);
        const now = new Date();
        const ageHours = Math.floor((now - createdDate) / (1000 * 60 * 60));
        const ageDays = Math.floor(ageHours / 24);
        const ageDisplay = ageDays > 0 ? `${ageDays}d ago` : `${ageHours}h ago`;
        
        const stateColor = issue.state === 'open' ? 'text-green-400' : 'text-gray-400';
        const stateIcon = issue.state === 'open' ? 'fa-circle-dot' : 'fa-check-circle';
        
        return `
            <div class="bg-gray-800 bg-opacity-30 p-4 rounded-lg hover:bg-opacity-50 transition">
                <div class="flex items-start justify-between">
                    <div class="flex-1">
                        <div class="flex items-center mb-2">
                            <i class="fas ${stateIcon} ${stateColor} mr-2"></i>
                            <a href="${issue.html_url}" target="_blank" class="text-blue-400 hover:text-blue-300 font-semibold">${issue.title}</a>
                        </div>
                        <div class="text-sm text-gray-400">
                            <span class="mr-4"><i class="fas fa-hashtag mr-1"></i>${issue.number}</span>
                            <span class="mr-4"><i class="fas fa-clock mr-1"></i>${ageDisplay}</span>
                            <span><i class="fas fa-user mr-1"></i>${issue.user.login}</span>
                        </div>
                    </div>
                    <div class="text-right text-sm">
                        <div class="text-gray-400">${issue.comments} comments</div>
                        ${issue.labels.length > 0 ? `
                            <div class="mt-1">
                                ${issue.labels.slice(0, 2).map(label => `
                                    <span class="inline-block px-2 py-1 rounded text-xs" style="background-color: #${label.color}30; color: #${label.color}">
                                        ${label.name}
                                    </span>
                                `).join('')}
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    // Create charts
    createIssueDistributionChart(repository_breakdown);
    createIssueStatusChart(summary);
    
    // Show content
    document.getElementById('loading').classList.add('hidden');
    document.getElementById('content').classList.remove('hidden');
}

function createIssueDistributionChart(repoBreakdown) {
    const ctx = document.getElementById('issue-distribution-chart');
    const topRepos = repoBreakdown.slice(0, 8);
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: topRepos.map(r => r.repo_name),
            datasets: [
                {
                    label: 'Open Issues',
                    data: topRepos.map(r => r.open_issues),
                    backgroundColor: 'rgba(251, 146, 60, 0.8)',
                    borderColor: 'rgba(251, 146, 60, 1)',
                    borderWidth: 1
                },
                {
                    label: 'Closed Issues',
                    data: topRepos.map(r => r.closed_issues),
                    backgroundColor: 'rgba(52, 211, 153, 0.8)',
                    borderColor: 'rgba(52, 211, 153, 1)',
                    borderWidth: 1
                }
            ]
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

function createIssueStatusChart(summary) {
    const ctx = document.getElementById('issue-status-chart');
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Open', 'Closed', 'Stale'],
            datasets: [{
                data: [
                    summary.total_open - summary.total_stale,
                    summary.total_closed,
                    summary.total_stale
                ],
                backgroundColor: [
                    'rgba(59, 130, 246, 0.8)',
                    'rgba(52, 211, 153, 0.8)',
                    'rgba(239, 68, 68, 0.8)'
                ],
                borderColor: [
                    'rgba(59, 130, 246, 1)',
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

// Load data when page loads
loadIssueHealth();
