async function loadOrgData() {
    const orgName = document.getElementById('org-input').value.trim();
    
    if (!orgName) {
        alert('Please enter an organization name');
        return;
    }
    
    document.getElementById('content').classList.add('hidden');
    document.getElementById('error').classList.add('hidden');
    document.getElementById('loading').classList.remove('hidden');
    
    try {
        const response = await fetch(`/api/org-analytics/${orgName}`);
        const result = await response.json();
        
        if (!result.success) {
            throw new Error('Failed to load organization data');
        }
        
        displayOrgData(result.data);
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('loading').classList.add('hidden');
        document.getElementById('error').classList.remove('hidden');
        document.getElementById('error-message').textContent = error.message;
    }
}

function displayOrgData(data) {
    const stats = data.statistics;
    const insights = data.ai_insights;
    
    document.getElementById('total-members').textContent = stats.total_members || 0;
    document.getElementById('total-repos').textContent = stats.total_repos || 0;
    document.getElementById('total-stars').textContent = stats.total_stars || 0;
    document.getElementById('avg-stars').textContent = stats.avg_stars_per_repo || 0;
    
    document.getElementById('team-overview').textContent = insights.team_overview || 'N/A';
    document.getElementById('collab-culture').textContent = insights.collaboration_culture || 'N/A';
    document.getElementById('diversity-analysis').textContent = insights.diversity_analysis || 'N/A';
    
    const strengthsList = document.getElementById('team-strengths');
    strengthsList.innerHTML = '';
    (insights.team_strengths || []).forEach(strength => {
        const li = document.createElement('li');
        li.innerHTML = `<i class="fas fa-star text-yellow-400 mr-2"></i>${strength}`;
        strengthsList.appendChild(li);
    });
    
    const opportunitiesList = document.getElementById('growth-opportunities');
    opportunitiesList.innerHTML = '';
    (insights.growth_opportunities || []).forEach(opp => {
        const li = document.createElement('li');
        li.innerHTML = `<i class="fas fa-arrow-up text-green-400 mr-2"></i>${opp}`;
        opportunitiesList.appendChild(li);
    });
    
    const techList = document.getElementById('tech-focus');
    techList.innerHTML = '';
    (insights.technology_focus || []).forEach(tech => {
        const li = document.createElement('li');
        li.innerHTML = `<i class="fas fa-code text-purple-400 mr-2"></i>${tech}`;
        techList.appendChild(li);
    });
    
    const practicesList = document.getElementById('practices');
    practicesList.innerHTML = '';
    (insights.recommended_practices || []).forEach(practice => {
        const li = document.createElement('li');
        li.innerHTML = `<i class="fas fa-check-circle text-blue-400 mr-2"></i>${practice}`;
        practicesList.appendChild(li);
    });
    
    const reposContainer = document.getElementById('top-repos');
    reposContainer.innerHTML = '';
    (data.top_repos || []).forEach(repo => {
        const card = document.createElement('div');
        card.className = 'bg-gray-800 bg-opacity-50 rounded-lg p-4 border border-gray-700 hover:border-purple-500 transition';
        card.innerHTML = `
            <div class="flex justify-between items-start mb-2">
                <h4 class="text-lg font-semibold text-white">${repo.name}</h4>
                <div class="flex items-center space-x-3 text-sm">
                    <span class="text-yellow-400"><i class="fas fa-star"></i> ${repo.stargazers_count || 0}</span>
                    <span class="text-blue-400"><i class="fas fa-code-fork"></i> ${repo.forks_count || 0}</span>
                </div>
            </div>
            <p class="text-gray-400 text-sm mb-2">${repo.description || 'No description'}</p>
            <a href="${repo.html_url}" target="_blank" class="text-purple-400 hover:text-purple-300 text-sm">
                <i class="fas fa-external-link-alt mr-1"></i>View Repository
            </a>
        `;
        reposContainer.appendChild(card);
    });
    
    document.getElementById('loading').classList.add('hidden');
    document.getElementById('content').classList.remove('hidden');
}

document.getElementById('org-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') loadOrgData();
});
