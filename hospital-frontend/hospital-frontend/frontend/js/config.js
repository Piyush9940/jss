// API Configuration
const CONFIG = {
    NODE_API: "http://127.0.0.1:5000/api",
    AI_API: "http://127.0.0.1:8000/api",
    RAZORPAY_KEY: "rzp_test_your_key_here"
};

// Storage Keys
const STORAGE_KEYS = {
    TOKEN: 'auth_token',
    USER: 'user_data',
    ROLE: 'user_role'
};

// Helper Functions
const API = {
    async request(endpoint, options = {}) {
        const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
        const headers = {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` }),
            ...options.headers
        };

        try {
            const response = await fetch(`${CONFIG.NODE_API}${endpoint}`, {
                ...options,
                headers
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },

    get: (endpoint) => API.request(endpoint, { method: 'GET' }),
    post: (endpoint, data) => API.request(endpoint, {
        method: 'POST',
        body: JSON.stringify(data)
    }),
    put: (endpoint, data) => API.request(endpoint, {
        method: 'PUT',
        body: JSON.stringify(data)
    }),
    delete: (endpoint) => API.request(endpoint, { method: 'DELETE' })
};

// Toast Notification System
const Toast = {
    show(message, type = 'info', duration = 3000) {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
            color: white;
            border-radius: 8px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.2);
            z-index: 10000;
            animation: slideInRight 0.3s ease-out;
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }
};

// Loading Overlay
const LoadingOverlay = {
    show() {
        const overlay = document.createElement('div');
        overlay.id = 'loading-overlay';
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0,0,0,0.5);
            backdrop-filter: blur(5px);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 9999;
        `;
        
        overlay.innerHTML = `
            <div style="text-align: center;">
                <div class="spinner"></div>
                <p style="color: white; margin-top: 1rem;">Loading...</p>
            </div>
        `;
        
        document.body.appendChild(overlay);
    },
    
    hide() {
        const overlay = document.getElementById('loading-overlay');
        if (overlay) overlay.remove();
    }
};

// Auth Helper
const Auth = {
    isAuthenticated() {
        return !!localStorage.getItem(STORAGE_KEYS.TOKEN);
    },
    
    getUser() {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.USER) || '{}');
    },
    
    getRole() {
        return localStorage.getItem(STORAGE_KEYS.ROLE);
    },
    
    logout() {
        localStorage.removeItem(STORAGE_KEYS.TOKEN);
        localStorage.removeItem(STORAGE_KEYS.USER);
        localStorage.removeItem(STORAGE_KEYS.ROLE);
        window.location.href = 'login.html';
    }
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    // Add animated background to all pages
    const bg = document.createElement('div');
    bg.className = 'animated-bg';
    for (let i = 0; i < 20; i++) {
        const span = document.createElement('span');
        span.style.left = `${Math.random() * 100}%`;
        span.style.animationDelay = `${Math.random() * 10}s`;
        span.style.width = `${Math.random() * 30 + 10}px`;
        span.style.height = span.style.width;
        bg.appendChild(span);
    }
    document.body.prepend(bg);
    
    // Add CSS for slideOutRight animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideOutRight {
            from {
                opacity: 1;
                transform: translateX(0);
            }
            to {
                opacity: 0;
                transform: translateX(100px);
            }
        }
    `;
    document.head.appendChild(style);
});