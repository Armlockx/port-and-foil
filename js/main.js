// Main JavaScript for Portfolio

// Navigation
const navbar = document.getElementById('navbar');
const menuToggle = document.getElementById('menuToggle');
const navMenu = document.getElementById('navMenu');

// Scroll effect on navbar
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Mobile menu toggle
if (menuToggle) {
    menuToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        menuToggle.classList.toggle('active');
    });
}

// Close menu when clicking on a link
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        menuToggle.classList.remove('active');
    });
});

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// AOS (Animate On Scroll) - Simple implementation
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('aos-animate');
        }
    });
}, observerOptions);

document.querySelectorAll('[data-aos]').forEach(el => {
    observer.observe(el);
});

// Skill bars animation
const skillBars = document.querySelectorAll('.skill-progress');
const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const progress = entry.target;
            const width = progress.getAttribute('data-progress');
            progress.style.width = width + '%';
            skillObserver.unobserve(progress);
        }
    });
}, { threshold: 0.5 });

skillBars.forEach(bar => {
    skillObserver.observe(bar);
});

// Helper function to get Supabase client
function getSupabase() {
    // Verificar diretamente se o cliente existe (evita recursão)
    if (window.supabaseClient) {
        return window.supabaseClient;
    }
    
    // Se não existe, tentar usar a função global window.getSupabase
    // que está definida em config.js (ela não chama esta função local)
    if (typeof window.getSupabase === 'function') {
        try {
            const client = window.getSupabase();
            if (client) {
                return client;
            }
        } catch (e) {
            console.warn('Erro ao chamar window.getSupabase:', e);
        }
    }
    
    throw new Error('Supabase não inicializado. Verifique se a biblioteca foi carregada e se config.js está incluído antes deste arquivo.');
}

// Load projects from Supabase
async function loadProjects() {
    const projectsGrid = document.getElementById('projectsGrid');
    
    try {
        const supabase = getSupabase();
        // Fetch projects from Supabase
        const { data: projects, error } = await supabase
            .from('projects')
            .select('*')
            .order('order_index', { ascending: true });

        if (error) {
            console.error('Error loading projects:', error);
            showError(projectsGrid);
            return;
        }

        if (projects && projects.length > 0) {
            displayProjects(projects, projectsGrid);
        } else {
            showEmptyState(projectsGrid);
        }
    } catch (error) {
        console.error('Error:', error);
        showError(projectsGrid);
    }
}

function displayProjects(projects, container) {
    // Clear loading skeletons
    container.innerHTML = '';

    projects.forEach((project, index) => {
        const projectCard = createProjectCard(project);
        container.appendChild(projectCard);
        
        // Add animation delay
        setTimeout(() => {
            projectCard.style.opacity = '0';
            projectCard.style.transform = 'translateY(20px)';
            projectCard.style.transition = 'all 0.5s ease';
            
            setTimeout(() => {
                projectCard.style.opacity = '1';
                projectCard.style.transform = 'translateY(0)';
            }, 50);
        }, index * 100);
    });
}

