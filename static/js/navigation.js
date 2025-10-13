// Shared navigation functionality for all pages
document.addEventListener('DOMContentLoaded', () => {
    const menuToggle = document.getElementById('menuToggle');
    const sideNav = document.getElementById('sideNav');
    
    if (menuToggle && sideNav) {
        menuToggle.addEventListener('click', () => {
            sideNav.classList.toggle('-translate-x-full');
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!sideNav.contains(e.target) && !menuToggle.contains(e.target) && !sideNav.classList.contains('-translate-x-full')) {
                sideNav.classList.add('-translate-x-full');
            }
        });
        
        // Highlight active page in navigation
        const currentPath = window.location.pathname;
        const navLinks = sideNav.querySelectorAll('a');
        
        navLinks.forEach(link => {
            if (link.getAttribute('href') === currentPath) {
                link.classList.add('bg-purple-600', 'bg-opacity-70');
            }
        });
    }
});
