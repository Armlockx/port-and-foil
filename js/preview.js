// Preview functionality for project form

let imagePosition = { x: 50, y: 50 };
let imageZoom = 100;

// Initialize preview
function initPreview() {
    // Wait a bit for form to be ready
    setTimeout(() => {
        setupPreviewListeners();
        setupImageDrag();
        updatePreview();
    }, 200);
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPreview);
} else {
    initPreview();
}

function setupPreviewListeners() {
    // Form inputs
    const titleInput = document.getElementById('projectTitle');
    const descriptionInput = document.getElementById('projectDescription');
    const urlInput = document.getElementById('projectUrl');
    const thumbnailInput = document.getElementById('projectThumbnail');
    
    // Image controls
    const positionXInput = document.getElementById('imagePositionX');
    const positionYInput = document.getElementById('imagePositionY');
    const zoomInput = document.getElementById('imageZoom');
    const resetBtn = document.getElementById('resetImageBtn');
    
    // Listen to form changes
    if (titleInput) {
        titleInput.addEventListener('input', updatePreview);
        titleInput.addEventListener('keyup', updatePreview);
    }
    
    if (descriptionInput) {
        descriptionInput.addEventListener('input', updatePreview);
        descriptionInput.addEventListener('keyup', updatePreview);
    }
    
    if (urlInput) {
        urlInput.addEventListener('input', updatePreview);
    }
    
    if (thumbnailInput) {
        thumbnailInput.addEventListener('input', () => {
            updatePreview();
            setTimeout(() => checkImageLoad(), 100);
        });
        thumbnailInput.addEventListener('change', () => {
            updatePreview();
            setTimeout(() => checkImageLoad(), 100);
        });
    }
    
    // Listen to technology checkboxes
    const techCheckboxes = document.querySelectorAll('input[name="technology"]');
    techCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', updatePreview);
    });
    
    // Image controls
    if (positionXInput) {
        positionXInput.addEventListener('input', (e) => {
            imagePosition.x = Math.round(parseFloat(e.target.value));
            document.getElementById('positionXValue').textContent = imagePosition.x + '%';
            updateImageStyle();
        });
    }
    
    if (positionYInput) {
        positionYInput.addEventListener('input', (e) => {
            imagePosition.y = Math.round(parseFloat(e.target.value));
            document.getElementById('positionYValue').textContent = imagePosition.y + '%';
            updateImageStyle();
        });
    }
    
    if (zoomInput) {
        zoomInput.addEventListener('input', (e) => {
            imageZoom = Math.round(parseFloat(e.target.value));
            document.getElementById('zoomValue').textContent = imageZoom + '%';
            updateImageStyle();
        });
    }
    
    if (resetBtn) {
        resetBtn.addEventListener('click', resetImageControls);
    }
}

// Export updatePreview globally
window.updatePreview = updatePreview;

function updatePreview() {
    const title = document.getElementById('projectTitle')?.value || 'Título do Projeto';
    const description = document.getElementById('projectDescription')?.value || 'Descrição do projeto aparecerá aqui...';
    const url = document.getElementById('projectUrl')?.value || '#';
    const thumbnail = document.getElementById('projectThumbnail')?.value || '';
    
    // Update title
    const previewTitle = document.getElementById('previewTitle');
    if (previewTitle) {
        previewTitle.textContent = title || 'Título do Projeto';
    }
    
    // Update description
    const previewDescription = document.getElementById('previewDescription');
    if (previewDescription) {
        previewDescription.textContent = description || 'Descrição do projeto aparecerá aqui...';
    }
    
    // Update URL
    const previewLink = document.getElementById('previewLink');
    if (previewLink) {
        previewLink.href = url || '#';
    }
    
    // Update thumbnail
    const previewImage = document.getElementById('previewImage');
    if (previewImage) {
        if (thumbnail && thumbnail.trim() !== '') {
            const placeholder = previewImage.querySelector('.image-placeholder');
            let img = previewImage.querySelector('img');
            
            if (!img) {
                img = document.createElement('img');
                img.alt = title;
                img.style.display = 'block';
                img.style.width = '100%';
                img.style.height = '100%';
                img.style.objectFit = 'cover';
                previewImage.appendChild(img);
            }
            
            if (placeholder) placeholder.style.display = 'none';
            
            // Update image source and handle load/error
            img.onload = () => {
                img.style.display = 'block';
                updateImageStyle();
                setupImageDrag(); // Re-enable drag after image loads
                const controlsGroup = document.getElementById('imageControlsGroup');
                if (controlsGroup) controlsGroup.style.display = 'block';
            };
            
            img.onerror = () => {
                img.style.display = 'none';
                if (placeholder) placeholder.style.display = 'block';
                const controlsGroup = document.getElementById('imageControlsGroup');
                if (controlsGroup) controlsGroup.style.display = 'none';
            };
            
            // Only update src if it's different to avoid unnecessary reloads
            if (img.src !== thumbnail) {
                img.src = thumbnail;
            } else {
                updateImageStyle();
            }
        } else {
            const img = previewImage.querySelector('img');
            const placeholder = previewImage.querySelector('.image-placeholder');
            if (img) {
                img.style.display = 'none';
                img.src = '';
            }
            if (placeholder) placeholder.style.display = 'block';
            const controlsGroup = document.getElementById('imageControlsGroup');
            if (controlsGroup) controlsGroup.style.display = 'none';
        }
    }
    
    // Update technologies
    updateTechnologiesPreview();
}

