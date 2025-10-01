var Auth = (function() {
    'use strict';
    
    function Auth() {
        this.storage = new Storage();
        this.currentUser = null;
        this.token = null;
    }

    Auth.prototype.init = function() {
        this.loadFromStorage();
    };

    Auth.prototype.loadFromStorage = function() {
        var self = this;
        var userData = self.storage.getJSON('currentUser');
        var token = self.storage.get('authToken');
        
        if (userData && token) {
            self.currentUser = userData;
            self.token = token;
            self.setAuthHeader();
        }

        // Silent Update
        if (token) {
            fetch(`${API_BASE_URL}/me`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + self.token
                }
            })
            .then(function(response) {
                if (!response.ok) {
                    throw new Error('Api User Failed');
                }
                return response.json();
            })
            .then(function(data) {
                if (data.user) {
                    self.storage.setJSON('currentUser', data.user);
                }
            })
            .catch(function(error) {
                console.error(error);
            });
        }
    };

    Auth.prototype.setAuthHeader = function() {
        if (window.axios && this.token) {
            window.axios.defaults.headers.common['Authorization'] = 'Bearer ' + this.token;
        }
    };

    Auth.prototype.login = function(email, password) {
        var self = this;
        
        return new Promise(function(resolve, reject) {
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
                    self.token = data.authorization.token;
                    self.currentUser = data.user;
                    
                    // Save to storage
                    self.storage.set('authToken', self.token);
                    self.storage.setJSON('currentUser', self.currentUser);
                    self.setAuthHeader();
                    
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
        this.token = null;
        
        if (window.axios) {
            delete window.axios.defaults.headers.common['Authorization'];
        }
    };

    Auth.prototype.isLoggedIn = function() {
        return this.currentUser !== null && this.token !== null;
    };

    Auth.prototype.getCurrentUser = function() {
        return this.currentUser;
    };

    Auth.prototype.getToken = function() {
        return this.token;
    };

    return Auth;
})();