// Admin Panel JavaScript

let currentUser = null;
let editingProjectId = null;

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

// Check authentication status on load
document.addEventListener('DOMContentLoaded', async () => {
    try {
        const supabase = getSupabase();
        const { data: { session } } = await supabase.auth.getSession();
    
        if (session) {
            currentUser = session.user;
            showDashboard();
        } else {
            showLogin();
        }
    } catch (error) {
        console.error('Erro ao verificar sessão:', error);
        showLogin();
    }
});

// Login form handler
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        const errorDiv = document.getElementById('loginError');
        
        errorDiv.textContent = '';
        errorDiv.classList.remove('show');
        
        try {
            const supabase = getSupabase();
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password
            });
            
            if (error) {
                if (window.toaster) {
                    window.toaster.error(error.message);
                } else {
                    errorDiv.textContent = error.message;
                    errorDiv.classList.add('show');
                }
            } else {
                currentUser = data.user;
                if (window.toaster) {
                    window.toaster.success('Login realizado com sucesso!');
                }
                showDashboard();
            }
        } catch (error) {
            if (window.toaster) {
                window.toaster.error('Erro ao fazer login. Tente novamente.');
            } else {
                errorDiv.textContent = 'Erro ao fazer login. Tente novamente.';
                errorDiv.classList.add('show');
            }
        }
    });
}

// Logout handler
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
        try {
            const supabase = getSupabase();
            await supabase.auth.signOut();
            currentUser = null;
            showLogin();
        } catch (error) {
            console.error('Erro ao fazer logout:', error);
        }
    });
}

// Show login screen
function showLogin() {
    document.getElementById('loginScreen').style.display = 'flex';
    document.getElementById('adminDashboard').style.display = 'none';
}

// Show dashboard
function showDashboard() {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('adminDashboard').style.display = 'block';
    
    if (currentUser) {
        document.getElementById('userEmail').textContent = currentUser.email;
    }
    
    loadProjects();
    loadContacts('all');
    setupContactFilters();
}

// Add project form handler
const addProjectForm = document.getElementById('addProjectForm');
if (addProjectForm) {
    addProjectForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData(addProjectForm);
        
        // Coletar tecnologias selecionadas
        const technologies = [];
        const techCheckboxes = addProjectForm.querySelectorAll('input[name="technology"]:checked');
        techCheckboxes.forEach(checkbox => {
            technologies.push(checkbox.value);
        });
        
        // Obter configurações de imagem do preview
        const imageSettings = window.getImageSettings ? window.getImageSettings() : { positionX: 50, positionY: 50, zoom: 100 };
        
        const projectData = {
            title: formData.get('title'),
            url: formData.get('url'),
            description: formData.get('description') || '',
            thumbnail: formData.get('thumbnail') || null,
            order_index: parseInt(formData.get('order_index')) || 0,
            technologies: technologies,
            image_position_x: Math.round(imageSettings.positionX || 50),
            image_position_y: Math.round(imageSettings.positionY || 50),
            image_zoom: Math.round(imageSettings.zoom || 100)
        };
        
        const messageDiv = document.getElementById('formMessage');
        
        try {
            const supabase = getSupabase();
            if (editingProjectId) {
                // Update existing project
                const { error } = await supabase
                    .from('projects')
                    .update(projectData)
                    .eq('id', editingProjectId);
                
                if (error) throw error;
                
                if (window.toaster) {
                    window.toaster.success('Projeto atualizado com sucesso!');
                }
                editingProjectId = null;
                
                // Change button text back
                const submitBtn = addProjectForm.querySelector('button[type="submit"]');
                submitBtn.textContent = 'Adicionar Projeto';
            } else {
                // Create new project
                const { error } = await supabase
                    .from('projects')
                    .insert([projectData]);
                
                if (error) throw error;
                
                if (window.toaster) {
                    window.toaster.success('Projeto adicionado com sucesso!');
                }
            }
            
            addProjectForm.reset();
            
            // Limpar checkboxes de tecnologias
            const techCheckboxes = addProjectForm.querySelectorAll('input[name="technology"]');
            techCheckboxes.forEach(checkbox => {
                checkbox.checked = false;
            });
            
            // Reset image settings
            if (window.setImageSettings) {
                window.setImageSettings({ positionX: 50, positionY: 50, zoom: 100 });
            }
            
            loadProjects();
        } catch (error) {
            if (window.toaster) {
                window.toaster.error('Erro: ' + error.message);
            } else {
                console.error('Error:', error);
            }
        }
    });
}

// Load projects list
async function loadProjects() {
    const projectsList = document.getElementById('projectsList');
    projectsList.innerHTML = '<div class="loading">Carregando projetos...</div>';
    
    try {
        const supabase = getSupabase();
        const { data: projects, error } = await supabase
            .from('projects')
            .select('*')
            .order('order_index', { ascending: true });
        
        if (error) throw error;
        
        if (projects && projects.length > 0) {
            displayProjectsList(projects);
        } else {
            projectsList.innerHTML = '<div class="empty-state">Nenhum projeto cadastrado ainda.</div>';
        }
    } catch (error) {
        projectsList.innerHTML = `<div class="empty-state" style="color: #fca5a5;">Erro ao carregar projetos: ${error.message}</div>`;
    }
}

