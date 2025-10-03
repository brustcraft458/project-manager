var AuthView = (function() {
    'use strict';
    
    function AuthView() {
        this.modal = null;
        this.isLoginMode = true; // Track current mode
    }

    AuthView.prototype.renderLogin = function() {
        this.generateAuthHTML();
        this.showLoginForm();
        return this.modal;
    };

    AuthView.prototype.generateAuthHTML = function() {
        this.modal = document.createElement('div');
        this.modal.className = 'modal';
        this.modal.style.display = 'flex';
        this.modal.innerHTML = `
            <div class="modal-content">
                <h2 id="authTitle">Login to Project Plan</h2>
                
                <!-- Toggle switch -->
                <div class="auth-toggle">
                    <button type="button" id="showLogin" class="auth-toggle-btn auth-toggle-active">Login</button>
                    <button type="button" id="showRegister" class="auth-toggle-btn">Register</button>
                </div>
                
                <!-- Forms container -->
                <div id="authForms">
                    <!-- Login form will be inserted here -->
                </div>
                
                <div id="authMsg" style="margin-top: 10px; display: none;"></div>
            </div>
        `;

        document.body.appendChild(this.modal);
        return this.modal;
    };

    AuthView.prototype.showLoginForm = function() {
        this.isLoginMode = true;
        this.updateToggleButtons();
        
        const authForms = document.getElementById('authForms');
        const authTitle = document.getElementById('authTitle');
        
        authTitle.textContent = 'Login to Project Plan';
        authForms.innerHTML = `
            <form id="loginForm">
                <div class="form-group">
                    <label for="email">Email:</label>
                    <input type="email" id="email" class="modal-input" placeholder="Enter your email" required>
                </div>
                <div class="form-group">
                    <label for="password">Password:</label>
                    <input type="password" id="password" class="modal-input" placeholder="Enter your password" required>
                </div>
                <div class="modal-buttons">
                    <button type="submit" class="modal-btn modal-btn-primary">Login</button>
                </div>
            </form>
        `;
    };

    AuthView.prototype.showRegisterForm = function() {
        this.isLoginMode = false;
        this.updateToggleButtons();
        
        const authForms = document.getElementById('authForms');
        const authTitle = document.getElementById('authTitle');
        
        authTitle.textContent = 'Register for Project Plan';
        authForms.innerHTML = `
            <form id="registerForm">
                <div class="form-group">
                    <label for="regUsername">Username:</label>
                    <input type="text" id="regUsername" class="modal-input" placeholder="Enter your username" required>
                </div>
                <div class="form-group">
                    <label for="regEmail">Email:</label>
                    <input type="email" id="regEmail" class="modal-input" placeholder="Enter your email" required>
                </div>
                <div class="form-group">
                    <label for="regPassword">Password:</label>
                    <input type="password" id="regPassword" class="modal-input" placeholder="Enter your password" required>
                </div>
                <div class="modal-buttons">
                    <button type="submit" class="modal-btn modal-btn-primary">Register</button>
                </div>
            </form>
        `;
    };

    AuthView.prototype.updateToggleButtons = function() {
        const loginBtn = document.getElementById('showLogin');
        const registerBtn = document.getElementById('showRegister');
        
        if (this.isLoginMode) {
            loginBtn.classList.add('auth-toggle-active');
            registerBtn.classList.remove('auth-toggle-active');
        } else {
            loginBtn.classList.remove('auth-toggle-active');
            registerBtn.classList.add('auth-toggle-active');
        }
    };

    AuthView.prototype.removeLogin = function() {
        if (this.modal && this.modal.parentNode) {
            this.modal.parentNode.removeChild(this.modal);
            this.modal = null;
        }
    };

    AuthView.prototype.showError = function(message) {
        var msgDiv = document.getElementById('authMsg')
        msgDiv.textContent = message
        msgDiv.style.display = 'block'
        msgDiv.style.color = 'red' // error in red
    }

    AuthView.prototype.showSuccess = function(message) {
        var msgDiv = document.getElementById('authMsg')
        msgDiv.textContent = message
        msgDiv.style.display = 'block'
        msgDiv.style.color = 'green' // success in green
    }

    AuthView.prototype.hideMessage = function() {
        var msgDiv = document.getElementById('authMsg')
        msgDiv.style.display = 'none'
    }

    AuthView.prototype.setLoading = function(isLoading) {
        var submitBtn = document.querySelector('#authForms button[type="submit"]');
        if (submitBtn) {
            if (isLoading) {
                this.originalButtonText = submitBtn.textContent;
                submitBtn.textContent = this.isLoginMode ? 'Logging in...' : 'Registering...';
                submitBtn.disabled = true;
            } else {
                submitBtn.textContent = this.originalButtonText || (this.isLoginMode ? 'Login' : 'Register');
                submitBtn.disabled = false;
            }
        }
    };

    AuthView.prototype.getLoginFormData = function() {
        var email = document.getElementById('email').value;
        var password = document.getElementById('password').value;
        return { email: email, password: password };
    };

    AuthView.prototype.getRegisterFormData = function() {
        var username = document.getElementById('regUsername').value;
        var email = document.getElementById('regEmail').value;
        var password = document.getElementById('regPassword').value;
        return { username: username, email: email, password: password };
    };

    AuthView.prototype.bindLogin = function(loginHandler, registerHandler) {
        var self = this;
        
        // Bind toggle buttons
        document.getElementById('showLogin').addEventListener('click', function(e) {
            e.preventDefault();
            if (!self.isLoginMode) {
                self.showLoginForm();
                self.hideMessage();
            }
        });
        
        document.getElementById('showRegister').addEventListener('click', function(e) {
            e.preventDefault();
            if (self.isLoginMode) {
                self.showRegisterForm();
                self.hideMessage();
            }
        });
        
        // Bind form submissions
        this.modal.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (self.isLoginMode) {
                var formData = self.getLoginFormData();
                loginHandler(formData.email, formData.password);
            } else {
                var formData = self.getRegisterFormData();
                registerHandler(formData.username, formData.email, formData.password);
            }
        });
    };

    return AuthView;
})();