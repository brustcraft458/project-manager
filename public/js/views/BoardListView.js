var BoardListView = (function() {
    'use strict';
    
    function BoardListView() {
        this.currentAccessTable = null;
        this.availableUsersTable = null;
        this.currentBoardId = null;
        this.selectedUsers = new Set();
    }

    BoardListView.prototype.renderBoardsTable = function(boards) {
        var self = this;
        
        if ($.fn.DataTable.isDataTable('#boardsTable')) {
            $('#boardsTable').DataTable().destroy();
        }

        var dataTable = $('#boardsTable').DataTable({
            data: boards,
            columns: [
                { 
                    data: 'id',
                    className: 'dt-center'
                },
                { 
                    data: 'name',
                    className: 'dt-left'
                },
                { 
                    data: 'created_at',
                    render: function(data) {
                        return self.formatDate(data);
                    },
                    className: 'dt-center'
                },
                { 
                    data: 'updated_at',
                    render: function(data) {
                        return self.formatDate(data);
                    },
                    className: 'dt-center'
                },
                {
                    data: 'id',
                    render: function(data, type, row) {
                        return self.generateActionButtons(data, row);
                    },
                    className: 'dt-center',
                    orderable: false,
                    searchable: false
                }
            ],
            pageLength: 10,
            responsive: true,
            order: [[0, 'desc']],
            language: {
                emptyTable: "No boards found. Create your first board!",
                zeroRecords: "No matching boards found",
                info: "Showing _START_ to _END_ of _TOTAL_ boards",
                infoEmpty: "Showing 0 to 0 of 0 boards",
                infoFiltered: "(filtered from _MAX_ total boards)",
                search: "Search boards:",
                paginate: {
                    first: "First",
                    last: "Last",
                    next: "Next",
                    previous: "Previous"
                }
            },
            dom: '<"top"lf>rt<"bottom"ip><"clear">',
            initComplete: function(settings) {
                console.log('DataTable initialized with', boards.length, 'boards');
            }
        });

        return dataTable;
    };

    BoardListView.prototype.generateActionButtons = function(boardId, board) {
        return `
            <div class="action-buttons">
                <button class="modal-btn modal-btn-primary btn-open" data-board-id="${boardId}" title="Open this board">
                    <i class="fas fa-external-link-alt"></i> Open
                </button>
                <button class="modal-btn modal-btn-info btn-access" data-board-id="${boardId}" title="Manage board access">
                    <i class="fas fa-users"></i> Access
                </button>
                <button class="modal-btn modal-btn-danger btn-delete" data-board-id="${boardId}" title="Delete this board">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        `;
    };

    // Main Board Access Modal Methods
    BoardListView.prototype.showBoardAccessModal = function(boardId, boardName) {
        this.currentBoardId = boardId;
        var modal = document.getElementById('boardAccessModal');
        var title = document.getElementById('boardAccessModalTitle');
        
        if (modal && title) {
            title.textContent = 'Manage Access - ' + boardName;
            modal.style.display = 'flex';
            // Ensure nested modal is hidden
            this.hideAddUsersModal();
        }
    };

    BoardListView.prototype.hideBoardAccessModal = function() {
        var modal = document.getElementById('boardAccessModal');
        if (modal) {
            modal.style.display = 'none';
            this.currentBoardId = null;
            // Also hide nested modal if open
            this.hideAddUsersModal();
        }
    };

    BoardListView.prototype.renderCurrentAccessTable = function(accessData) {
        var self = this;
        
        if ($.fn.DataTable.isDataTable('#currentAccessTable')) {
            $('#currentAccessTable').DataTable().destroy();
        }

        this.currentAccessTable = $('#currentAccessTable').DataTable({
            data: accessData,
            columns: [
                { 
                    data: 'user.id',
                    className: 'dt-center'
                },
                { 
                    data: 'user.username',
                    className: 'dt-left'
                },
                { 
                    data: 'user.email',
                    className: 'dt-left'
                },
                { 
                    data: 'permission',
                    render: function(data, type, row) {
                        return self.generatePermissionDropdown(data, row.user.id);
                    },
                    className: 'dt-center'
                },
                { 
                    data: 'created_at',
                    render: function(data) {
                        return self.formatDate(data);
                    },
                    className: 'dt-center'
                },
                {
                    data: 'user.id',
                    render: function(data, type, row) {
                        return self.generateAccessActionButtons(data, row);
                    },
                    className: 'dt-center',
                    orderable: false,
                    searchable: false
                }
            ],
            pageLength: 5,
            responsive: true,
            language: {
                emptyTable: "No users have access to this board",
                zeroRecords: "No matching users found",
                info: "Showing _START_ to _END_ of _TOTAL_ users",
                infoEmpty: "Showing 0 to 0 of 0 users",
                infoFiltered: "(filtered from _MAX_ total users)",
                search: "Search users:"
            }
        });
    };

    BoardListView.prototype.generatePermissionDropdown = function(currentPermission, userId) {
        var currentUser = this.getCurrentUser();
        var isCurrentUser = currentUser && currentUser.id == userId;

        var options = {
            'read': 'Read Only',
            'edit': 'Edit',
            'admin': 'Admin'
        };
        
        var selectHtml = `<select class="permission-dropdown" data-user-id="${userId}" ${isCurrentUser ? 'disabled' : ''}>`;
        for (var permission in options) {
            var selected = permission === currentPermission ? 'selected' : '';
            selectHtml += `<option value="${permission}" ${selected}>${options[permission]}</option>`;
        }
        selectHtml += '</select>';
        
        return selectHtml;
    };

    BoardListView.prototype.generateAccessActionButtons = function(userId, row) {
        var currentUser = this.getCurrentUser();
        var isCurrentUser = currentUser && currentUser.id == userId;
        
        if (isCurrentUser) {
            return '<span class="text-muted">Current User</span>';
        }
        
        return `
            <button class="modal-btn modal-btn-danger btn-remove-access" data-user-id="${userId}" title="Remove access">
                <i class="fas fa-times"></i> Remove
            </button>
        `;
    };

    BoardListView.prototype.populateUserSelect = function(users) {
        var userSelect = document.getElementById('userSelect');
        if (userSelect) {
            userSelect.innerHTML = '<option value="">Select a user...</option>';
            users.forEach(function(user) {
                var option = document.createElement('option');
                option.value = user.id;
                option.textContent = user.username + ' (' + user.email + ')';
                userSelect.appendChild(option);
            });
        }
    };

    BoardListView.prototype.getSelectedUser = function() {
        var userSelect = document.getElementById('userSelect');
        return userSelect ? userSelect.value : '';
    };

    BoardListView.prototype.getSelectedPermission = function() {
        var permissionSelect = document.getElementById('permissionSelect');
        return permissionSelect ? permissionSelect.value : 'read';
    };

    BoardListView.prototype.clearUserSelect = function() {
        var userSelect = document.getElementById('userSelect');
        if (userSelect) {
            userSelect.value = '';
        }
    };

    // Nested Add Users Modal Methods
    BoardListView.prototype.showAddUsersModal = function() {
        var modal = document.getElementById('addUsersModal');
        if (modal) {
            modal.style.display = 'flex';
            // Clear previous selections
            this.selectedUsers.clear();
            this.updateSelectedCount();
            // Focus search input
            var searchInput = document.getElementById('userSearchInput');
            if (searchInput) {
                searchInput.value = '';
                searchInput.focus();
            }
        }
    };

    BoardListView.prototype.hideAddUsersModal = function() {
        var modal = document.getElementById('addUsersModal');
        if (modal) {
            modal.style.display = 'none';
            this.selectedUsers.clear();
            this.updateSelectedCount();
        }
    };

    BoardListView.prototype.renderAvailableUsersTable = function(users) {
        var self = this;
        
        if ($.fn.DataTable.isDataTable('#availableUsersTable')) {
            $('#availableUsersTable').DataTable().destroy();
        }

        this.availableUsersTable = $('#availableUsersTable').DataTable({
            data: users,
            columns: [
                {
                    data: 'id',
                    render: function(data, type, row) {
                        return `<input type="checkbox" class="user-checkbox" value="${data}" data-user-id="${data}">`;
                    },
                    className: 'dt-center',
                    orderable: false,
                    searchable: false
                },
                { 
                    data: 'id',
                    className: 'dt-center'
                },
                { 
                    data: 'username',
                    className: 'dt-left'
                },
                { 
                    data: 'email',
                    className: 'dt-left'
                },
                {
                    data: 'id',
                    render: function(data, type, row) {
                        return self.generateUserPermissionDropdown(data);
                    },
                    className: 'dt-center',
                    orderable: false
                },
                {
                    data: 'id',
                    render: function(data, type, row) {
                        return `<button class="modal-btn modal-btn-primary btn-add-single" data-user-id="${data}">
                                    <i class="fas fa-plus"></i> Add
                                </button>`;
                    },
                    className: 'dt-center',
                    orderable: false,
                    searchable: false
                }
            ],
            pageLength: 10,
            responsive: true,
            language: {
                emptyTable: "No users available to add",
                zeroRecords: "No matching users found",
                info: "Showing _START_ to _END_ of _TOTAL_ users",
                infoEmpty: "Showing 0 to 0 of 0 users",
                infoFiltered: "(filtered from _MAX_ total users)",
                search: "Search users:"
            },
            dom: '<"top"lf>rt<"bottom"ip><"clear">',
            initComplete: function() {
                // Initialize select all checkbox
                var selectAllCheckbox = document.getElementById('selectAllUsers');
                if (selectAllCheckbox) {
                    selectAllCheckbox.addEventListener('change', function() {
                        var checkboxes = document.querySelectorAll('.user-checkbox');
                        checkboxes.forEach(function(checkbox) {
                            checkbox.checked = selectAllCheckbox.checked;
                            if (selectAllCheckbox.checked) {
                                self.selectedUsers.add(checkbox.value);
                            } else {
                                self.selectedUsers.delete(checkbox.value);
                            }
                        });
                        self.updateSelectedCount();
                    });
                }
            }
        });
    };

    BoardListView.prototype.generateUserPermissionDropdown = function(userId) {
        var options = {
            'read': 'Read Only',
            'edit': 'Edit',
            'admin': 'Admin'
        };
        
        var selectHtml = `<select class="user-permission-dropdown" data-user-id="${userId}">`;
        for (var permission in options) {
            selectHtml += `<option value="${permission}">${options[permission]}</option>`;
        }
        selectHtml += '</select>';
        
        return selectHtml;
    };

    BoardListView.prototype.getUserSearchTerm = function() {
        var searchInput = document.getElementById('userSearchInput');
        return searchInput ? searchInput.value.trim() : '';
    };

    BoardListView.prototype.getBulkPermission = function() {
        var permissionSelect = document.getElementById('bulkPermissionSelect');
        return permissionSelect ? permissionSelect.value : 'read';
    };

    BoardListView.prototype.getUserPermission = function(userId) {
        var dropdown = document.querySelector(`.user-permission-dropdown[data-user-id="${userId}"]`);
        return dropdown ? dropdown.value : 'read';
    };

    BoardListView.prototype.updateSelectedCount = function() {
        var selectedCount = document.getElementById('selectedCount');
        var addButton = document.getElementById('addSelectedUsersBtn');
        
        if (selectedCount) {
            selectedCount.textContent = this.selectedUsers.size + ' users selected';
        }
        
        if (addButton) {
            addButton.disabled = this.selectedUsers.size === 0;
        }
    };

    BoardListView.prototype.toggleUserSelection = function(userId, isSelected) {
        if (isSelected) {
            this.selectedUsers.add(userId);
        } else {
            this.selectedUsers.delete(userId);
        }
        this.updateSelectedCount();
    };

    BoardListView.prototype.getSelectedUsers = function() {
        return Array.from(this.selectedUsers);
    };

    BoardListView.prototype.clearUserSelections = function() {
        this.selectedUsers.clear();
        this.updateSelectedCount();
        
        var selectAllCheckbox = document.getElementById('selectAllUsers');
        if (selectAllCheckbox) {
            selectAllCheckbox.checked = false;
        }
        
        var checkboxes = document.querySelectorAll('.user-checkbox');
        checkboxes.forEach(function(checkbox) {
            checkbox.checked = false;
        });
    };

    // Utility Methods
    BoardListView.prototype.formatDate = function(dateString) {
        if (!dateString) return 'N/A';
        
        try {
            var date = new Date(dateString);
            return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        } catch (e) {
            console.error('Error formatting date:', e);
            return 'Invalid Date';
        }
    };

    BoardListView.prototype.getCurrentUser = function() {
        try {
            var userData = localStorage.getItem('currentUser');
            return userData ? JSON.parse(userData) : null;
        } catch (e) {
            console.error('Error getting current user:', e);
            return null;
        }
    };

    // Message and Confirmation Methods
    BoardListView.prototype.showLoading = function() {
        var table = $('#boardsTable');
        if ($.fn.DataTable.isDataTable(table)) {
            var dataTable = table.DataTable();
            dataTable.clear().draw();
            dataTable.rows.add([{
                id: 'Loading...',
                name: 'Loading...',
                created_at: 'Loading...',
                updated_at: 'Loading...',
                actions: 'Loading...'
            }]).draw();
        }
    };

    BoardListView.prototype.showError = function(errorMessage) {
        var table = $('#boardsTable');
        if ($.fn.DataTable.isDataTable(table)) {
            var dataTable = table.DataTable();
            dataTable.clear().draw();
            dataTable.rows.add([{
                id: 'Error',
                name: errorMessage,
                created_at: 'N/A',
                updated_at: 'N/A',
                actions: 'N/A'
            }]).draw();
        }
    };

    BoardListView.prototype.showSuccessMessage = function(message) {
        console.log('Success:', message);
        //alert('Success: ' + message);
    };

    BoardListView.prototype.showErrorMessage = function(message) {
        console.error('Error:', message);
        alert('Error: ' + message);
    };

    BoardListView.prototype.confirmDelete = function(boardName) {
        return confirm('Are you sure you want to delete the board "' + boardName + '"? This action cannot be undone.');
    };

    BoardListView.prototype.confirmRemoveAccess = function(userName) {
        return confirm('Are you sure you want to remove ' + userName + "'s access to this board?");
    };

    // Existing modal methods for board creation
    BoardListView.prototype.showCreateBoardModal = function() {
        var modal = document.getElementById('createBoardModal');
        if (modal) {
            modal.style.display = 'flex';
            var input = document.getElementById('boardNameInput');
            if (input) {
                input.value = '';
                input.focus();
            }
        }
    };

    BoardListView.prototype.hideCreateBoardModal = function() {
        var modal = document.getElementById('createBoardModal');
        if (modal) {
            modal.style.display = 'none';
        }
    };

    BoardListView.prototype.getBoardNameInput = function() {
        var input = document.getElementById('boardNameInput');
        return input ? input.value.trim() : '';
    };

    BoardListView.prototype.clearBoardNameInput = function() {
        var input = document.getElementById('boardNameInput');
        if (input) {
            input.value = '';
        }
    };

    BoardListView.prototype.showEmptyState = function() {
        // DataTable automatically shows empty state
    };

    return BoardListView;
})();