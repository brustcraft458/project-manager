// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    var auth = new Auth();
    auth.init();

    // Check if user is logged in
    if (!auth.isLoggedIn()) {
        showLoginModal();
    } else {
        initializeBoard();
        showUserInfo(auth.getCurrentUser());
    }

    function initializeBoard() {
        var boardController = new BoardController();
        boardController.init();
    }

    function showLoginModal() {
        // Create and show login modal
        var loginModal = createLoginModal();
        document.body.appendChild(loginModal);
        
        // Setup login form handler
        setupLoginForm(auth, function() {
            // Login successful
            document.body.removeChild(loginModal);
            initializeBoard();
            showUserInfo(auth.getCurrentUser());
        });
    }

    function createLoginModal() {
        var modal = document.createElement('div');
        modal.className = 'modal';
        modal.style.display = 'flex';
        modal.innerHTML = `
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
        return modal;
    }

    function setupLoginForm(auth, onSuccess) {
        var loginForm = document.getElementById('loginForm');
        var errorDiv = document.getElementById('loginError');

        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            var email = document.getElementById('email').value;
            var password = document.getElementById('password').value;
            
            // Show loading state
            var submitBtn = loginForm.querySelector('button[type="submit"]');
            var originalText = submitBtn.textContent;
            submitBtn.textContent = 'Logging in...';
            submitBtn.disabled = true;
            errorDiv.style.display = 'none';

            auth.login(email, password)
                .then(function(response) {
                    onSuccess();
                })
                .catch(function(error) {
                    errorDiv.textContent = 'Login failed. Please check your credentials.';
                    errorDiv.style.display = 'block';
                    
                    // Reset button
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                });
        });
    }

    function showUserInfo(user) {
        // Add user info to header
        var header = document.querySelector('header');
        var userInfo = document.createElement('div');
        userInfo.className = 'user-info';
        userInfo.innerHTML = `
            <span>Welcome, ${user.username} (${user.role})</span>
            <button id="logoutBtn" class="logout-btn">Logout</button>
        `;
        header.appendChild(userInfo);

        // Setup logout button
        document.getElementById('logoutBtn').addEventListener('click', function() {
            auth.logout();
        });
    }
});