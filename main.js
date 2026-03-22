document.addEventListener('DOMContentLoaded', () => {
    // Dynamic Year
    document.getElementById('year').textContent = new Date().getFullYear();

    // Mobile Menu Toggle
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    const links = document.querySelectorAll('.nav-links li a');

    menuToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        menuToggle.querySelector('i').classList.toggle('fa-bars');
        menuToggle.querySelector('i').classList.toggle('fa-xmark');
    });

    // Close menu when clicking a link
    links.forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            menuToggle.querySelector('i').classList.add('fa-bars');
            menuToggle.querySelector('i').classList.remove('fa-xmark');
        });
    });

    // Header Scroll Effect
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.backgroundColor = 'rgba(18, 18, 18, 0.98)';
            navbar.style.boxShadow = '0 2px 10px rgba(0,0,0,0.3)';
        } else {
            navbar.style.backgroundColor = 'rgba(18, 18, 18, 0.95)';
            navbar.style.boxShadow = 'none';
        }
    });

    // Smooth Scroll for Anchor Links (Polishing native behavior if needed)
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const headerOffset = 80;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: "smooth"
                });
            }
        });
    });
});

// Product Gallery Function
function changeImage(thumbnail, targetId) {
    // Change main image source
    const mainImage = document.getElementById(targetId);
    mainImage.src = thumbnail.src;

    // Update active class
    const thumbnails = thumbnail.parentElement.querySelectorAll('img');
    thumbnails.forEach(thumb => thumb.classList.remove('active-thumb'));
    thumbnail.classList.add('active-thumb');
}

// Lightbox Functionality
let currentSlideIndex = 0;
let currentImageGroup = [];

// Zoom & Drag state
let isDragging = false;
let startX = 0, startY = 0;
let currentX = 0, currentY = 0;
const panZoomScale = 2.5;

function openLightbox(element) {
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');

    // Identify group
    const groupName = element.getAttribute('data-group');
    if (groupName) {
        // Collect all images in this group (from thumbnails + main if they trigger it)
        // We look for all elements with the same data-group
        const groupElements = document.querySelectorAll(`img[data-group="${groupName}"]`);
        // Remove duplicates based on src to handle main image + thumbnail redundancy
        const uniqueSources = [...new Set(Array.from(groupElements).map(el => el.src))];
        currentImageGroup = uniqueSources;

        // Find index of clicked image
        currentSlideIndex = currentImageGroup.indexOf(element.src);
    } else {
        // Fallback for single image without group
        currentImageGroup = [element.src];
        currentSlideIndex = 0;
    }

    updateLightboxImage();
    lightbox.style.display = "flex";
}

function updateLightboxImage() {
    const lightboxImg = document.getElementById('lightbox-img');
    lightboxImg.src = currentImageGroup[currentSlideIndex];
    // Reset zoom
    lightboxImg.classList.remove('zoomed');
    lightboxImg.style.transform = '';
    currentX = 0;
    currentY = 0;
}

function changeSlide(n) {
    currentSlideIndex += n;
    if (currentSlideIndex >= currentImageGroup.length) {
        currentSlideIndex = 0;
    }
    if (currentSlideIndex < 0) {
        currentSlideIndex = currentImageGroup.length - 1;
    }
    updateLightboxImage();
}

function toggleZoom() {
    const lightboxImg = document.getElementById('lightbox-img');
    const isZoomed = lightboxImg.classList.toggle('zoomed');
    if (!isZoomed) {
        lightboxImg.style.transform = '';
        currentX = 0;
        currentY = 0;
    } else {
        lightboxImg.style.transform = `scale(${panZoomScale}) translate(0px, 0px)`;
    }
}

// Close Lightbox
document.querySelector('.lightbox-close').addEventListener('click', () => {
    document.getElementById('lightbox').style.display = "none";
});

// Close Lightbox when clicking outside the image
document.getElementById('lightbox').addEventListener('click', (e) => {
    // Also allow closing if clicking on navigation arrows contextually, but usually arrows are inside lightbox container 
    // but not img. Let's make sure we don't close when clicking arrows or buttons.
    const isImage = e.target.id === 'lightbox-img';
    const isPrev = e.target.classList.contains('prev');
    const isNext = e.target.classList.contains('next');
    const isZoomBtn = e.target.closest('.btn-zoom');

    if (!isImage && !isPrev && !isNext && !isZoomBtn) {
        document.getElementById('lightbox').style.display = "none";
    }
});

// Close Lightbox on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.getElementById('lightbox').style.display === 'flex') {
        document.getElementById('lightbox').style.display = "none";
    }
    if (document.getElementById('lightbox').style.display === 'flex') {
        if (e.key === 'ArrowLeft') changeSlide(-1);
        if (e.key === 'ArrowRight') changeSlide(1);
    }
});

// Drag to pan functionality
const dragLightboxImg = document.getElementById('lightbox-img');

dragLightboxImg.addEventListener('mousedown', (e) => {
    if (dragLightboxImg.classList.contains('zoomed')) {
        isDragging = true;
        startX = e.clientX - (currentX * panZoomScale);
        startY = e.clientY - (currentY * panZoomScale);
        e.preventDefault(); // Prevent default image drag behavior
    }
});

window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.clientX - startX;
    const y = e.clientY - startY;
    currentX = x / panZoomScale;
    currentY = y / panZoomScale;
    dragLightboxImg.style.transform = `scale(${panZoomScale}) translate(${currentX}px, ${currentY}px)`;
});

window.addEventListener('mouseup', () => {
    if (isDragging) {
        isDragging = false;
    }
});
