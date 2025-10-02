var BoardList = (function() {
    'use strict';
    
    function BoardList(storage) {
        this.storage = storage || new Storage();
        this.boards = [];
        this.currentBoardId = this.storage.get('currentBoardId');
    }

    // Add this new method for searching users
    BoardList.prototype.searchUsers = function(searchTerm) {
        var token = this.storage.get('authToken');
        if (!token) {
            return Promise.reject(new Error('No authentication token found. Please log in.'));
        }

        console.log('Searching users with term:', searchTerm);
        
        // Note: You might need to adjust this endpoint based on your API
        var url = window.API_BASE_URL + '/users/search';
        if (searchTerm) {
            url += '?search=' + encodeURIComponent(searchTerm);
        }
        
        return fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            }
        })
        .then(function(response) {
            console.log('User search response status:', response.status);
            
            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error('Authentication failed. Please log in again.');
                } else if (response.status === 403) {
                    throw new Error('You do not have permission to search users.');
                } else {
                    throw new Error('Failed to search users. Status: ' + response.status);
                }
            }
            return response.json();
        })
        .then(function(data) {
            console.log('User search results:', data);
            return data.users || data.data || [];
        })
        .catch(function(error) {
            console.error('Error in searchUsers:', error);
            throw error;
        });
    };

    // If search endpoint doesn't exist, fall back to getting all non-access users
    BoardList.prototype.getAvailableUsers = function(boardId, searchTerm) {
        var self = this;
        
        return this.getBoardNoAccess(boardId)
            .then(function(users) {
                if (!searchTerm) {
                    return users;
                }
                
                // Client-side filtering if no search endpoint
                var term = searchTerm.toLowerCase();
                return users.filter(function(user) {
                    return (user.username && user.username.toLowerCase().includes(term)) ||
                           (user.email && user.email.toLowerCase().includes(term));
                });
            });
    };

    // Add bulk user access method
    BoardList.prototype.addBulkBoardAccess = function(boardId, usersWithPermissions) {
        var token = this.storage.get('authToken');
        if (!token) {
            return Promise.reject(new Error('No authentication token found. Please log in.'));
        }

        if (!boardId || !usersWithPermissions || usersWithPermissions.length === 0) {
            return Promise.reject(new Error('Board ID and users data are required'));
        }

        console.log('Adding bulk board access:', { boardId: boardId, users: usersWithPermissions });

        // If your API supports bulk operations, use this:
        return fetch(window.API_BASE_URL + '/board/' + boardId + '/access/bulk', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify({
                users: usersWithPermissions
            })
        })
        .then(function(response) {
            console.log('Bulk add access response status:', response.status);
            
            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error('Authentication failed. Please log in again.');
                } else if (response.status === 403) {
                    throw new Error('You do not have permission to add users to this board.');
                } else if (response.status === 404) {
                    throw new Error('Board not found.');
                } else if (response.status === 422) {
                    throw new Error('Invalid user data or permissions.');
                } else {
                    throw new Error('Failed to add users to board. Status: ' + response.status);
                }
            }
            return response.json();
        })
        .then(function(data) {
            console.log('Bulk access added successfully:', data);
            return data;
        })
        .catch(function(error) {
            console.error('Error in addBulkBoardAccess:', error);
            
            // Fallback to individual requests if bulk endpoint not available
            if (error.message.includes('404') || error.message.includes('Endpoint')) {
                console.log('Bulk endpoint not available, falling back to individual requests');
                return self.addUsersIndividually(boardId, usersWithPermissions);
            }
            throw error;
        });
    };

    // Existing methods remain the same...
    BoardList.prototype.fetchBoards = function() {
        var token = this.storage.get('authToken');
        if (!token) {
            return Promise.reject(new Error('No authentication token found. Please log in.'));
        }

        console.log('Fetching boards from:', window.API_BASE_URL + '/board');
        
        return fetch(window.API_BASE_URL + '/board', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            }
        })
        .then(function(response) {
            console.log('API Response status:', response.status);
            
            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error('Authentication failed. Please log in again.');
                } else if (response.status === 403) {
                    throw new Error('You do not have permission to access boards.');
                } else {
                    throw new Error('Network response was not ok. Status: ' + response.status);
                }
            }
            return response.json();
        })
        .then(function(data) {
            console.log('Boards data received:', data);
            
            if (data && data.boards) {
                this.boards = data.boards;
                return data.boards;
            } else {
                throw new Error('Invalid response format from server');
            }
        }.bind(this))
        .catch(function(error) {
            console.error('Error in fetchBoards:', error);
            throw error;
        });
    };

    // Board Access Management Methods
    BoardList.prototype.getBoardAccess = function(boardId) {
        var token = this.storage.get('authToken');
        if (!token) {
            return Promise.reject(new Error('No authentication token found. Please log in.'));
        }

        if (!boardId) {
            return Promise.reject(new Error('Board ID is required'));
        }

        console.log('Fetching board access for:', boardId);
        
        return fetch(window.API_BASE_URL + '/board/' + boardId + '/access', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            }
        })
        .then(function(response) {
            console.log('Board access response status:', response.status);
            
            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error('Authentication failed. Please log in again.');
                } else if (response.status === 403) {
                    throw new Error('You do not have permission to view board access.');
                } else if (response.status === 404) {
                    throw new Error('Board not found.');
                } else {
                    throw new Error('Failed to fetch board access. Status: ' + response.status);
                }
            }
            return response.json();
        })
        .then(function(data) {
            console.log('Board access data received:', data);
            return data.access || [];
        })
        .catch(function(error) {
            console.error('Error in getBoardAccess:', error);
            throw error;
        });
    };


    // Fallback method for individual user addition
    BoardList.prototype.addUsersIndividually = function(boardId, usersWithPermissions) {
        var self = this;
        var promises = usersWithPermissions.map(function(userData) {
            return self.addBoardAccess(boardId, userData.user_id, userData.permission);
        });

        return Promise.all(promises)
            .then(function(results) {
                return {
                    message: 'All users added successfully',
                    results: results
                };
            });
    };

    // Keep all existing methods from previous implementation...
    // Only showing the new methods here for brevity
    // [Include all the existing methods from the previous BoardList implementation here]

    BoardList.prototype.getBoardNoAccess = function(boardId) {
        var token = this.storage.get('authToken');
        if (!token) {
            return Promise.reject(new Error('No authentication token found. Please log in.'));
        }

        if (!boardId) {
            return Promise.reject(new Error('Board ID is required'));
        }

        console.log('Fetching users without access for board:', boardId);
        
        return fetch(window.API_BASE_URL + '/board/' + boardId + '/access?invert=1', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            }
        })
        .then(function(response) {
            console.log('Board no-access response status:', response.status);
            
            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error('Authentication failed. Please log in again.');
                } else if (response.status === 403) {
                    throw new Error('You do not have permission to view users.');
                } else if (response.status === 404) {
                    throw new Error('Board not found.');
                } else {
                    throw new Error('Failed to fetch users without access. Status: ' + response.status);
                }
            }
            return response.json();
        })
        .then(function(data) {
            console.log('Board no-access data received:', data);
            return data.noaccess || [];
        })
        .catch(function(error) {
            console.error('Error in getBoardNoAccess:', error);
            throw error;
        });
    };

    BoardList.prototype.addBoardAccess = function(boardId, userId, permission) {
        var token = this.storage.get('authToken');
        if (!token) {
            return Promise.reject(new Error('No authentication token found. Please log in.'));
        }

        if (!boardId || !userId) {
            return Promise.reject(new Error('Board ID and User ID are required'));
        }

        console.log('Adding board access:', { boardId: boardId, userId: userId, permission: permission });
        
        return fetch(window.API_BASE_URL + '/board/' + boardId + '/access', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify({
                user_id: userId,
                permission: permission
            })
        })
        .then(function(response) {
            console.log('Add board access response status:', response.status);
            
            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error('Authentication failed. Please log in again.');
                } else if (response.status === 403) {
                    throw new Error('You do not have permission to add users to this board.');
                } else if (response.status === 404) {
                    throw new Error('Board or user not found.');
                } else if (response.status === 422) {
                    throw new Error('Invalid user data or permission.');
                } else {
                    throw new Error('Failed to add board access. Status: ' + response.status);
                }
            }
            return response.json();
        })
        .then(function(data) {
            console.log('Board access added successfully:', data);
            return data;
        })
        .catch(function(error) {
            console.error('Error in addBoardAccess:', error);
            throw error;
        });
    };

    BoardList.prototype.updateBoardAccess = function(boardId, userId, permission) {
        var token = this.storage.get('authToken');
        if (!token) {
            return Promise.reject(new Error('No authentication token found. Please log in.'));
        }

        if (!boardId || !userId) {
            return Promise.reject(new Error('Board ID and User ID are required'));
        }

        console.log('Updating board access:', { boardId: boardId, userId: userId, permission: permission });
        
        return fetch(window.API_BASE_URL + '/board/' + boardId + '/access', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify({
                user_id: userId,
                permission: permission
            })
        })
        .then(function(response) {
            console.log('Update board access response status:', response.status);
            
            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error('Authentication failed. Please log in again.');
                } else if (response.status === 403) {
                    throw new Error('You do not have permission to update user permissions.');
                } else if (response.status === 404) {
                    throw new Error('Board or user access not found.');
                } else if (response.status === 422) {
                    throw new Error('Invalid permission value.');
                } else {
                    throw new Error('Failed to update board access. Status: ' + response.status);
                }
            }
            return response.json();
        })
        .then(function(data) {
            console.log('Board access updated successfully:', data);
            return data;
        })
        .catch(function(error) {
            console.error('Error in updateBoardAccess:', error);
            throw error;
        });
    };

    BoardList.prototype.removeBoardAccess = function(boardId, userId) {
        var token = this.storage.get('authToken');
        if (!token) {
            return Promise.reject(new Error('No authentication token found. Please log in.'));
        }

        if (!boardId || !userId) {
            return Promise.reject(new Error('Board ID and User ID are required'));
        }

        console.log('Removing board access:', { boardId: boardId, userId: userId });
        
        return fetch(window.API_BASE_URL + '/board/' + boardId + '/access/' + userId, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            }
        })
        .then(function(response) {
            console.log('Remove board access response status:', response.status);
            
            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error('Authentication failed. Please log in again.');
                } else if (response.status === 403) {
                    throw new Error('You do not have permission to remove users from this board.');
                } else if (response.status === 404) {
                    throw new Error('Board access not found.');
                } else {
                    throw new Error('Failed to remove board access. Status: ' + response.status);
                }
            }
            return response.json();
        })
        .then(function(data) {
            console.log('Board access removed successfully:', data);
            return data;
        })
        .catch(function(error) {
            console.error('Error in removeBoardAccess:', error);
            throw error;
        });
    };

    // Existing methods remain the same...
    BoardList.prototype.createBoard = function(boardName) {
        var token = this.storage.get('authToken');
        if (!token) {
            return Promise.reject(new Error('No authentication token found. Please log in.'));
        }

        if (!boardName || boardName.trim() === '') {
            return Promise.reject(new Error('Board name cannot be empty'));
        }

        console.log('Creating new board:', boardName);
        
        return fetch(window.API_BASE_URL + '/board', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify({
                name: boardName.trim()
            })
        })
        .then(function(response) {
            console.log('Create board response status:', response.status);
            
            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error('Authentication failed. Please log in again.');
                } else if (response.status === 422) {
                    throw new Error('Invalid board name. Please try a different name.');
                } else {
                    throw new Error('Failed to create board. Status: ' + response.status);
                }
            }
            return response.json();
        })
        .then(function(data) {
            console.log('Board created successfully:', data);
            
            if (data && data.id) {
                this.boards.push(data);
                this.setCurrentBoardId(data.id);
            }
            return data;
        }.bind(this))
        .catch(function(error) {
            console.error('Error in createBoard:', error);
            throw error;
        });
    };

    BoardList.prototype.deleteBoard = function(boardId) {
        var token = this.storage.get('authToken');
        if (!token) {
            return Promise.reject(new Error('No authentication token found. Please log in.'));
        }

        if (!boardId) {
            return Promise.reject(new Error('Board ID is required'));
        }

        console.log('Deleting board:', boardId);
        
        return fetch(window.API_BASE_URL + '/board/' + boardId, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            }
        })
        .then(function(response) {
            console.log('Delete board response status:', response.status);
            
            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error('Authentication failed. Please log in again.');
                } else if (response.status === 404) {
                    throw new Error('Board not found. It may have been already deleted.');
                } else {
                    throw new Error('Failed to delete board. Status: ' + response.status);
                }
            }
            return response.json();
        })
        .then(function(data) {
            console.log('Board deleted successfully:', data);
            
            this.boards = this.boards.filter(function(board) {
                return board.id != boardId;
            });
            
            if (this.currentBoardId == boardId) {
                this.clearCurrentBoardId();
            }
            
            return data;
        }.bind(this))
        .catch(function(error) {
            console.error('Error in deleteBoard:', error);
            throw error;
        });
    };

    BoardList.prototype.setCurrentBoardId = function(boardId) {
        this.currentBoardId = boardId;
        this.storage.set('currentBoardId', boardId);
        console.log('Current board set to:', boardId);
        return this;
    };

    BoardList.prototype.getCurrentBoardId = function() {
        return this.currentBoardId;
    };

    BoardList.prototype.clearCurrentBoardId = function() {
        this.currentBoardId = null;
        this.storage.remove('currentBoardId');
        console.log('Current board cleared');
        return this;
    };

    BoardList.prototype.getBoards = function() {
        return this.boards;
    };

    BoardList.prototype.getBoardById = function(boardId) {
        return this.boards.find(function(board) {
            return board.id == boardId;
        });
    };

    BoardList.prototype.getBoardName = function(boardId) {
        var board = this.getBoardById(boardId);
        return board ? board.name : 'Unknown Board';
    };

    BoardList.prototype.getToken = function() {
        return this.storage.get('authToken');
    };

    BoardList.prototype.validateBoardName = function(boardName) {
        if (!boardName || boardName.trim() === '') {
            return 'Board name cannot be empty';
        }
        if (boardName.length > 255) {
            return 'Board name is too long (max 255 characters)';
        }
        return null;
    };

    BoardList.prototype.validatePermission = function(permission) {
        var validPermissions = ['view', 'edit', 'admin'];
        if (!validPermissions.includes(permission)) {
            return 'Invalid permission. Must be one of: ' + validPermissions.join(', ');
        }
        return null;
    };

    return BoardList;
})();