function updateTechnologiesPreview() {
    const selectedTechs = [];
    const checkboxes = document.querySelectorAll('input[name="technology"]:checked');
    checkboxes.forEach(checkbox => {
        selectedTechs.push(checkbox.value);
    });
    
    const previewTechnologies = document.getElementById('previewTechnologies');
    if (previewTechnologies) {
        previewTechnologies.innerHTML = '';
        selectedTechs.forEach(tech => {
            const badge = document.createElement('span');
            badge.className = 'tech-badge-preview';
            badge.textContent = tech;
            previewTechnologies.appendChild(badge);
        });
    }
}

function updateImageStyle() {
    const previewImage = document.getElementById('previewImage');
    if (!previewImage) return;
    
    const img = previewImage.querySelector('img');
    if (!img) return;
    
    img.style.objectPosition = `${imagePosition.x}% ${imagePosition.y}%`;
    img.style.transform = `scale(${imageZoom / 100})`;
    img.style.transformOrigin = `${imagePosition.x}% ${imagePosition.y}%`;
    
    // Update slider values
    const positionXInput = document.getElementById('imagePositionX');
    const positionYInput = document.getElementById('imagePositionY');
    const zoomInput = document.getElementById('imageZoom');
    
    if (positionXInput) {
        positionXInput.value = imagePosition.x;
        const xValue = document.getElementById('positionXValue');
        if (xValue) xValue.textContent = imagePosition.x + '%';
    }
    
    if (positionYInput) {
        positionYInput.value = imagePosition.y;
        const yValue = document.getElementById('positionYValue');
        if (yValue) yValue.textContent = imagePosition.y + '%';
    }
    
    if (zoomInput) {
        zoomInput.value = imageZoom;
        const zoomValue = document.getElementById('zoomValue');
        if (zoomValue) zoomValue.textContent = imageZoom + '%';
    }
}

// Enable drag to move image
function setupImageDrag() {
    const previewImage = document.getElementById('previewImage');
    if (!previewImage) return;
    
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let startPosX = 0;
    let startPosY = 0;
    
    previewImage.addEventListener('mousedown', (e) => {
        const img = previewImage.querySelector('img');
        if (!img || img.style.display === 'none') return;
        
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
        startPosX = imagePosition.x;
        startPosY = imagePosition.y;
        
        previewImage.style.cursor = 'grabbing';
        e.preventDefault();
    });
    
    document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        
        const rect = previewImage.getBoundingClientRect();
        const deltaX = ((e.clientX - startX) / rect.width) * 100;
        const deltaY = ((e.clientY - startY) / rect.height) * 100;
        
        imagePosition.x = Math.round(Math.max(0, Math.min(100, startPosX + deltaX)));
        imagePosition.y = Math.round(Math.max(0, Math.min(100, startPosY + deltaY)));
        
        updateImageStyle();
        e.preventDefault();
    });
    
    document.addEventListener('mouseup', () => {
        if (isDragging) {
            isDragging = false;
            previewImage.style.cursor = 'grab';
        }
    });
    
    // Set initial cursor
    const img = previewImage.querySelector('img');
    if (img) {
        previewImage.style.cursor = 'grab';
    }
}

function checkImageLoad() {
    const thumbnail = document.getElementById('projectThumbnail')?.value;
    if (!thumbnail) {
        const controlsGroup = document.getElementById('imageControlsGroup');
        if (controlsGroup) controlsGroup.style.display = 'none';
        return;
    }
    
    const img = new Image();
    img.onload = () => {
        const controlsGroup = document.getElementById('imageControlsGroup');
        if (controlsGroup) controlsGroup.style.display = 'block';
    };
    img.onerror = () => {
        const controlsGroup = document.getElementById('imageControlsGroup');
        if (controlsGroup) controlsGroup.style.display = 'none';
    };
    img.src = thumbnail;
}

function resetImageControls() {
    imagePosition = { x: 50, y: 50 };
    imageZoom = 100;
    
    const positionXInput = document.getElementById('imagePositionX');
    const positionYInput = document.getElementById('imagePositionY');
    const zoomInput = document.getElementById('imageZoom');
    
    if (positionXInput) {
        positionXInput.value = 50;
        document.getElementById('positionXValue').textContent = '50%';
    }
    
    if (positionYInput) {
        positionYInput.value = 50;
        document.getElementById('positionYValue').textContent = '50%';
    }
    
    if (zoomInput) {
        zoomInput.value = 100;
        document.getElementById('zoomValue').textContent = '100%';
    }
    
    updateImageStyle();
}

// Export functions for use in admin.js
window.getImageSettings = function() {
    return {
        positionX: Math.round(imagePosition.x),
        positionY: Math.round(imagePosition.y),
        zoom: Math.round(imageZoom)
    };
};

window.setImageSettings = function(settings) {
    if (settings.positionX !== undefined) {
        imagePosition.x = settings.positionX;
        const positionXInput = document.getElementById('imagePositionX');
        if (positionXInput) {
            positionXInput.value = settings.positionX;
            document.getElementById('positionXValue').textContent = settings.positionX + '%';
        }
    }
    
    if (settings.positionY !== undefined) {
        imagePosition.y = settings.positionY;
        const positionYInput = document.getElementById('imagePositionY');
        if (positionYInput) {
            positionYInput.value = settings.positionY;
            document.getElementById('positionYValue').textContent = settings.positionY + '%';
        }
    }
    
    if (settings.zoom !== undefined) {
        imageZoom = settings.zoom;
        const zoomInput = document.getElementById('imageZoom');
        if (zoomInput) {
            zoomInput.value = settings.zoom;
            document.getElementById('zoomValue').textContent = settings.zoom + '%';
        }
    }
    
    updateImageStyle();
};

