var Auth = (function() {
    'use strict';
    
    function Auth() {
        this.storage = new Storage();
        this.currentUser = null;
    }

    Auth.prototype.init = function() {
        this.loadUserFromStorage();
    };

    Auth.prototype.loadUserFromStorage = function() {
        var userData = this.storage.getJSON('currentUser');
        var token = this.storage.get('authToken');
        
        if (userData && token) {
            this.currentUser = userData;
            this.setAuthHeader(token);
        }
    };

    Auth.prototype.setAuthHeader = function(token) {
        // This will be used for future API requests
        if (window.axios) {
            window.axios.defaults.headers.common['Authorization'] = 'Bearer ' + token;
        }
    };

    Auth.prototype.login = function(email, password) {
        var self = this;
        
        return new Promise(function(resolve, reject) {
            // Using fetch API for the login request
            fetch(`${API_BASE_URL}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            })
            .then(function(response) {
                if (!response.ok) {
                    throw new Error('Login failed');
                }
                return response.json();
            })
            .then(function(data) {
                if (data.authorization && data.authorization.token) {
                    // Save token and user data to localStorage
                    self.storage.set('authToken', data.authorization.token);
                    self.storage.setJSON('currentUser', data.user);
                    self.currentUser = data.user;
                    self.setAuthHeader(data.authorization.token);
                    
                    resolve(data);
                } else {
                    reject(new Error('Invalid response from server'));
                }
            })
            .catch(function(error) {
                reject(error);
            });
        });
    };

    Auth.prototype.logout = function() {
        this.storage.remove('authToken');
        this.storage.remove('currentUser');
        this.currentUser = null;
        
        // Remove auth header
        if (window.axios) {
            delete window.axios.defaults.headers.common['Authorization'];
        }
        
        // Redirect to login page or reload
        window.location.reload();
    };

    Auth.prototype.isLoggedIn = function() {
        return this.currentUser !== null && this.storage.get('authToken') !== null;
    };

    Auth.prototype.getCurrentUser = function() {
        return this.currentUser;
    };

    Auth.prototype.getToken = function() {
        return this.storage.get('authToken');
    };

    return Auth;
})();