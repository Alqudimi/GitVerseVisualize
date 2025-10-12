document.addEventListener('DOMContentLoaded', function() {
    const compareBtn = document.getElementById('compare-btn');
    const username1Input = document.getElementById('username1');
    const username2Input = document.getElementById('username2');
    const loadingDiv = document.getElementById('loading');
    const errorDiv = document.getElementById('error');
    const errorMessage = document.getElementById('error-message');
    const contentDiv = document.getElementById('content');

    compareBtn.addEventListener('click', () => {
        const username1 = username1Input.value.trim();
        const username2 = username2Input.value.trim();

        if (!username1 || !username2) {
            showError('Please enter both usernames');
            return;
        }

        if (username1 === username2) {
            showError('Please enter two different usernames');
            return;
        }

        compareDevs(username1, username2);
    });

    username1Input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') compareBtn.click();
    });

    username2Input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') compareBtn.click();
    });

    async function compareDevs(username1, username2) {
        loadingDiv.classList.remove('hidden');
        errorDiv.classList.add('hidden');
        contentDiv.classList.add('hidden');

        try {
            const response = await fetch(`/api/ai/compare/${username1}/${username2}`);
            const result = await response.json();

            if (!result.success) {
                throw new Error(result.message || 'Failed to compare developers');
            }

            displayComparison(result.data, username1, username2);
            contentDiv.classList.remove('hidden');
        } catch (error) {
            showError(error.message || 'Failed to load comparison data');
        } finally {
            loadingDiv.classList.add('hidden');
        }
    }

    function displayComparison(data, username1, username2) {
        const { developer1, developer2, comparison } = data;

        document.getElementById('comparison-summary').textContent = comparison.summary;

        displayWinnerCategories(comparison.winner_categories, username1, username2);
        displayDeveloperCard(developer1, comparison.developer1_strengths, 'developer1-card', username1);
        displayDeveloperCard(developer2, comparison.developer2_strengths, 'developer2-card', username2);

        document.getElementById('skill-comparison').textContent = comparison.skill_comparison;
        document.getElementById('activity-comparison').textContent = comparison.activity_comparison;

        document.getElementById('dev1-name').textContent = username1;
        document.getElementById('dev2-name').textContent = username2;
        document.getElementById('recommendation-dev1').textContent = comparison.recommendations.developer1;
        document.getElementById('recommendation-dev2').textContent = comparison.recommendations.developer2;
    }

    function displayWinnerCategories(categories, username1, username2) {
        const container = document.getElementById('winner-categories');
        container.innerHTML = '';

        for (const [category, winner] of Object.entries(categories)) {
            const isTie = winner.toLowerCase() === 'tie';
            const isDev1 = winner === username1;
            const color = isTie ? 'gray' : isDev1 ? 'purple' : 'pink';

            container.innerHTML += `
                <div class="bg-${color}-900 bg-opacity-50 border border-${color}-700 rounded-lg p-3 text-center">
                    <div class="text-sm text-${color}-300 mb-1">${category}</div>
                    <div class="font-bold text-${color}-400">${winner}</div>
                </div>
            `;
        }
    }

    function displayDeveloperCard(devData, strengths, containerId, username) {
        const container = document.getElementById(containerId);
        const { profile, statistics, top_repos, languages } = devData;

        const languagesList = Object.entries(languages)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([lang, count]) => `<span class="px-2 py-1 bg-purple-700 rounded text-sm">${lang} (${count})</span>`)
            .join('');

        const strengthsList = strengths
            .map(s => `<li class="flex items-start"><i class="fas fa-check-circle text-green-400 mr-2 mt-1"></i><span>${s}</span></li>`)
            .join('');

        const topReposList = top_repos
            .map(r => `
                <div class="bg-gray-700 rounded p-2">
                    <div class="font-semibold text-purple-300">${r.name}</div>
                    <div class="text-sm text-gray-400 mt-1">
                        ⭐ ${r.stargazers_count} | 🍴 ${r.forks_count}
                    </div>
                </div>
            `)
            .join('');

        container.innerHTML = `
            <div class="bg-gray-800 bg-opacity-50 backdrop-blur-md rounded-xl p-6 border border-gray-700">
                <div class="flex items-center mb-4">
                    <img src="${profile.avatar_url}" class="w-16 h-16 rounded-full mr-4">
                    <div>
                        <h3 class="text-2xl font-bold">${profile.name || username}</h3>
                        <p class="text-purple-400">@${profile.login}</p>
                    </div>
                </div>
                ${profile.bio ? `<p class="text-gray-300 mb-4">${profile.bio}</p>` : ''}
                
                <div class="grid grid-cols-2 gap-3 mb-4">
                    <div class="bg-gray-700 rounded p-3 text-center">
                        <div class="text-2xl font-bold text-purple-400">${statistics.total_repos}</div>
                        <div class="text-sm text-gray-400">Repositories</div>
                    </div>
                    <div class="bg-gray-700 rounded p-3 text-center">
                        <div class="text-2xl font-bold text-purple-400">${statistics.followers}</div>
                        <div class="text-sm text-gray-400">Followers</div>
                    </div>
                    <div class="bg-gray-700 rounded p-3 text-center">
                        <div class="text-2xl font-bold text-purple-400">${statistics.total_stars}</div>
                        <div class="text-sm text-gray-400">Total Stars</div>
                    </div>
                    <div class="bg-gray-700 rounded p-3 text-center">
                        <div class="text-2xl font-bold text-purple-400">${Math.floor(statistics.account_age_days / 365)}</div>
                        <div class="text-sm text-gray-400">Years on GitHub</div>
                    </div>
                </div>

                <div class="mb-4">
                    <h4 class="text-lg font-semibold text-purple-300 mb-2">Top Languages</h4>
                    <div class="flex flex-wrap gap-2">${languagesList}</div>
                </div>

                <div class="mb-4">
                    <h4 class="text-lg font-semibold text-purple-300 mb-2">Unique Strengths</h4>
                    <ul class="space-y-2 text-gray-300">${strengthsList}</ul>
                </div>

                <div>
                    <h4 class="text-lg font-semibold text-purple-300 mb-2">Top Repositories</h4>
                    <div class="space-y-2">${topReposList}</div>
                </div>
            </div>
        `;
    }

    function showError(message) {
        errorMessage.textContent = message;
        errorDiv.classList.remove('hidden');
        contentDiv.classList.add('hidden');
        loadingDiv.classList.add('hidden');
    }
});
