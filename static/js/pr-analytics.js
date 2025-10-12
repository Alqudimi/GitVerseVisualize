const username = localStorage.getItem('currentUser');

if (!username) {
    window.location.href = '/';
}

document.getElementById('username-display').textContent = `Analyzing ${username}'s pull request activity`;

async function loadPRAnalytics() {
    try {
        const response = await fetch(`/api/pr-analytics/${username}`);
        const result = await response.json();
        
        if (!result.success) {
            throw new Error('Failed to load PR analytics');
        }
        
        displayPRAnalytics(result.data);
    } catch (error) {
        console.error('Error loading PR analytics:', error);
        document.getElementById('loading').classList.add('hidden');
        document.getElementById('error').classList.remove('hidden');
        document.getElementById('error-message').textContent = error.message;
    }
}

function displayPRAnalytics(data) {
    const stats = data.statistics;
    const aiInsights = data.ai_insights;
    const recentPRs = data.recent_prs || [];
    
    // Update statistics
    document.getElementById('total-prs').textContent = stats.total_prs || 0;
    document.getElementById('merge-rate').textContent = `${stats.merge_rate_percentage || 0}%`;
    document.getElementById('total-reviews').textContent = stats.total_reviews || 0;
    document.getElementById('collab-score').textContent = stats.collaboration_score || 0;
    document.getElementById('avg-merge-time').textContent = `${Math.round(stats.avg_merge_time_hours || 0)}h`;
    document.getElementById('repos-with-prs').textContent = stats.repos_with_prs || 0;
    document.getElementById('merged-count').textContent = stats.merged_prs || 0;
    document.getElementById('open-count').textContent = stats.open_prs || 0;
    document.getElementById('closed-count').textContent = stats.closed_prs || 0;
    
    // Update AI insights
    document.getElementById('collaboration-quality').textContent = aiInsights.collaboration_quality || 'N/A';
    document.getElementById('review-engagement').textContent = aiInsights.review_engagement || 'N/A';
    document.getElementById('collaboration-style').textContent = aiInsights.collaboration_style || 'N/A';
    
    // Display strengths
    const strengthsList = document.getElementById('strengths-list');
    strengthsList.innerHTML = '';
    (aiInsights.strengths || []).forEach(strength => {
        const li = document.createElement('li');
        li.className = 'flex items-start';
        li.innerHTML = `<i class="fas fa-star text-yellow-400 mr-2 mt-1"></i><span class="text-gray-300">${strength}</span>`;
        strengthsList.appendChild(li);
    });
    
    // Display best practices
    const practicesList = document.getElementById('best-practices-list');
    practicesList.innerHTML = '';
    (aiInsights.pr_best_practices || []).forEach(practice => {
        const li = document.createElement('li');
        li.className = 'flex items-start';
        li.innerHTML = `<i class="fas fa-check-circle text-green-400 mr-2 mt-1"></i><span class="text-gray-300">${practice}</span>`;
        practicesList.appendChild(li);
    });
    
    // Display improvement areas
    const improvementList = document.getElementById('improvement-list');
    improvementList.innerHTML = '';
    (aiInsights.improvement_areas || []).forEach(area => {
        const li = document.createElement('li');
        li.className = 'flex items-start';
        li.innerHTML = `<i class="fas fa-arrow-up text-purple-400 mr-2 mt-1"></i><span class="text-gray-300">${area}</span>`;
        improvementList.appendChild(li);
    });
    
    // Display recent PRs
    const prsList = document.getElementById('recent-prs-list');
    prsList.innerHTML = '';
    
    if (recentPRs.length === 0) {
        prsList.innerHTML = '<p class="text-gray-400 text-center py-8">No pull requests found</p>';
    } else {
        recentPRs.forEach(pr => {
            const prCard = document.createElement('div');
            prCard.className = 'bg-gray-800 bg-opacity-50 rounded-lg p-4 border border-gray-700 hover:border-purple-500 transition';
            
            const stateColor = pr.state === 'open' ? 'blue' : (pr.merged ? 'green' : 'red');
            const stateIcon = pr.state === 'open' ? 'circle' : (pr.merged ? 'check-circle' : 'times-circle');
            const stateText = pr.state === 'open' ? 'Open' : (pr.merged ? 'Merged' : 'Closed');
            
            prCard.innerHTML = `
                <div class="flex items-start justify-between mb-2">
                    <div class="flex-1">
                        <h4 class="text-lg font-semibold text-white mb-1">${pr.title}</h4>
                        <div class="flex items-center space-x-4 text-sm text-gray-400">
                            <span><i class="fas fa-hashtag"></i> ${pr.number}</span>
                            <span><i class="fas fa-folder"></i> ${pr.repository}</span>
                            <span><i class="fas fa-${stateIcon} text-${stateColor}-400"></i> ${stateText}</span>
                        </div>
                    </div>
                    <a href="${pr.url}" target="_blank" class="ml-4 px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition">
                        <i class="fas fa-external-link-alt"></i> View
                    </a>
                </div>
                <div class="text-sm text-gray-400 mt-2">
                    <span><i class="fas fa-clock"></i> Created: ${new Date(pr.created_at).toLocaleDateString()}</span>
                    ${pr.closed_at ? `<span class="ml-4"><i class="fas fa-calendar-check"></i> Closed: ${new Date(pr.closed_at).toLocaleDateString()}</span>` : ''}
                </div>
            `;
            
            prsList.appendChild(prCard);
        });
    }
    
    // Hide loading and show content
    document.getElementById('loading').classList.add('hidden');
    document.getElementById('content').classList.remove('hidden');
}

// Load data on page load
loadPRAnalytics();
