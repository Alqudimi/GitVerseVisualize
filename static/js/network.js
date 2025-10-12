// Get username from localStorage
const username = localStorage.getItem('currentUsername');

if (!username) {
    window.location.href = '/';
}

// Update username display
document.getElementById('username-display').textContent = `Analyzing collaboration network for ${username}`;

// Fetch and display network data
async function loadNetworkData() {
    try {
        const response = await fetch(`/api/network/${username}`);
        const result = await response.json();
        
        if (!result.success) {
            throw new Error(result.error || 'Failed to load network data');
        }
        
        const data = result.data;
        
        // Hide loading, show content
        document.getElementById('loading').classList.add('hidden');
        document.getElementById('network-overview').classList.remove('hidden');
        
        // Update stats
        document.getElementById('total-collaborators').textContent = data.total_collaborators;
        document.getElementById('total-contributions').textContent = data.total_contributions.toLocaleString();
        document.getElementById('collaboration-score').textContent = data.collaboration_score;
        document.getElementById('network-strength').textContent = data.network_strength;
        
        // Display top collaborators
        displayTopCollaborators(data.top_collaborators);
        
        // Create collaboration chart
        createCollaborationChart(data.top_collaborators);
        
        // Display most collaborative repos
        displayCollaborativeRepos(data.most_collaborative_repos);
        
    } catch (error) {
        console.error('Error loading network data:', error);
        document.getElementById('loading').classList.add('hidden');
        document.getElementById('error').classList.remove('hidden');
        document.getElementById('error-message').textContent = error.message;
    }
}

function displayTopCollaborators(collaborators) {
    const container = document.getElementById('collaborators-list');
    
    if (collaborators.length === 0) {
        container.innerHTML = `
            <div class="text-center py-8 text-gray-400">
                <i class="fas fa-users text-4xl mb-2"></i>
                <p>No collaborators found. This developer primarily works solo or on forked repositories.</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = collaborators.map((collab, index) => `
        <div class="flex items-center justify-between p-4 bg-gray-800 bg-opacity-50 rounded-lg hover:bg-opacity-70 transition">
            <div class="flex items-center space-x-4">
                <div class="text-2xl font-bold text-purple-400 w-8">
                    #${index + 1}
                </div>
                <img src="${collab.avatar_url}" alt="${collab.login}" class="w-12 h-12 rounded-full">
                <div>
                    <div class="font-semibold text-lg">${collab.login}</div>
                    <div class="text-sm text-gray-400">
                        <i class="fas fa-code-branch mr-1"></i>${collab.total_contributions} contributions
                        <span class="ml-3"><i class="fas fa-folder mr-1"></i>${collab.repos_count} shared repos</span>
                    </div>
                </div>
            </div>
            <div class="flex space-x-3">
                <a href="${collab.profile_url}" target="_blank" class="text-blue-400 hover:text-blue-300 transition">
                    <i class="fab fa-github text-xl"></i>
                </a>
                <button onclick="analyzeCollaborator('${collab.login}')" class="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg text-sm transition">
                    <i class="fas fa-chart-line mr-1"></i>Analyze
                </button>
            </div>
        </div>
    `).join('');
}

function createCollaborationChart(collaborators) {
    const ctx = document.getElementById('collaborationChart').getContext('2d');
    
    // Take top 10 for chart
    const top10 = collaborators.slice(0, 10);
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: top10.map(c => c.login),
            datasets: [
                {
                    label: 'Shared Repositories',
                    data: top10.map(c => c.repos_count),
                    backgroundColor: 'rgba(168, 85, 247, 0.6)',
                    borderColor: 'rgba(168, 85, 247, 1)',
                    borderWidth: 1
                },
                {
                    label: 'Total Contributions',
                    data: top10.map(c => c.total_contributions),
                    backgroundColor: 'rgba(59, 130, 246, 0.6)',
                    borderColor: 'rgba(59, 130, 246, 1)',
                    borderWidth: 1
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: '#ffffff'
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: '#ffffff'
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    }
                },
                x: {
                    ticks: {
                        color: '#ffffff'
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    }
                }
            }
        }
    });
}

function displayCollaborativeRepos(repos) {
    const container = document.getElementById('collaborative-repos-list');
    
    if (repos.length === 0) {
        container.innerHTML = `
            <div class="text-center py-8 text-gray-400">
                <i class="fas fa-folder-open text-4xl mb-2"></i>
                <p>No collaborative repositories found.</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = repos.map((repo, index) => `
        <div class="flex items-center justify-between p-4 bg-gray-800 bg-opacity-50 rounded-lg">
            <div class="flex items-center space-x-4">
                <div class="text-2xl font-bold text-purple-400 w-8">
                    #${index + 1}
                </div>
                <div>
                    <div class="font-semibold text-lg">
                        <i class="fas fa-folder mr-2"></i>${repo.name}
                    </div>
                    <div class="text-sm text-gray-400">
                        <i class="fas fa-users mr-1"></i>${repo.collaborators} collaborators
                    </div>
                </div>
            </div>
            <button onclick="viewRepository('${repo.name}')" class="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg text-sm transition">
                <i class="fas fa-external-link-alt mr-1"></i>View Details
            </button>
        </div>
    `).join('');
}

function analyzeCollaborator(collaboratorUsername) {
    localStorage.setItem('currentUsername', collaboratorUsername);
    window.location.href = '/profile';
}

function viewRepository(repoName) {
    const repoUrl = `https://github.com/${username}/${repoName}`;
    window.open(repoUrl, '_blank');
}

// Load data on page load
loadNetworkData();
