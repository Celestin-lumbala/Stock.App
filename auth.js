// Authentication JavaScript for Stock-App - Updated

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('adminLoginForm');
    const loginAlert = document.getElementById('loginAlert');
    const alertMessage = document.getElementById('alertMessage');
    
    // Default admin credentials
    const ADMIN_CREDENTIALS = {
        username: 'innovatech',
        password: 'innovatech2026'
    };
    
    // Check if user is already logged in
    checkAuthStatus();
    
    // Handle login form submission
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Handle login
    function handleLogin(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const remember = document.getElementById('remember')?.checked;
        
        // Validation
        if (!username || !password) {
            showAlert('Veuillez remplir tous les champs', 'error');
            return;
        }
        
        // Check credentials
        if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
            // Create session
            createSession(username, remember);
            
            // Show success message
            showAlert('Connexion réussie! Redirection...', 'success');
            
            // Redirect to admin dashboard
            setTimeout(() => {
                window.location.href = 'admin.html';
            }, 1000);
        } else {
            showAlert('Nom d\'utilisateur ou mot de passe incorrect', 'error');
        }
    }
    
    // Create session
    function createSession(username, remember = false) {
        const sessionData = {
            username: username,
            loggedIn: true,
            timestamp: Date.now(),
            role: 'admin'
        };
        
        if (remember) {
            // Store in localStorage for persistent session
            localStorage.setItem('stockAppAuth', JSON.stringify(sessionData));
            localStorage.setItem('stockAppRemember', 'true');
        } else {
            // Store in sessionStorage for session-only
            sessionStorage.setItem('stockAppAuth', JSON.stringify(sessionData));
        }
        
        // Always store in localStorage for cross-page access
        localStorage.setItem('stockAppAuth', JSON.stringify(sessionData));
    }
    
    // Check auth status
    function checkAuthStatus() {
        const sessionData = getSessionData();
        
        if (sessionData && sessionData.loggedIn) {
            // User is logged in
            if (window.location.pathname.includes('login.html')) {
                // Redirect from login page to admin
                setTimeout(() => {
                    window.location.href = 'admin.html';
                }, 100);
            }
        } else {
            // User is not logged in
            if (window.location.pathname.includes('admin.html')) {
                // Redirect from admin page to login
                window.location.href = 'login.html';
            }
        }
    }
    
    // Get session data
    function getSessionData() {
        let sessionData = null;
        
        // Try localStorage first
        sessionData = localStorage.getItem('stockAppAuth');
        
        if (!sessionData) {
            // Try sessionStorage
            sessionData = sessionStorage.getItem('stockAppAuth');
        }
        
        if (sessionData) {
            try {
                const data = JSON.parse(sessionData);
                
                // Check if session is expired (24 hours)
                const SESSION_DURATION = 24 * 60 * 60 * 1000; // 24 hours
                if (Date.now() - data.timestamp > SESSION_DURATION) {
                    clearSession();
                    return null;
                }
                
                return data;
            } catch (e) {
                console.error('Error parsing session data:', e);
                clearSession();
                return null;
            }
        }
        
        return null;
    }
    
    // Clear session (logout)
    function clearSession() {
        localStorage.removeItem('stockAppAuth');
        localStorage.removeItem('stockAppRemember');
        sessionStorage.removeItem('stockAppAuth');
    }
    
    // Show alert message
    function showAlert(message, type = 'error') {
        if (!loginAlert || !alertMessage) return;
        
        alertMessage.textContent = message;
        loginAlert.style.display = 'flex';
        loginAlert.className = 'login-alert';
        
        if (type === 'success') {
            loginAlert.style.backgroundColor = '#d1fae5';
            loginAlert.style.borderColor = '#10b981';
            loginAlert.style.color = '#065f46';
            loginAlert.innerHTML = `<i class="fas fa-check-circle"></i> <span>${message}</span>`;
        } else {
            loginAlert.style.backgroundColor = '#fee2e2';
            loginAlert.style.borderColor = '#ef4444';
            loginAlert.style.color = '#991b1b';
            loginAlert.innerHTML = `<i class="fas fa-exclamation-triangle"></i> <span>${message}</span>`;
        }
        
        // Auto-hide after 5 seconds for success messages
        if (type === 'success') {
            setTimeout(() => {
                loginAlert.style.display = 'none';
            }, 5000);
        }
    }
    
    // Handle logout (for use in admin.js)
    window.handleLogout = function() {
        clearSession();
        window.location.href = 'login.html';
    };
    
    // Check auth on page load
    if (window.location.pathname.includes('admin.html')) {
        const session = getSessionData();
        if (!session || !session.loggedIn) {
            window.location.href = 'login.html';
        }
    }
});