var BoardListController = (function() {
    'use strict';
    
    function BoardListController(model, view) {
        this.model = model || new BoardList();
        this.view = view || new BoardListView();
        this.dataTable = null;
        this.isLoading = false;
        this.currentBoardAccess = null;
    }

    BoardListController.prototype.init = function() {
        console.log('Initializing BoardListController...');
        
        this.setupEventListeners();
        this.loadBoards();
    };

    BoardListController.prototype.setupEventListeners = function() {
        var self = this;

        // Existing event listeners for board creation...
        var createBoardBtn = document.getElementById('createBoardBtn');
        if (createBoardBtn) {
            createBoardBtn.addEventListener('click', function() {
                self.handleCreateBoardButtonClick();
            });
        }

        var saveBoardBtn = document.getElementById('saveBoardBtn');
        if (saveBoardBtn) {
            saveBoardBtn.addEventListener('click', function() {
                self.handleSaveBoardButtonClick();
            });
        }

        var cancelBoardBtn = document.getElementById('cancelBoardBtn');
        if (cancelBoardBtn) {
            cancelBoardBtn.addEventListener('click', function() {
                self.handleCancelBoardButtonClick();
            });
        }

        var createBoardModal = document.getElementById('createBoardModal');
        if (createBoardModal) {
            createBoardModal.addEventListener('click', function(e) {
                if (e.target === this) {
                    self.handleCancelBoardButtonClick();
                }
            });
        }

        var boardNameInput = document.getElementById('boardNameInput');
        if (boardNameInput) {
            boardNameInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    self.handleSaveBoardButtonClick();
                }
            });
        }

        // Board Access Modal Events
        var closeBoardAccessBtn = document.getElementById('closeBoardAccessBtn');
        if (closeBoardAccessBtn) {
            closeBoardAccessBtn.addEventListener('click', function() {
                self.handleCloseBoardAccessButtonClick();
            });
        }

        var boardAccessModal = document.getElementById('boardAccessModal');
        if (boardAccessModal) {
            boardAccessModal.addEventListener('click', function(e) {
                if (e.target === this) {
                    self.handleCloseBoardAccessButtonClick();
                }
            });
        }

        // Add Users Button in Access Modal
        var addUserAccessBtn = document.getElementById('addUserAccessBtn');
        if (addUserAccessBtn) {
            addUserAccessBtn.addEventListener('click', function() {
                self.handleAddUsersButtonClick();
            });
        }

        // Nested Add Users Modal Events
        var closeAddUsersBtn = document.getElementById('closeAddUsersBtn');
        if (closeAddUsersBtn) {
            closeAddUsersBtn.addEventListener('click', function() {
                self.handleCloseAddUsersButtonClick();
            });
        }

        var saveAndCloseUsersBtn = document.getElementById('saveAndCloseUsersBtn');
        if (saveAndCloseUsersBtn) {
            saveAndCloseUsersBtn.addEventListener('click', function() {
                self.handleSaveAndCloseUsersButtonClick();
            });
        }

        var addUsersModal = document.getElementById('addUsersModal');
        if (addUsersModal) {
            addUsersModal.addEventListener('click', function(e) {
                if (e.target === this) {
                    self.handleCloseAddUsersButtonClick();
                }
            });
        }

        // User Search Events
        var searchUsersBtn = document.getElementById('searchUsersBtn');
        if (searchUsersBtn) {
            searchUsersBtn.addEventListener('click', function() {
                self.handleSearchUsersButtonClick();
            });
        }

        var clearSearchBtn = document.getElementById('clearSearchBtn');
        if (clearSearchBtn) {
            clearSearchBtn.addEventListener('click', function() {
                self.handleClearSearchButtonClick();
            });
        }

        var userSearchInput = document.getElementById('userSearchInput');
        if (userSearchInput) {
            userSearchInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    self.handleSearchUsersButtonClick();
                }
            });
        }

        // Bulk Add Events
        var addSelectedUsersBtn = document.getElementById('addSelectedUsersBtn');
        if (addSelectedUsersBtn) {
            addSelectedUsersBtn.addEventListener('click', function() {
                self.handleAddSelectedUsersButtonClick();
            });
        }

        // Event delegation for dynamic elements
        document.addEventListener('click', function(e) {
            var target = e.target;
            
            // Board action buttons
            if (target.classList.contains('btn-open') || target.closest('.btn-open')) {
                var button = target.classList.contains('btn-open') ? target : target.closest('.btn-open');
                var boardId = button.getAttribute('data-board-id');
                self.handleOpenBoardButtonClick(boardId);
            }
            
            if (target.classList.contains('btn-access') || target.closest('.btn-access')) {
                var button = target.classList.contains('btn-access') ? target : target.closest('.btn-access');
                var boardId = button.getAttribute('data-board-id');
                self.handleAccessBoardButtonClick(boardId);
            }
            
            if (target.classList.contains('btn-delete') || target.closest('.btn-delete')) {
                var button = target.classList.contains('btn-delete') ? target : target.closest('.btn-delete');
                var boardId = button.getAttribute('data-board-id');
                self.handleDeleteBoardButtonClick(boardId);
            }
            
            // Access management buttons
            if (target.classList.contains('btn-remove-access') || target.closest('.btn-remove-access')) {
                var button = target.classList.contains('btn-remove-access') ? target : target.closest('.btn-remove-access');
                var userId = button.getAttribute('data-user-id');
                self.handleRemoveAccessButtonClick(userId);
            }
            
            // User selection checkboxes
            if (target.classList.contains('user-checkbox') || target.closest('.user-checkbox')) {
                var checkbox = target.classList.contains('user-checkbox') ? target : target.closest('.user-checkbox');
                var userId = checkbox.value;
                var isChecked = checkbox.checked;
                self.handleUserCheckboxChange(userId, isChecked);
            }
            
            // Single user add buttons
            if (target.classList.contains('btn-add-single') || target.closest('.btn-add-single')) {
                var button = target.classList.contains('btn-add-single') ? target : target.closest('.btn-add-single');
                var userId = button.getAttribute('data-user-id');
                self.handleAddSingleUserButtonClick(userId);
            }
        });

        // Permission dropdown changes
        document.addEventListener('change', function(e) {
            if (e.target.classList.contains('permission-dropdown')) {
                var userId = e.target.getAttribute('data-user-id');
                var newPermission = e.target.value;
                self.handlePermissionChange(userId, newPermission);
            }
        });

        // Bulk permission change
        var bulkPermissionSelect = document.getElementById('bulkPermissionSelect');
        if (bulkPermissionSelect) {
            bulkPermissionSelect.addEventListener('change', function() {
                self.handleBulkPermissionChange(this.value);
            });
        }

        window.addEventListener('beforeunload', function() {
            self.cleanup();
        });
    };

    // Nested Modal Methods
    BoardListController.prototype.handleAddUsersButtonClick = function() {
        console.log('Add users button clicked');
        this.view.showAddUsersModal();
        this.loadAvailableUsers();
    };

    BoardListController.prototype.handleCloseAddUsersButtonClick = function() {
        console.log('Closing add users modal');
        this.view.hideAddUsersModal();
    };

    BoardListController.prototype.handleSaveAndCloseUsersButtonClick = function() {
        console.log('Save and close users button clicked');
        this.view.hideAddUsersModal();
        // Refresh the main access table
        if (this.currentBoardAccess && this.currentBoardAccess.boardId) {
            this.loadBoardAccessData(this.currentBoardAccess.boardId);
        }
    };

    BoardListController.prototype.handleSearchUsersButtonClick = function() {
        var searchTerm = this.view.getUserSearchTerm();
        console.log('Searching users with term:', searchTerm);
        this.loadAvailableUsers(searchTerm);
    };

    BoardListController.prototype.handleClearSearchButtonClick = function() {
        console.log('Clearing search');
        this.loadAvailableUsers('');
    };

    BoardListController.prototype.handleUserCheckboxChange = function(userId, isChecked) {
        this.view.toggleUserSelection(userId, isChecked);
    };

    BoardListController.prototype.handleAddSingleUserButtonClick = function(userId) {
        var permission = this.view.getUserPermission(userId);
        this.addUserToBoard(userId, permission);
    };

    BoardListController.prototype.handleAddSelectedUsersButtonClick = function() {
        var selectedUsers = this.view.getSelectedUsers();
        var bulkPermission = this.view.getBulkPermission();
        
        if (selectedUsers.length === 0) {
            this.view.showErrorMessage('No users selected');
            return;
        }

        var usersWithPermissions = selectedUsers.map(function(userId) {
            return {
                user_id: userId,
                permission: bulkPermission
            };
        });

        this.addBulkUsersToBoard(usersWithPermissions);
    };

    BoardListController.prototype.handleBulkPermissionChange = function(newPermission) {
        // Update all individual permission dropdowns to match bulk selection
        var dropdowns = document.querySelectorAll('.user-permission-dropdown');
        dropdowns.forEach(function(dropdown) {
            dropdown.value = newPermission;
        });
    };

    BoardListController.prototype.loadAvailableUsers = function(searchTerm) {
        var self = this;
        
        if (!this.currentBoardAccess || !this.currentBoardAccess.boardId) {
            this.view.showErrorMessage('No board selected');
            return;
        }

        console.log('Loading available users for board:', this.currentBoardAccess.boardId);

        this.model.getAvailableUsers(this.currentBoardAccess.boardId, searchTerm)
            .then(function(users) {
                console.log('Available users loaded:', users.length);
                self.view.renderAvailableUsersTable(users);
                self.view.clearUserSelections();
            })
            .catch(function(error) {
                console.error('Error loading available users:', error);
                self.view.showErrorMessage('Error loading users: ' + error.message);
            });
    };

    BoardListController.prototype.addUserToBoard = function(userId, permission) {
        var self = this;
        var boardId = this.currentBoardAccess.boardId;

        console.log('Adding single user to board:', { userId: userId, permission: permission, boardId: boardId });

        this.model.addBoardAccess(boardId, userId, permission)
            .then(function(response) {
                console.log('User added successfully:', response);
                self.view.showSuccessMessage('User added to board!');
                // Refresh the available users list
                self.loadAvailableUsers(self.view.getUserSearchTerm());
            })
            .catch(function(error) {
                console.error('Error adding user:', error);
                self.view.showErrorMessage('Error adding user: ' + error.message);
            });
    };

    BoardListController.prototype.addBulkUsersToBoard = function(usersWithPermissions) {
        var self = this;
        var boardId = this.currentBoardAccess.boardId;

        console.log('Adding bulk users to board:', { users: usersWithPermissions, boardId: boardId });

        this.model.addBulkBoardAccess(boardId, usersWithPermissions)
            .then(function(response) {
                console.log('Bulk users added successfully:', response);
                self.view.showSuccessMessage(usersWithPermissions.length + ' users added to board!');
                self.view.clearUserSelections();
                // Refresh the available users list
                self.loadAvailableUsers(self.view.getUserSearchTerm());
            })
            .catch(function(error) {
                console.error('Error adding bulk users:', error);
                self.view.showErrorMessage('Error adding users: ' + error.message);
            });
    };

    // Keep all existing methods from previous implementation...
    // Only showing the new methods here for brevity
    // [Include all the existing methods from the previous BoardListController implementation here]
     BoardListController.prototype.loadBoards = function() {
        if (this.isLoading) {
            console.log('Already loading boards, skipping...');
            return;
        }

        var self = this;
        this.isLoading = true;
        
        console.log('Loading boards from API...');
        this.view.showLoading();

        this.model.fetchBoards()
            .then(function(boards) {
                console.log('Successfully loaded', boards.length, 'boards');
                self.dataTable = self.view.renderBoardsTable(boards);
                self.view.showSuccessMessage('Boards loaded successfully!');
            })
            .catch(function(error) {
                console.error('Error loading boards:', error);
                self.view.showError('Failed to load boards: ' + error.message);
                self.view.showErrorMessage('Error loading boards: ' + error.message);
            })
            .finally(function() {
                self.isLoading = false;
            });
    };

    // Board Access Management Methods
    BoardListController.prototype.handleAccessBoardButtonClick = function(boardId) {
        if (!boardId) {
            console.error('No board ID provided for board access');
            return;
        }

        console.log('Opening board access management for:', boardId);
        this.loadBoardAccessData(boardId);
    };

    BoardListController.prototype.loadBoardAccessData = function(boardId) {
        var self = this;
        var boardName = this.model.getBoardName(boardId);

        console.log('Loading board access data for:', boardId, boardName);

        // Show loading state
        this.view.showBoardAccessModal(boardId, boardName);

        // Fetch both current access and users without access
        Promise.all([
            this.model.getBoardAccess(boardId),
            this.model.getBoardNoAccess(boardId)
        ]).then(function(results) {
            var currentAccess = results[0];
            var usersWithoutAccess = results[1];
            
            console.log('Board access data loaded:', {
                currentAccess: currentAccess,
                usersWithoutAccess: usersWithoutAccess
            });

            // Render current access table
            self.view.renderCurrentAccessTable(currentAccess);
            
            // Populate user select dropdown
            self.view.populateUserSelect(usersWithoutAccess);
            
            self.currentBoardAccess = {
                boardId: boardId,
                currentAccess: currentAccess,
                usersWithoutAccess: usersWithoutAccess
            };

        }).catch(function(error) {
            console.error('Error loading board access data:', error);
            self.view.showErrorMessage('Error loading board access: ' + error.message);
            self.view.hideBoardAccessModal();
        });
    };

    BoardListController.prototype.handleAddUserAccessButtonClick = function() {
        var userId = this.view.getSelectedUser();
        var permission = this.view.getSelectedPermission();

        if (!userId) {
            this.view.showErrorMessage('Please select a user to add');
            return;
        }

        var validationError = this.model.validatePermission(permission);
        if (validationError) {
            this.view.showErrorMessage(validationError);
            return;
        }

        var self = this;
        var boardId = this.currentBoardAccess.boardId;

        console.log('Adding user access:', { userId: userId, permission: permission, boardId: boardId });

        this.model.addBoardAccess(boardId, userId, permission)
            .then(function(response) {
                console.log('User access added successfully:', response);
                self.view.showSuccessMessage('User added to board successfully!');
                self.view.clearUserSelect();
                // Reload the access data to reflect changes
                self.loadBoardAccessData(boardId);
            })
            .catch(function(error) {
                console.error('Error adding user access:', error);
                self.view.showErrorMessage('Error adding user: ' + error.message);
            });
    };

    BoardListController.prototype.handlePermissionChange = function(userId, newPermission) {
        var validationError = this.model.validatePermission(newPermission);
        if (validationError) {
            this.view.showErrorMessage(validationError);
            // Reload to reset the dropdown
            this.loadBoardAccessData(this.currentBoardAccess.boardId);
            return;
        }

        var self = this;
        var boardId = this.currentBoardAccess.boardId;
        var user = this.getUserFromCurrentAccess(userId);

        console.log('Updating user permission:', { userId: userId, permission: newPermission, boardId: boardId });

        this.model.updateBoardAccess(boardId, userId, newPermission)
            .then(function(response) {
                console.log('Permission updated successfully:', response);
                self.view.showSuccessMessage('Permission updated for ' + (user ? user.user.username : 'user') + '!');
                // Optionally reload the access data
                self.loadBoardAccessData(boardId);
            })
            .catch(function(error) {
                console.error('Error updating permission:', error);
                self.view.showErrorMessage('Error updating permission: ' + error.message);
                // Reload to reset the dropdown on error
                self.loadBoardAccessData(boardId);
            });
    };

    BoardListController.prototype.handleRemoveAccessButtonClick = function(userId) {
        var user = this.getUserFromCurrentAccess(userId);
        if (!user) {
            this.view.showErrorMessage('User not found in current access list');
            return;
        }

        var userName = user.user.username;
        if (!this.view.confirmRemoveAccess(userName)) {
            console.log('Remove access cancelled by user');
            return;
        }

        var self = this;
        var boardId = this.currentBoardAccess.boardId;

        console.log('Removing user access:', { userId: userId, boardId: boardId });

        this.model.removeBoardAccess(boardId, userId)
            .then(function(response) {
                console.log('User access removed successfully:', response);
                self.view.showSuccessMessage('Access removed for ' + userName + '!');
                // Reload the access data to reflect changes
                self.loadBoardAccessData(boardId);
            })
            .catch(function(error) {
                console.error('Error removing user access:', error);
                self.view.showErrorMessage('Error removing access: ' + error.message);
            });
    };

    BoardListController.prototype.handleCloseBoardAccessButtonClick = function() {
        console.log('Closing board access modal');
        this.view.hideBoardAccessModal();
        this.currentBoardAccess = null;
    };

    BoardListController.prototype.getUserFromCurrentAccess = function(userId) {
        if (!this.currentBoardAccess || !this.currentBoardAccess.currentAccess) {
            return null;
        }
        return this.currentBoardAccess.currentAccess.find(function(access) {
            return access.user.id == userId;
        });
    };

    // Existing methods remain the same...
    BoardListController.prototype.handleCreateBoardButtonClick = function() {
        console.log('Create board button clicked');
        this.view.showCreateBoardModal();
    };

    BoardListController.prototype.handleSaveBoardButtonClick = function() {
        var boardName = this.view.getBoardNameInput();
        
        var validationError = this.model.validateBoardName(boardName);
        if (validationError) {
            this.view.showErrorMessage(validationError);
            return;
        }

        var self = this;
        console.log('Saving new board:', boardName);

        this.model.createBoard(boardName)
            .then(function(response) {
                console.log('Board created successfully:', response);
                self.view.hideCreateBoardModal();
                self.view.clearBoardNameInput();
                self.view.showSuccessMessage('Board "' + boardName + '" created successfully!');
                self.loadBoards();
            })
            .catch(function(error) {
                console.error('Error creating board:', error);
                self.view.showErrorMessage('Error creating board: ' + error.message);
            });
    };

    BoardListController.prototype.handleCancelBoardButtonClick = function() {
        console.log('Cancel board button clicked');
        this.view.hideCreateBoardModal();
        this.view.clearBoardNameInput();
    };

    BoardListController.prototype.handleOpenBoardButtonClick = function(boardId) {
        if (!boardId) {
            console.error('No board ID provided for opening board');
            return;
        }

        console.log('Opening board:', boardId);
        this.model.setCurrentBoardId(boardId);
        
        var boardName = this.model.getBoardName(boardId);
        console.log('Redirecting to board:', boardName);
        
        window.location.href = window.BASE_URL + '/board/' + boardId;
    };

    BoardListController.prototype.handleDeleteBoardButtonClick = function(boardId) {
        if (!boardId) {
            console.error('No board ID provided for deletion');
            return;
        }

        var self = this;
        var boardName = this.model.getBoardName(boardId);
        
        if (!this.view.confirmDelete(boardName)) {
            console.log('Board deletion cancelled by user');
            return;
        }

        console.log('Deleting board:', boardId, boardName);

        this.model.deleteBoard(boardId)
            .then(function(response) {
                console.log('Board deleted successfully:', response);
                self.view.showSuccessMessage('Board "' + boardName + '" deleted successfully!');
                self.loadBoards();
            })
            .catch(function(error) {
                console.error('Error deleting board:', error);
                self.view.showErrorMessage('Error deleting board: ' + error.message);
            });
    };

    BoardListController.prototype.refreshBoards = function() {
        console.log('Manual refresh triggered');
        this.loadBoards();
    };

    BoardListController.prototype.getCurrentDataTable = function() {
        return this.dataTable;
    };

    BoardListController.prototype.getModel = function() {
        return this.model;
    };

    BoardListController.prototype.getView = function() {
        return this.view;
    };

    BoardListController.prototype.cleanup = function() {
        console.log('Cleaning up BoardListController...');
        
        if (this.dataTable && $.fn.DataTable.isDataTable('#boardsTable')) {
            this.dataTable.destroy();
        }
        
        this.isLoading = false;
        this.currentBoardAccess = null;
    };

    BoardListController.prototype.isInitialized = function() {
        return this.dataTable !== null && this.model !== null && this.view !== null;
    };

    return BoardListController;
})();