var AuthView = (function() {
    'use strict';
    
    function AuthView() {
        this.modal = null;
    }

    AuthView.prototype.renderLogin = function() {
        this.generateLoginHTML();
        return this.modal;
    };

    AuthView.prototype.generateLoginHTML = function() {
        this.modal = document.createElement('div');
        this.modal.className = 'modal';
        this.modal.style.display = 'flex';
        this.modal.innerHTML = `
            <div class="modal-content">
                <h2>Login to Himatif Project Plan</h2>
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
                <div id="loginError" style="color: red; margin-top: 10px; display: none;"></div>
            </div>
        `;

        document.body.appendChild(this.modal);
        return this.modal;
    };

    AuthView.prototype.removeLogin = function() {
        if (this.modal && this.modal.parentNode) {
            this.modal.parentNode.removeChild(this.modal);
            this.modal = null;
        }
    };

    AuthView.prototype.showError = function(message) {
        var errorDiv = document.getElementById('loginError');
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
    };

    AuthView.prototype.hideError = function() {
        var errorDiv = document.getElementById('loginError');
        errorDiv.style.display = 'none';
    };

    AuthView.prototype.setLoading = function(isLoading) {
        var submitBtn = document.querySelector('#loginForm button[type="submit"]');
        if (submitBtn) {
            if (isLoading) {
                this.originalButtonText = submitBtn.textContent;
                submitBtn.textContent = 'Logging in...';
                submitBtn.disabled = true;
            } else {
                submitBtn.textContent = this.originalButtonText || 'Login';
                submitBtn.disabled = false;
            }
        }
    };

    AuthView.prototype.getFormData = function() {
        var email = document.getElementById('email').value;
        var password = document.getElementById('password').value;
        return { email: email, password: password };
    };

    AuthView.prototype.bindLogin = function(handler) {
        var loginForm = document.getElementById('loginForm');
        var self = this;
        
        if (loginForm) {
            loginForm.addEventListener('submit', function(e) {
                e.preventDefault();
                var formData = self.getFormData();
                handler(formData.email, formData.password);
            });
        }
    };

    return AuthView;
})();