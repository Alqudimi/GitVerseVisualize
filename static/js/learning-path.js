// Get username from localStorage
const username = localStorage.getItem('currentUsername');

if (!username) {
    window.location.href = '/';
}

// Update username display
document.getElementById('username-display').textContent = `AI-generated learning roadmap for ${username}`;

// Fetch and display learning path
async function loadLearningPath() {
    try {
        const response = await fetch(`/api/ai/learning-path/${username}`);
        const result = await response.json();
        
        if (!result.success) {
            throw new Error(result.error || 'Failed to load learning path');
        }
        
        const data = result.data;
        
        // Hide loading, show content
        document.getElementById('loading').classList.add('hidden');
        document.getElementById('content').classList.remove('hidden');
        
        // Display overview
        document.getElementById('target-role').textContent = data.target_role;
        document.getElementById('overview').textContent = data.overview;
        document.getElementById('current-level').textContent = data.current_level;
        document.getElementById('timeline').textContent = data.timeline_months;
        document.getElementById('phases-count').textContent = data.phases.length;
        
        // Display phases
        displayPhases(data.phases);
        
        // Display key skills
        displayKeySkills(data.key_skills_to_develop);
        
        // Display resources
        displayResources(data.recommended_resources);
        
        // Display milestones
        displayMilestones(data.milestones);
        
    } catch (error) {
        console.error('Error loading learning path:', error);
        document.getElementById('loading').classList.add('hidden');
        document.getElementById('error').classList.remove('hidden');
        document.getElementById('error-message').textContent = error.message;
    }
}

function displayPhases(phases) {
    const container = document.getElementById('phases-container');
    
    if (!phases || phases.length === 0) {
        container.innerHTML = '<p class="text-gray-400">No learning phases available</p>';
        return;
    }
    
    container.innerHTML = phases.map((phase, index) => `
        <div class="relative border-l-4 border-purple-500 pl-6 pb-6">
            <div class="absolute w-8 h-8 bg-purple-500 rounded-full -left-4 flex items-center justify-center">
                <span class="text-sm font-bold">${phase.phase_number || index + 1}</span>
            </div>
            <div class="bg-gray-800 bg-opacity-50 rounded-lg p-6">
                <div class="flex items-start justify-between mb-4">
                    <h3 class="text-xl font-bold text-purple-300">${phase.title}</h3>
                    <span class="bg-purple-600 px-3 py-1 rounded-full text-sm">${phase.duration_weeks} weeks</span>
                </div>
                
                <div class="mb-4">
                    <h4 class="text-sm font-semibold text-gray-400 mb-2">Focus Areas:</h4>
                    <div class="flex flex-wrap gap-2">
                        ${(phase.focus_areas || []).map(area => `
                            <span class="bg-blue-600 bg-opacity-30 px-3 py-1 rounded-full text-sm">${area}</span>
                        `).join('')}
                    </div>
                </div>
                
                ${phase.projects && phase.projects.length > 0 ? `
                    <div class="mb-4">
                        <h4 class="text-sm font-semibold text-gray-400 mb-2">Practice Projects:</h4>
                        <ul class="list-disc list-inside space-y-1 text-sm text-gray-300">
                            ${phase.projects.map(project => `<li>${project}</li>`).join('')}
                        </ul>
                    </div>
                ` : ''}
                
                ${phase.resources && phase.resources.length > 0 ? `
                    <div>
                        <h4 class="text-sm font-semibold text-gray-400 mb-2">Resources:</h4>
                        <ul class="list-disc list-inside space-y-1 text-sm text-gray-300">
                            ${phase.resources.map(resource => `<li>${resource}</li>`).join('')}
                        </ul>
                    </div>
                ` : ''}
            </div>
        </div>
    `).join('');
}

function displayKeySkills(skills) {
    const container = document.getElementById('skills-container');
    
    if (!skills || skills.length === 0) {
        container.innerHTML = '<p class="text-gray-400">No skills data available</p>';
        return;
    }
    
    container.innerHTML = skills.map(skill => `
        <div class="bg-gray-800 bg-opacity-50 p-4 rounded-lg border border-purple-500 border-opacity-30 hover:border-opacity-60 transition">
            <div class="flex items-center">
                <i class="fas fa-check-circle text-purple-400 mr-3"></i>
                <span class="font-semibold">${skill}</span>
            </div>
        </div>
    `).join('');
}

function displayResources(resources) {
    const container = document.getElementById('resources-container');
    
    if (!resources || resources.length === 0) {
        container.innerHTML = '<p class="text-gray-400">No resources available</p>';
        return;
    }
    
    // Group by priority
    const highPriority = resources.filter(r => r.priority === 'high');
    const mediumPriority = resources.filter(r => r.priority === 'medium');
    const lowPriority = resources.filter(r => r.priority === 'low');
    
    const grouped = [
        { label: 'High Priority', items: highPriority, color: 'red' },
        { label: 'Medium Priority', items: mediumPriority, color: 'yellow' },
        { label: 'Low Priority', items: lowPriority, color: 'green' }
    ];
    
    container.innerHTML = grouped.map(group => {
        if (group.items.length === 0) return '';
        
        return `
            <div class="mb-4">
                <h3 class="text-lg font-semibold mb-3 text-${group.color}-400">${group.label}</h3>
                <div class="space-y-2">
                    ${group.items.map(resource => `
                        <div class="bg-gray-800 bg-opacity-50 p-4 rounded-lg">
                            <div class="flex items-start justify-between">
                                <div class="flex-1">
                                    <div class="flex items-center mb-2">
                                        <i class="fas fa-${getResourceIcon(resource.type)} text-blue-400 mr-2"></i>
                                        <span class="font-semibold">${resource.title}</span>
                                        <span class="ml-2 text-xs bg-gray-700 px-2 py-1 rounded">${resource.type}</span>
                                    </div>
                                    ${resource.description ? `<p class="text-sm text-gray-400">${resource.description}</p>` : ''}
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }).join('');
}

function getResourceIcon(type) {
    const icons = {
        'course': 'graduation-cap',
        'book': 'book',
        'documentation': 'file-alt',
        'tutorial': 'play-circle',
        'practice': 'code',
        'default': 'link'
    };
    return icons[type] || icons.default;
}

function displayMilestones(milestones) {
    const container = document.getElementById('milestones-container');
    
    if (!milestones || milestones.length === 0) {
        container.innerHTML = '<p class="text-gray-400">No milestones available</p>';
        return;
    }
    
    container.innerHTML = milestones.map((milestone, index) => `
        <div class="flex items-start p-4 bg-gray-800 bg-opacity-50 rounded-lg hover:bg-opacity-70 transition">
            <div class="flex-shrink-0 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center mr-4">
                <i class="fas fa-flag text-sm"></i>
            </div>
            <div class="flex-1">
                <p class="text-gray-200">${milestone}</p>
            </div>
        </div>
    `).join('');
}

// Load learning path on page load
loadLearningPath();
