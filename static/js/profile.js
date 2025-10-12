let userData = null;

async function loadProfile() {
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
        
        userData = data;
        displayProfile(data);
        
    } catch (error) {
        console.error('Error loading profile:', error);
        window.location.href = '/';
    }
}

function displayProfile(data) {
    const profile = data.profile;
    
    document.getElementById('avatar').src = profile.avatar_url;
    document.getElementById('name').textContent = profile.name || profile.login;
    document.getElementById('username').textContent = '@' + profile.login;
    document.getElementById('bio').textContent = profile.bio || 'No bio available';
    document.getElementById('location').textContent = profile.location || 'Not specified';
    document.getElementById('company').textContent = profile.company || 'Not specified';
    
    if (profile.blog) {
        document.getElementById('blog').textContent = profile.blog;
        document.getElementById('blog').href = profile.blog.startsWith('http') ? profile.blog : 'https://' + profile.blog;
    } else {
        document.getElementById('blog').textContent = 'Not specified';
    }
    
    document.getElementById('twitter').textContent = profile.twitter_username ? '@' + profile.twitter_username : 'Not specified';
    document.getElementById('github-link').href = profile.html_url;
    
    document.getElementById('repos-stat').textContent = data.statistics.total_repos;
    document.getElementById('stars-stat').textContent = data.statistics.total_stars;
    document.getElementById('followers-stat').textContent = data.statistics.followers;
    document.getElementById('following-stat').textContent = data.statistics.following;
    document.getElementById('forks-stat').textContent = data.statistics.total_forks;
    document.getElementById('watchers-stat').textContent = data.statistics.total_watchers;
    document.getElementById('gists-stat').textContent = data.statistics.total_gists;
    document.getElementById('age-stat').textContent = data.statistics.account_age_days + ' days';
    
    const createdDate = new Date(profile.created_at);
    document.getElementById('created-stat').textContent = createdDate.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    
    createLanguageChart(data.language_distribution);
    
    displayRecentActivity(data.recent_activity);
    
    document.getElementById('loading').classList.add('hidden');
    document.getElementById('profile-content').classList.remove('hidden');
}

function createLanguageChart(languageData) {
    const ctx = document.getElementById('languageChart').getContext('2d');
    
    const labels = Object.keys(languageData).slice(0, 10);
    const values = Object.values(languageData).slice(0, 10);
    
    const colors = [
        '#8B5CF6', '#EC4899', '#10B981', '#F59E0B', '#3B82F6',
        '#EF4444', '#14B8A6', '#F97316', '#06B6D4', '#84CC16'
    ];
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: colors,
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
                        padding: 15,
                        font: {
                            size: 12
                        }
                    }
                }
            }
        }
    });
}

function displayRecentActivity(activities) {
    const container = document.getElementById('activity-list');
    container.innerHTML = '';
    
    activities.forEach(activity => {
        const activityEl = document.createElement('div');
        activityEl.className = 'bg-gray-700 bg-opacity-50 rounded-lg p-4 flex items-center space-x-4';
        
        let icon = 'fa-code';
        let color = 'text-purple-400';
        let actionText = activity.type;
        
        if (activity.type === 'PushEvent') {
            icon = 'fa-code-commit';
            color = 'text-green-400';
            actionText = 'Pushed to';
        } else if (activity.type === 'PullRequestEvent') {
            icon = 'fa-code-pull-request';
            color = 'text-blue-400';
            actionText = 'Pull request on';
        } else if (activity.type === 'IssuesEvent') {
            icon = 'fa-exclamation-circle';
            color = 'text-red-400';
            actionText = 'Issue on';
        } else if (activity.type === 'WatchEvent') {
            icon = 'fa-star';
            color = 'text-yellow-400';
            actionText = 'Starred';
        } else if (activity.type === 'ForkEvent') {
            icon = 'fa-code-fork';
            color = 'text-pink-400';
            actionText = 'Forked';
        } else if (activity.type === 'CreateEvent') {
            icon = 'fa-plus';
            color = 'text-cyan-400';
            actionText = 'Created';
        }
        
        const date = new Date(activity.created_at);
        const timeAgo = getTimeAgo(date);
        
        activityEl.innerHTML = `
            <div class="${color}">
                <i class="fas ${icon} text-xl"></i>
            </div>
            <div class="flex-1">
                <p class="text-white">${actionText} <span class="text-purple-400">${activity.repo.name}</span></p>
                <p class="text-gray-400 text-sm">${timeAgo}</p>
            </div>
        `;
        
        container.appendChild(activityEl);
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

loadProfile();
