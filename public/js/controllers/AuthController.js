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
        this.authView.bindLogin(this.handleLogin.bind(this));
    };

    AuthController.prototype.handleLogin = function(email, password) {
        var self = this;
        
        this.authView.setLoading(true);
        this.authView.hideError();
        
        this.model.login(email, password)
            .then(function(response) {
                self.authView.setLoading(false);
                //self.handleSuccessfulLogin();
                location.reload();
            })
            .catch(function(error) {
                self.authView.setLoading(false);
                self.authView.showError('Login failed. Please check your credentials.');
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