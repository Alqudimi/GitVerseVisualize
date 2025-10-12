let analyticsData = null;

async function loadAnalytics() {
    const username = localStorage.getItem('github_username');
    const cachedData = localStorage.getItem('github_data');
    
    if (!username) {
        window.location.href = '/';
        return;
    }
    
    try {
        let data;
        if (cachedData) {
            data = JSON.parse(cachedData);
        } else {
            const response = await fetch(`/api/user/${username}/analyze`);
            const result = await response.json();
            data = result.data;
        }
        
        analyticsData = data;
        displayAnalytics(data);
        
    } catch (error) {
        console.error('Error loading analytics:', error);
        window.location.href = '/';
    }
}

function displayAnalytics(data) {
    document.getElementById('commits-stat').textContent = data.statistics.recent_commits;
    document.getElementById('prs-stat').textContent = data.statistics.recent_prs;
    document.getElementById('issues-stat').textContent = data.statistics.recent_issues;
    
    createActivityChart(data.recent_activity);
    createEventTypesChart(data.recent_activity);
    createTimelineChart(data.recent_activity);
    displayEvents(data.recent_activity);
    
    document.getElementById('loading').classList.add('hidden');
    document.getElementById('analytics-content').classList.remove('hidden');
}

function createActivityChart(activities) {
    const ctx = document.getElementById('activityChart').getContext('2d');
    
    const eventCounts = {};
    activities.forEach(activity => {
        const date = new Date(activity.created_at).toLocaleDateString();
        eventCounts[date] = (eventCounts[date] || 0) + 1;
    });
    
    const sortedDates = Object.keys(eventCounts).sort((a, b) => new Date(a) - new Date(b));
    const counts = sortedDates.map(date => eventCounts[date]);
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: sortedDates,
            datasets: [{
                label: 'Activity',
                data: counts,
                backgroundColor: 'rgba(139, 92, 246, 0.2)',
                borderColor: '#8B5CF6',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { color: '#9CA3AF' },
                    grid: { color: 'rgba(75, 85, 99, 0.2)' }
                },
                x: {
                    ticks: { 
                        color: '#9CA3AF',
                        maxRotation: 45,
                        minRotation: 45
                    },
                    grid: { color: 'rgba(75, 85, 99, 0.2)' }
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

function createEventTypesChart(activities) {
    const ctx = document.getElementById('eventTypesChart').getContext('2d');
    
    const eventTypes = {};
    activities.forEach(activity => {
        eventTypes[activity.type] = (eventTypes[activity.type] || 0) + 1;
    });
    
    const sortedTypes = Object.entries(eventTypes).sort((a, b) => b[1] - a[1]);
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: sortedTypes.map(([type]) => type.replace('Event', '')),
            datasets: [{
                data: sortedTypes.map(([, count]) => count),
                backgroundColor: [
                    '#8B5CF6', '#EC4899', '#10B981', '#F59E0B', '#3B82F6',
                    '#EF4444', '#14B8A6', '#F97316', '#06B6D4', '#84CC16'
                ],
                borderColor: '#1F2937',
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

function createTimelineChart(activities) {
    const ctx = document.getElementById('timelineChart').getContext('2d');
    
    const hourCounts = new Array(24).fill(0);
    activities.forEach(activity => {
        const hour = new Date(activity.created_at).getHours();
        hourCounts[hour]++;
    });
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Array.from({length: 24}, (_, i) => i + ':00'),
            datasets: [{
                label: 'Events by Hour',
                data: hourCounts,
                backgroundColor: '#8B5CF6',
                borderColor: '#1F2937',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { color: '#9CA3AF' },
                    grid: { color: 'rgba(75, 85, 99, 0.2)' }
                },
                x: {
                    ticks: { 
                        color: '#9CA3AF',
                        maxRotation: 90,
                        minRotation: 45
                    },
                    grid: { color: 'rgba(75, 85, 99, 0.2)' }
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

function displayEvents(activities) {
    const container = document.getElementById('events-list');
    container.innerHTML = '';
    
    activities.forEach(activity => {
        const eventEl = document.createElement('div');
        eventEl.className = 'bg-gray-700 bg-opacity-50 rounded-lg p-4';
        
        let icon = 'fa-code';
        let color = 'text-purple-400';
        let description = '';
        
        switch(activity.type) {
            case 'PushEvent':
                icon = 'fa-code-commit';
                color = 'text-green-400';
                const commitCount = activity.payload.commits?.length || 0;
                description = `Pushed ${commitCount} commit(s) to ${activity.repo.name}`;
                break;
            case 'PullRequestEvent':
                icon = 'fa-code-pull-request';
                color = 'text-blue-400';
                description = `${activity.payload.action} pull request in ${activity.repo.name}`;
                break;
            case 'IssuesEvent':
                icon = 'fa-exclamation-circle';
                color = 'text-red-400';
                description = `${activity.payload.action} issue in ${activity.repo.name}`;
                break;
            case 'WatchEvent':
                icon = 'fa-star';
                color = 'text-yellow-400';
                description = `Starred ${activity.repo.name}`;
                break;
            case 'ForkEvent':
                icon = 'fa-code-fork';
                color = 'text-pink-400';
                description = `Forked ${activity.repo.name}`;
                break;
            case 'CreateEvent':
                icon = 'fa-plus';
                color = 'text-cyan-400';
                description = `Created ${activity.payload.ref_type} in ${activity.repo.name}`;
                break;
            case 'DeleteEvent':
                icon = 'fa-trash';
                color = 'text-orange-400';
                description = `Deleted ${activity.payload.ref_type} in ${activity.repo.name}`;
                break;
            default:
                description = `${activity.type} in ${activity.repo.name}`;
        }
        
        const date = new Date(activity.created_at);
        const timeAgo = getTimeAgo(date);
        
        eventEl.innerHTML = `
            <div class="flex items-center space-x-4">
                <div class="${color}">
                    <i class="fas ${icon} text-xl"></i>
                </div>
                <div class="flex-1">
                    <p class="text-white">${description}</p>
                    <p class="text-gray-400 text-sm">${timeAgo}</p>
                </div>
            </div>
        `;
        
        container.appendChild(eventEl);
    });
}

function getTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + ' years ago';
    
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + ' months ago';
    
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + ' days ago';
    
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + ' hours ago';
    
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + ' minutes ago';
    
    return Math.floor(seconds) + ' seconds ago';
}

loadAnalytics();
