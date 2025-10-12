async function searchDevelopers() {
    const language = document.getElementById('language-filter').value;
    const location = document.getElementById('location-filter').value;
    const minFollowers = document.getElementById('followers-filter').value || 10;

    document.getElementById('empty-state').classList.add('hidden');
    document.getElementById('results').classList.add('hidden');
    document.getElementById('loading').classList.remove('hidden');

    try {
        const params = new URLSearchParams();
        if (language) params.append('language', language);
        if (location) params.append('location', location);
        if (minFollowers) params.append('min_followers', minFollowers);
        params.append('limit', '30');

        const response = await fetch(`/api/discover/developers?${params}`);
        const result = await response.json();

        if (!result.success) {
            throw new Error(result.detail || 'Failed to search developers');
        }

        displayResults(result.data);

        document.getElementById('loading').classList.add('hidden');
        document.getElementById('results').classList.remove('hidden');
    } catch (error) {
        console.error('Error searching developers:', error);
        document.getElementById('loading').classList.add('hidden');
        document.getElementById('empty-state').classList.remove('hidden');
        alert('Error searching developers: ' + error.message);
    }
}

function displayResults(data) {
    const developers = data.developers;
    const filters = data.filters;

    document.getElementById('results-count').textContent = developers.length;

    const activeFilters = [];
    if (filters.language) activeFilters.push(`Language: ${filters.language}`);
    if (filters.location) activeFilters.push(`Location: ${filters.location}`);
    if (filters.min_followers > 10) activeFilters.push(`Min Followers: ${filters.min_followers}`);
    
    document.getElementById('active-filters').innerHTML = activeFilters.length > 0 
        ? `(${activeFilters.join(', ')})` 
        : '';

    const grid = document.getElementById('developers-grid');
    grid.innerHTML = '';

    if (developers.length === 0) {
        document.getElementById('no-results').classList.remove('hidden');
        return;
    }

    document.getElementById('no-results').classList.add('hidden');

    developers.forEach(dev => {
        const card = document.createElement('div');
        card.className = 'glass-card p-6 hover:scale-105 transition-transform cursor-pointer';
        card.onclick = () => analyzeUser(dev.login);

        card.innerHTML = `
            <div class="flex items-start space-x-4">
                <img src="${dev.avatar_url}" class="w-20 h-20 rounded-full border-2 border-purple-500" alt="${dev.login}">
                <div class="flex-1 min-w-0">
                    <h3 class="text-xl font-bold text-purple-400 truncate">${dev.login}</h3>
                    ${dev.name ? `<p class="text-gray-300 truncate">${dev.name}</p>` : ''}
                    ${dev.bio ? `<p class="text-sm text-gray-400 mt-2 line-clamp-2">${dev.bio}</p>` : ''}
                    
                    <div class="flex flex-wrap gap-3 mt-4 text-sm">
                        <div class="flex items-center text-gray-400">
                            <i class="fas fa-users mr-1"></i>
                            <span>${dev.followers?.toLocaleString() || 0} followers</span>
                        </div>
                        <div class="flex items-center text-gray-400">
                            <i class="fas fa-code-branch mr-1"></i>
                            <span>${dev.public_repos || 0} repos</span>
                        </div>
                    </div>

                    ${dev.location ? `
                        <div class="mt-3 flex items-center text-sm text-gray-400">
                            <i class="fas fa-map-marker-alt mr-2"></i>
                            ${dev.location}
                        </div>
                    ` : ''}

                    ${dev.company ? `
                        <div class="mt-2 flex items-center text-sm text-gray-400">
                            <i class="fas fa-building mr-2"></i>
                            ${dev.company}
                        </div>
                    ` : ''}

                    <div class="mt-4 flex gap-2">
                        <a href="${dev.html_url}" target="_blank" 
                           onclick="event.stopPropagation()"
                           class="flex-1 text-center px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded text-sm transition">
                            <i class="fab fa-github mr-1"></i>
                            View Profile
                        </a>
                        <button onclick="event.stopPropagation(); analyzeUser('${dev.login}')" 
                                class="flex-1 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 rounded text-sm transition">
                            <i class="fas fa-chart-line mr-1"></i>
                            Analyze
                        </button>
                    </div>
                </div>
            </div>
        `;

        grid.appendChild(card);
    });
}

function analyzeUser(username) {
    localStorage.setItem('github_username', username);
    window.location.href = '/profile';
}