function createProjectCard(project) {
    const card = document.createElement('div');
    card.className = 'project-card';
    card.onclick = () => {
        if (project.url) {
            window.open(project.url, '_blank');
        }
    };

    // Criar badges de tecnologias
    let technologiesHTML = '';
    if (project.technologies && Array.isArray(project.technologies) && project.technologies.length > 0) {
        technologiesHTML = '<div class="project-technologies">';
        project.technologies.forEach(tech => {
            technologiesHTML += `<span class="tech-badge">${tech}</span>`;
        });
        technologiesHTML += '</div>';
    }
    
    // Configurações de imagem
    let imageStyle = '';
    if (project.thumbnail && (project.image_position_x || project.image_position_y || project.image_zoom)) {
        const posX = project.image_position_x || 50;
        const posY = project.image_position_y || 50;
        const zoom = project.image_zoom || 100;
        imageStyle = `style="object-position: ${posX}% ${posY}%; transform: scale(${zoom / 100}); transform-origin: ${posX}% ${posY}%;"`;
    }
    
    card.innerHTML = `
        ${project.thumbnail ? `<img src="${project.thumbnail}" alt="${project.title}" class="project-image" ${imageStyle} onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\\'http://www.w3.org/2000/svg\\' viewBox=\\'0 0 400 300\\'%3E%3Crect fill=\\'%231e293b\\' width=\\'400\\' height=\\'300\\'/%3E%3Ctext x=\\'50%25\\' y=\\'50%25\\' text-anchor=\\'middle\\' dy=\\'.3em\\' fill=\\'%2394a3b8\\' font-family=\\'sans-serif\\' font-size=\\'20\\'%3ENo Image%3C/text%3E%3C/svg%3E'">` : ''}
        <div class="project-content">
            <h3 class="project-title">${project.title || 'Projeto sem título'}</h3>
            <p class="project-description">${project.description || 'Sem descrição disponível.'}</p>
            ${technologiesHTML}
            ${project.url ? `<a href="${project.url}" target="_blank" class="project-link" onclick="event.stopPropagation()">
                Ver Projeto <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                    <polyline points="15 3 21 3 21 9"></polyline>
                    <line x1="10" y1="14" x2="21" y2="3"></line>
                </svg>
            </a>` : ''}
        </div>
    `;

    return card;
}

function showError(container) {
    container.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: var(--text-secondary);">
            <p>Erro ao carregar projetos. Verifique sua conexão com o Supabase.</p>
        </div>
    `;
}

function showEmptyState(container) {
    container.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: var(--text-secondary);">
            <p>Nenhum projeto cadastrado ainda. Use o painel admin para adicionar projetos.</p>
        </div>
    `;
}

// Contact form handler
const contactForm = document.getElementById('contactForm');
if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData(contactForm);
        const submitButton = contactForm.querySelector('button[type="submit"]');
        const originalButtonText = submitButton.textContent;
        
        // Disable button and show loading
        submitButton.disabled = true;
        submitButton.textContent = 'Enviando...';
        
        try {
            const supabase = getSupabase();
            
            // Coletar dados do formulário
            const contactData = {
                name: formData.get('name').trim(),
                email: formData.get('email').trim(),
                message: formData.get('message').trim(),
                status: 'new',
                user_agent: navigator.userAgent || null,
                ip_address: null // IP será obtido no backend se necessário
            };
            
            // Validação básica
            if (!contactData.name || !contactData.email || !contactData.message) {
                throw new Error('Por favor, preencha todos os campos.');
            }
            
            // Validação de email
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(contactData.email)) {
                throw new Error('Por favor, insira um email válido.');
            }
            
            // Enviar para Supabase
            const { data, error } = await supabase
                .from('contacts')
                .insert([contactData])
                .select();
            
            if (error) {
                throw error;
            }
            
            // Sucesso
            if (window.toaster) {
                window.toaster.success('Mensagem enviada com sucesso! Entrarei em contato em breve.');
            } else {
                alert('Mensagem enviada com sucesso!');
            }
            
            contactForm.reset();
            
        } catch (error) {
            console.error('Erro ao enviar mensagem:', error);
            
            let errorMessage = 'Erro ao enviar mensagem. Tente novamente.';
            if (error.message) {
                errorMessage = error.message;
            }
            
            if (window.toaster) {
                window.toaster.error(errorMessage);
            } else {
                alert(errorMessage);
            }
        } finally {
            // Re-enable button
            submitButton.disabled = false;
            submitButton.textContent = originalButtonText;
        }
    });
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    // Aguardar um pouco para garantir que Supabase está inicializado
    setTimeout(() => {
        try {
            loadProjects();
        } catch (error) {
            console.error('Erro ao carregar projetos:', error);
            const projectsGrid = document.getElementById('projectsGrid');
            if (projectsGrid) {
                showError(projectsGrid);
            }
        }
    }, 100);
});

