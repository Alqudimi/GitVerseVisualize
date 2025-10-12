const API_BASE = '/api';
let currentUsername = '';

async function analyzeProfile() {
    const usernameInput = document.getElementById('username');
    const username = usernameInput.value.trim();
    
    if (!username) {
        showError('Please enter a GitHub username');
        return;
    }

    currentUsername = username;
    localStorage.setItem('github_username', username);
    hideError();
    showLoading(true);

    try {
        const response = await fetch(`${API_BASE}/user/${username}`);
        const result = await response.json();

        if (result.success && result.data) {
            displayQuickPreview(result.data);
        } else {
            throw new Error('Failed to fetch user data');
        }
    } catch (error) {
        console.error('Error:', error);
        showError('User not found or API error. Please try again.');
        showLoading(false);
    }
}

function displayQuickPreview(userData) {
    document.getElementById('repos-count').textContent = userData.public_repos || 0;
    document.getElementById('followers-count').textContent = userData.followers || 0;
    document.getElementById('following-count').textContent = userData.following || 0;
    
    fetch(`${API_BASE}/user/${currentUsername}/repositories`)
        .then(res => res.json())
        .then(result => {
            if (result.success && result.data) {
                const totalStars = result.data.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0);
                document.getElementById('stars-count').textContent = totalStars;
            }
        });

    showLoading(false);
    document.getElementById('quick-preview').classList.remove('hidden');
}

function viewFullAnalysis() {
    if (currentUsername) {
        window.location.href = `/profile?username=${currentUsername}`;
    }
}

function viewAIInsights() {
    if (currentUsername) {
        window.location.href = `/ai-insights?username=${currentUsername}`;
    }
}

function showLoading(show) {
    document.getElementById('loading').classList.toggle('hidden', !show);
}

function showError(message) {
    const errorDiv = document.getElementById('error-message');
    errorDiv.textContent = message;
    errorDiv.classList.remove('hidden');
}

function hideError() {
    document.getElementById('error-message').classList.add('hidden');
}

document.getElementById('username')?.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        analyzeProfile();
    }
});