// Display projects list
function displayProjectsList(projects) {
    const projectsList = document.getElementById('projectsList');
    projectsList.innerHTML = '';
    
    projects.forEach(project => {
        const projectItem = document.createElement('div');
        projectItem.className = 'project-item';
        
        projectItem.innerHTML = `
            <div class="project-info">
                <h3>${project.title || 'Sem título'}</h3>
                <p><strong>URL:</strong> ${project.url || 'N/A'}</p>
                ${project.description ? `<p><strong>Descrição:</strong> ${project.description}</p>` : ''}
                ${project.technologies && Array.isArray(project.technologies) && project.technologies.length > 0 
                    ? `<p><strong>Tecnologias:</strong> ${project.technologies.join(', ')}</p>` 
                    : ''}
                <p><strong>Ordem:</strong> ${project.order_index || 0}</p>
            </div>
            <div class="project-actions">
                <button class="btn-icon edit-btn" data-id="${project.id}" title="Editar">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                </button>
                <button class="btn-icon danger delete-btn" data-id="${project.id}" title="Excluir">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            </div>
        `;
        
        projectsList.appendChild(projectItem);
    });
    
    // Add event listeners
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', () => editProject(btn.dataset.id, projects));
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', () => deleteProject(btn.dataset.id));
    });
}

