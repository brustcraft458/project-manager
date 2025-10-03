var AuthController = (function() {
    'use strict';
    
    function AuthController() {
        this.model = new Auth();
        this.authView = new AuthView();
        this.headerView = new HeaderView();
        this.boardController = null;
    }

    AuthController.prototype.init = function() {
        this.model.init();
        
        if (this.model.isLoggedIn()) {
            this.handleSuccessfulLogin();
        } else {
            this.showLogin();
        }
    };

    AuthController.prototype.showLogin = function() {
        this.authView.renderLogin();
        this.authView.bindLogin(this.handleLogin.bind(this), this.handleRegister.bind(this));
    };

    AuthController.prototype.handleLogin = function(email, password) {
        var self = this;
        
        this.authView.setLoading(true);
        this.authView.hideMessage();
        
        this.model.login(email, password)
            .then(function(response) {
                self.authView.setLoading(false);
                location.reload();
            })
            .catch(function(response) {
                self.authView.setLoading(false);
                self.authView.showError(response.message);
            });
    };

    AuthController.prototype.handleRegister = function(username, email, password) {
        var self = this;
        
        this.authView.setLoading(true);
        this.authView.hideMessage();
        
        this.model.register(username, email, password)
            .then(function(response) {
                self.authView.setLoading(false);
                self.authView.showSuccess('Registration successful! You can now login.');
                // Switch back to login form after successful registration
                setTimeout(() => {
                    self.authView.showLoginForm();
                }, 2000);
            })
            .catch(function(response) {
                self.authView.setLoading(false);
                self.authView.showError(response.message);
            });
    };

    AuthController.prototype.handleSuccessfulLogin = function() {
        // Remove login modal
        this.authView.removeLogin();
        
        // Show user info in header
        var user = this.model.getCurrentUser();
        this.headerView.renderUserInfo(user);
        this.headerView.bindLogout(this.handleLogout.bind(this));
    };

    AuthController.prototype.handleLogout = function() {
        this.model.logout();
        this.headerView.removeUserInfo();
        
        if (this.boardController) {
            this.boardController.destroy();
            this.boardController = null;
        }
        
        // Show login again
        this.showLogin();
    };

    AuthController.prototype.isLoggedIn = function() {
        return this.model.isLoggedIn();
    };

    AuthController.prototype.getCurrentUser = function() {
        return this.model.getCurrentUser();
    };

    return AuthController;
})();