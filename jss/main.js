// Interacciones principales para PanJochon
document.addEventListener('DOMContentLoaded', () => {
    console.log('Sitio de PanJochon cargado correctamente.');

    // Marcar enlace activo según la página actual
    const currentPage = window.location.pathname.split('/').pop();
    const navLinks = document.querySelectorAll('.nav-links a');
    
    navLinks.forEach(link => {
        const linkHref = link.getAttribute('href');
        if (linkHref === currentPage) {
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        }
    });
});