// Edit project
function editProject(projectId, projects) {
    const project = projects.find(p => p.id === projectId);
    if (!project) return;
    
    editingProjectId = projectId;
    
    // Fill form with project data
    document.getElementById('projectTitle').value = project.title || '';
    document.getElementById('projectUrl').value = project.url || '';
    document.getElementById('projectDescription').value = project.description || '';
    document.getElementById('projectThumbnail').value = project.thumbnail || '';
    document.getElementById('projectOrder').value = project.order_index || 0;
    
    // Fill technologies
    const techCheckboxes = document.querySelectorAll('input[name="technology"]');
    techCheckboxes.forEach(checkbox => {
        checkbox.checked = false;
    });
    
    if (project.technologies && Array.isArray(project.technologies)) {
        project.technologies.forEach(tech => {
            const checkbox = document.querySelector(`input[name="technology"][value="${tech}"]`);
            if (checkbox) {
                checkbox.checked = true;
            }
        });
    }
    
    // Restore image settings
    if (window.setImageSettings && project.thumbnail) {
        window.setImageSettings({
            positionX: project.image_position_x || 50,
            positionY: project.image_position_y || 50,
            zoom: project.image_zoom || 100
        });
    }
    
    // Update preview
    if (window.updatePreview) {
        setTimeout(() => window.updatePreview(), 100);
    }
    
    // Change button text
    const submitBtn = document.querySelector('#addProjectForm button[type="submit"]');
    submitBtn.textContent = 'Atualizar Projeto';
    
    // Scroll to form
    document.getElementById('addProjectForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Delete project
async function deleteProject(projectId) {
    if (!confirm('Tem certeza que deseja excluir este projeto?')) {
        return;
    }
    
    try {
        const supabase = getSupabase();
        const { error } = await supabase
            .from('projects')
            .delete()
            .eq('id', projectId);
        
        if (error) throw error;
        
        if (window.toaster) {
            window.toaster.success('Projeto excluído com sucesso!');
        }
        loadProjects();
    } catch (error) {
        if (window.toaster) {
            window.toaster.error('Erro ao excluir projeto: ' + error.message);
        } else {
            alert('Erro ao excluir projeto: ' + error.message);
        }
    }
}

// Load contacts
async function loadContacts(statusFilter = 'all') {
    const contactsList = document.getElementById('contactsList');
    if (!contactsList) return;
    
    contactsList.innerHTML = '<div class="loading">Carregando mensagens...</div>';
    
    try {
        const supabase = getSupabase();
        let query = supabase
            .from('contacts')
            .select('*')
            .order('created_at', { ascending: false });
        
        if (statusFilter !== 'all') {
            query = query.eq('status', statusFilter);
        }
        
        const { data: contacts, error } = await query;
        
        if (error) throw error;
        
        if (contacts && contacts.length > 0) {
            displayContactsList(contacts);
        } else {
            contactsList.innerHTML = '<div class="empty-state">Nenhuma mensagem encontrada.</div>';
        }
    } catch (error) {
        contactsList.innerHTML = `<div class="empty-state" style="color: #fca5a5;">Erro ao carregar mensagens: ${error.message}</div>`;
        if (window.toaster) {
            window.toaster.error('Erro ao carregar mensagens: ' + error.message);
        }
    }
}

// Display contacts list
function displayContactsList(contacts) {
    const contactsList = document.getElementById('contactsList');
    if (!contactsList) return;
    
    contactsList.innerHTML = '';
    
    contacts.forEach(contact => {
        const contactItem = document.createElement('div');
        contactItem.className = 'contact-item';
        
        const date = new Date(contact.created_at);
        const formattedDate = date.toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        contactItem.innerHTML = `
            <div class="contact-item-header">
                <div class="contact-item-info">
                    <h3>${contact.name || 'Sem nome'}</h3>
                    <p><strong>Email:</strong> ${contact.email || 'N/A'}</p>
                    <p class="contact-date">${formattedDate}</p>
                </div>
                <span class="contact-status ${contact.status || 'new'}">${getStatusLabel(contact.status)}</span>
            </div>
            <div class="contact-item-message">
                ${contact.message || 'Sem mensagem'}
            </div>
            <div class="contact-item-footer">
                <div>
                    ${contact.user_agent ? `<small style="color: var(--text-muted);">${contact.user_agent.substring(0, 50)}...</small>` : ''}
                </div>
                <div class="contact-actions">
                    ${contact.status === 'new' ? `<button class="btn btn-secondary btn-sm mark-read-btn" data-id="${contact.id}">Marcar como lida</button>` : ''}
                    ${contact.status !== 'replied' ? `<button class="btn btn-secondary btn-sm mark-replied-btn" data-id="${contact.id}">Marcar como respondida</button>` : ''}
                    ${contact.status !== 'archived' ? `<button class="btn btn-secondary btn-sm archive-btn" data-id="${contact.id}">Arquivar</button>` : ''}
                    <button class="btn-icon danger delete-contact-btn" data-id="${contact.id}" title="Excluir">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                    </button>
                </div>
            </div>
        `;
        
        contactsList.appendChild(contactItem);
    });
    
    // Add event listeners
    document.querySelectorAll('.mark-read-btn').forEach(btn => {
        btn.addEventListener('click', () => updateContactStatus(btn.dataset.id, 'read'));
    });
    
    document.querySelectorAll('.mark-replied-btn').forEach(btn => {
        btn.addEventListener('click', () => updateContactStatus(btn.dataset.id, 'replied'));
    });
    
    document.querySelectorAll('.archive-btn').forEach(btn => {
        btn.addEventListener('click', () => updateContactStatus(btn.dataset.id, 'archived'));
    });
    
    document.querySelectorAll('.delete-contact-btn').forEach(btn => {
        btn.addEventListener('click', () => deleteContact(btn.dataset.id));
    });
}

function getStatusLabel(status) {
    const labels = {
        'new': 'Nova',
        'read': 'Lida',
        'replied': 'Respondida',
        'archived': 'Arquivada'
    };
    return labels[status] || 'Nova';
}

// Update contact status
async function updateContactStatus(contactId, newStatus) {
    try {
        const supabase = getSupabase();
        const { error } = await supabase
            .from('contacts')
            .update({ status: newStatus })
            .eq('id', contactId);
        
        if (error) throw error;
        
        if (window.toaster) {
            window.toaster.success('Status atualizado com sucesso!');
        }
        
        // Reload contacts with current filter
        const activeFilter = document.querySelector('.filter-btn.active');
        const currentStatus = activeFilter ? activeFilter.dataset.status : 'all';
        loadContacts(currentStatus);
    } catch (error) {
        if (window.toaster) {
            window.toaster.error('Erro ao atualizar status: ' + error.message);
        }
    }
}

// Delete contact
async function deleteContact(contactId) {
    if (!confirm('Tem certeza que deseja excluir esta mensagem?')) {
        return;
    }
    
    try {
        const supabase = getSupabase();
        const { error } = await supabase
            .from('contacts')
            .delete()
            .eq('id', contactId);
        
        if (error) throw error;
        
        if (window.toaster) {
            window.toaster.success('Mensagem excluída com sucesso!');
        }
        
        // Reload contacts with current filter
        const activeFilter = document.querySelector('.filter-btn.active');
        const currentStatus = activeFilter ? activeFilter.dataset.status : 'all';
        loadContacts(currentStatus);
    } catch (error) {
        if (window.toaster) {
            window.toaster.error('Erro ao excluir mensagem: ' + error.message);
        }
    }
}

// Setup filter buttons
function setupContactFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all buttons
            filterButtons.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            btn.classList.add('active');
            // Load contacts with selected filter
            loadContacts(btn.dataset.status);
        });
    });
}

// Listen for auth state changes
(function() {
    function setupAuthListener() {
        try {
            const supabase = getSupabase();
            supabase.auth.onAuthStateChange((event, session) => {
                if (event === 'SIGNED_OUT') {
                    currentUser = null;
                    showLogin();
                } else if (event === 'SIGNED_IN' && session) {
                    currentUser = session.user;
                    showDashboard();
                }
            });
        } catch (error) {
            console.error('Erro ao configurar listener de auth:', error);
            // Tentar novamente após um delay
            setTimeout(setupAuthListener, 1000);
        }
    }
    
    // Aguardar Supabase estar pronto
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setupAuthListener);
    } else {
        setTimeout(setupAuthListener, 100);
    }
})();

