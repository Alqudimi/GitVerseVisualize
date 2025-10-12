// Get username from localStorage
const username = localStorage.getItem('currentUsername');

if (!username) {
    window.location.href = '/';
}

// Update username display
document.getElementById('username-display').textContent = `Activity patterns for ${username} over the past year`;

// Fetch and display heatmap data
async function loadHeatmapData() {
    try {
        const response = await fetch(`/api/activity/heatmap/${username}?days=365`);
        const result = await response.json();
        
        if (!result.success) {
            throw new Error(result.error || 'Failed to load heatmap data');
        }
        
        const data = result.data;
        
        // Hide loading, show content
        document.getElementById('loading').classList.add('hidden');
        document.getElementById('content').classList.remove('hidden');
        
        // Update statistics
        document.getElementById('active-days').textContent = data.statistics.total_active_days;
        document.getElementById('current-streak').textContent = data.statistics.current_streak + ' days';
        document.getElementById('longest-streak').textContent = data.statistics.longest_streak + ' days';
        document.getElementById('total-commits').textContent = data.statistics.total_commits.toLocaleString();
        document.getElementById('avg-events').textContent = data.statistics.avg_events_per_day.toFixed(1);
        
        // Create heatmap
        createHeatmap(data.heatmap_data, data.statistics.max_events_in_day);
        
        // Display most active day
        displayMostActiveDay(data.statistics);
        
    } catch (error) {
        console.error('Error loading heatmap data:', error);
        document.getElementById('loading').classList.add('hidden');
        document.getElementById('error').classList.remove('hidden');
        document.getElementById('error-message').textContent = error.message;
    }
}

function createHeatmap(heatmapData, maxEvents) {
    const container = document.getElementById('heatmap-grid');
    container.innerHTML = '';
    
    // Group data by week
    const weekData = {};
    heatmapData.forEach(day => {
        if (!weekData[day.week_of_year]) {
            weekData[day.week_of_year] = [];
        }
        weekData[day.week_of_year].push(day);
    });
    
    // Create month labels
    const monthLabels = document.createElement('div');
    monthLabels.className = 'flex mb-2 ml-8';
    let lastMonth = '';
    let monthPosition = 0;
    
    Object.keys(weekData).forEach((week, index) => {
        const weekDays = weekData[week];
        const month = weekDays[0].month;
        
        if (month !== lastMonth && index > 0) {
            const monthLabel = document.createElement('div');
            monthLabel.className = 'text-xs text-gray-400 mr-4';
            monthLabel.textContent = month.substring(0, 3);
            monthLabel.style.marginLeft = `${monthPosition * 14}px`;
            monthLabels.appendChild(monthLabel);
            monthPosition = 0;
        }
        lastMonth = month;
        monthPosition++;
    });
    
    // Create day labels
    const dayLabels = document.createElement('div');
    dayLabels.className = 'flex flex-col justify-around h-full mr-2 text-xs text-gray-400';
    ['Mon', 'Wed', 'Fri'].forEach(day => {
        const label = document.createElement('div');
        label.textContent = day;
        label.className = 'h-7';
        dayLabels.appendChild(label);
    });
    
    // Create grid container
    const gridContainer = document.createElement('div');
    gridContainer.className = 'flex';
    
    // Add day labels
    gridContainer.appendChild(dayLabels);
    
    // Create weeks
    const weeksContainer = document.createElement('div');
    weeksContainer.className = 'flex';
    
    Object.keys(weekData).sort((a, b) => a - b).forEach(week => {
        const weekColumn = document.createElement('div');
        weekColumn.className = 'flex flex-col';
        
        const weekDays = weekData[week].sort((a, b) => {
            const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
            return days.indexOf(a.day_of_week) - days.indexOf(b.day_of_week);
        });
        
        // Fill in all 7 days of the week
        for (let i = 0; i < 7; i++) {
            const day = weekDays.find(d => {
                const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
                return days.indexOf(d.day_of_week) === i;
            });
            
            const cell = document.createElement('div');
            cell.className = 'heatmap-cell';
            
            if (day) {
                const level = getActivityLevel(day.total_events, maxEvents);
                cell.classList.add(`level-${level}`);
                
                // Add tooltip
                cell.addEventListener('mouseenter', (e) => showTooltip(e, day));
                cell.addEventListener('mouseleave', hideTooltip);
            } else {
                cell.classList.add('level-0');
            }
            
            weekColumn.appendChild(cell);
        }
        
        weeksContainer.appendChild(weekColumn);
    });
    
    gridContainer.appendChild(weeksContainer);
    container.appendChild(gridContainer);
}

function getActivityLevel(events, maxEvents) {
    if (events === 0) return 0;
    if (maxEvents === 0) return 0;
    
    const percentage = (events / maxEvents) * 100;
    
    if (percentage < 25) return 1;
    if (percentage < 50) return 2;
    if (percentage < 75) return 3;
    return 4;
}

function showTooltip(event, day) {
    const tooltip = document.getElementById('tooltip');
    tooltip.classList.remove('hidden');
    
    const eventText = day.total_events === 1 ? 'event' : 'events';
    tooltip.innerHTML = `
        <div class="font-bold">${day.total_events} ${eventText} on ${day.date}</div>
        <div class="text-xs mt-1">
            ${day.commits} commits | ${day.prs} PRs | ${day.issues} issues
        </div>
    `;
    
    tooltip.style.left = `${event.pageX + 10}px`;
    tooltip.style.top = `${event.pageY - 40}px`;
}

function hideTooltip() {
    const tooltip = document.getElementById('tooltip');
    tooltip.classList.add('hidden');
}

function displayMostActiveDay(statistics) {
    const container = document.getElementById('most-active-day');
    
    if (statistics.most_active_day && statistics.max_events_in_day > 0) {
        const date = new Date(statistics.most_active_day);
        const formattedDate = date.toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
        
        container.innerHTML = `
            <div class="bg-gradient-to-r from-purple-600 to-pink-600 p-6 rounded-lg">
                <div class="text-3xl font-bold mb-2">${formattedDate}</div>
                <div class="text-xl">
                    <i class="fas fa-fire text-yellow-400 mr-2"></i>
                    ${statistics.max_events_in_day} events recorded
                </div>
            </div>
        `;
    }
}

// Load data on page load
loadHeatmapData();
