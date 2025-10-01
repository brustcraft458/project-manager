var HeaderView = (function() {
    'use strict';
    
    function HeaderView() {
        this.userInfoElement = null;
    }

    HeaderView.prototype.renderUserInfo = function(user) {
        var header = document.querySelector('header');
        
        // Remove existing user info if any
        if (this.userInfoElement && this.userInfoElement.parentNode) {
            this.userInfoElement.parentNode.removeChild(this.userInfoElement);
        }
        
        this.userInfoElement = document.createElement('div');
        this.userInfoElement.className = 'user-info';
        this.userInfoElement.innerHTML = `
            <span>Welcome, ${user.username} (${user.role})</span>
            <button id="logoutBtn" class="logout-btn">Logout</button>
        `;
        
        header.appendChild(this.userInfoElement);
        return this.userInfoElement;
    };

    HeaderView.prototype.removeUserInfo = function() {
        if (this.userInfoElement && this.userInfoElement.parentNode) {
            this.userInfoElement.parentNode.removeChild(this.userInfoElement);
            this.userInfoElement = null;
        }
    };

    HeaderView.prototype.bindLogout = function(handler) {
        var logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', function() {
                handler();
            });
        }
    };

    return HeaderView;
})();