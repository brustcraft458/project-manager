var BoardList = (function() {
    'use strict';
    
    function BoardList(storage) {
        this.storage = storage || new Storage();
        this.boards = [];
        this.currentBoardId = this.storage.get('currentBoardId');
    }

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

    return BoardList;
})();