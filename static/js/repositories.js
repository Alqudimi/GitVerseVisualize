let allRepos = [];
let filteredRepos = [];

async function loadRepositories() {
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
        
        allRepos = data.repositories;
        filteredRepos = [...allRepos];
        
        displayRepositories();
        createCharts(data);
        populateLanguageFilter(data.language_distribution);
        
        document.getElementById('loading').classList.add('hidden');
        document.getElementById('repos-content').classList.remove('hidden');
        
    } catch (error) {
        console.error('Error loading repositories:', error);
        window.location.href = '/';
    }
}

function displayRepositories() {
    const container = document.getElementById('repos-list');
    container.innerHTML = '';
    
    if (filteredRepos.length === 0) {
        document.getElementById('no-results').classList.remove('hidden');
        return;
    }
    
    document.getElementById('no-results').classList.add('hidden');
    
    filteredRepos.forEach(repo => {
        const repoEl = document.createElement('div');
        repoEl.className = 'bg-gray-800 bg-opacity-50 backdrop-blur-md rounded-xl p-6 hover:bg-opacity-70 transition';
        
        const updatedDate = new Date(repo.updated_at);
        const timeAgo = getTimeAgo(updatedDate);
        
        const username = localStorage.getItem('github_username');
        
        repoEl.innerHTML = `
            <div class="flex flex-col md:flex-row md:items-start md:justify-between">
                <div class="flex-1">
                    <div class="flex items-center space-x-3 mb-2">
                        <h3 class="text-xl font-bold text-purple-400">
                            <a href="${repo.html_url}" target="_blank" class="hover:underline">
                                ${repo.name}
                            </a>
                        </h3>
                        ${repo.private ? '<span class="px-2 py-1 bg-yellow-600 text-xs rounded">Private</span>' : '<span class="px-2 py-1 bg-green-600 text-xs rounded">Public</span>'}
                        ${repo.fork ? '<span class="px-2 py-1 bg-blue-600 text-xs rounded">Fork</span>' : ''}
                    </div>
                    <p class="text-gray-400 mb-3">${repo.description || 'No description available'}</p>
                    <div class="flex flex-wrap gap-4 text-sm text-gray-400">
                        ${repo.language ? `<span><i class="fas fa-circle" style="color: ${getLanguageColor(repo.language)}"></i> ${repo.language}</span>` : ''}
                        <span><i class="fas fa-star text-yellow-400"></i> ${repo.stargazers_count}</span>
                        <span><i class="fas fa-code-fork text-blue-400"></i> ${repo.forks_count}</span>
                        <span><i class="fas fa-eye text-gray-400"></i> ${repo.watchers_count}</span>
                        ${repo.license ? `<span><i class="fas fa-balance-scale"></i> ${repo.license.name}</span>` : ''}
                        <span><i class="fas fa-clock"></i> ${timeAgo}</span>
                    </div>
                </div>
                <div class="mt-4 md:mt-0 md:ml-4">
                    <a href="/repository-detail?user=${username}&repo=${repo.name}" 
                       class="inline-flex items-center px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition">
                        <i class="fas fa-microscope mr-2"></i>
                        Deep Dive
                    </a>
                </div>
            </div>
        `;
        
        container.appendChild(repoEl);
    });
}

function createCharts(data) {
    const statsCtx = document.getElementById('repoStatsChart').getContext('2d');
    const languagesCtx = document.getElementById('topLanguagesChart').getContext('2d');
    
    const publicRepos = data.repositories.filter(r => !r.private).length;
    const privateRepos = data.repositories.filter(r => r.private).length;
    const forkedRepos = data.repositories.filter(r => r.fork).length;
    const originalRepos = data.repositories.filter(r => !r.fork).length;
    
    new Chart(statsCtx, {
        type: 'bar',
        data: {
            labels: ['Public', 'Private', 'Original', 'Forked'],
            datasets: [{
                label: 'Repositories',
                data: [publicRepos, privateRepos, originalRepos, forkedRepos],
                backgroundColor: ['#10B981', '#F59E0B', '#8B5CF6', '#3B82F6'],
                borderColor: '#1F2937',
                borderWidth: 2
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
                    ticks: { color: '#9CA3AF' },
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
    
    const topLanguages = Object.entries(data.language_distribution)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
    
    new Chart(languagesCtx, {
        type: 'pie',
        data: {
            labels: topLanguages.map(l => l[0]),
            datasets: [{
                data: topLanguages.map(l => l[1]),
                backgroundColor: ['#8B5CF6', '#EC4899', '#10B981', '#F59E0B', '#3B82F6'],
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
                        padding: 10
                    }
                }
            }
        }
    });
}

function populateLanguageFilter(languages) {
    const select = document.getElementById('filter-language');
    Object.keys(languages).sort().forEach(lang => {
        const option = document.createElement('option');
        option.value = lang;
        option.textContent = lang;
        select.appendChild(option);
    });
}

function filterRepos() {
    const searchTerm = document.getElementById('search-repos').value.toLowerCase();
    const selectedLanguage = document.getElementById('filter-language').value;
    
    filteredRepos = allRepos.filter(repo => {
        const matchesSearch = repo.name.toLowerCase().includes(searchTerm) || 
                             (repo.description && repo.description.toLowerCase().includes(searchTerm));
        const matchesLanguage = !selectedLanguage || repo.language === selectedLanguage;
        return matchesSearch && matchesLanguage;
    });
    
    sortRepos();
}

function sortRepos() {
    const sortBy = document.getElementById('sort-repos').value;
    
    filteredRepos.sort((a, b) => {
        switch(sortBy) {
            case 'stars':
                return b.stargazers_count - a.stargazers_count;
            case 'forks':
                return b.forks_count - a.forks_count;
            case 'name':
                return a.name.localeCompare(b.name);
            case 'updated':
            default:
                return new Date(b.updated_at) - new Date(a.updated_at);
        }
    });
    
    displayRepositories();
}

function getLanguageColor(language) {
    const colors = {
        'JavaScript': '#f1e05a',
        'Python': '#3572A5',
        'Java': '#b07219',
        'TypeScript': '#2b7489',
        'C++': '#f34b7d',
        'C': '#555555',
        'C#': '#178600',
        'PHP': '#4F5D95',
        'Ruby': '#701516',
        'Go': '#00ADD8',
        'Rust': '#dea584',
        'Swift': '#ffac45',
        'Kotlin': '#F18E33',
        'HTML': '#e34c26',
        'CSS': '#563d7c'
    };
    return colors[language] || '#8B5CF6';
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

loadRepositories();
