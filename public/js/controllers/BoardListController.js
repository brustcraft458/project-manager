var BoardListController = (function() {
    'use strict';
    
    function BoardListController(model, view) {
        this.model = model || new BoardList();
        this.view = view || new BoardListView();
        this.dataTable = null;
        this.isLoading = false;
    }

    BoardListController.prototype.init = function() {
        console.log('Initializing BoardListController...');
        
        this.setupEventListeners();
        this.loadBoards();
    };

    BoardListController.prototype.setupEventListeners = function() {
        var self = this;

        // Create board button
        var createBoardBtn = document.getElementById('createBoardBtn');
        if (createBoardBtn) {
            createBoardBtn.addEventListener('click', function() {
                self.handleCreateBoardButtonClick();
            });
        }

        // Save board button
        var saveBoardBtn = document.getElementById('saveBoardBtn');
        if (saveBoardBtn) {
            saveBoardBtn.addEventListener('click', function() {
                self.handleSaveBoardButtonClick();
            });
        }

        // Cancel board button
        var cancelBoardBtn = document.getElementById('cancelBoardBtn');
        if (cancelBoardBtn) {
            cancelBoardBtn.addEventListener('click', function() {
                self.handleCancelBoardButtonClick();
            });
        }

        // Modal backdrop click
        var createBoardModal = document.getElementById('createBoardModal');
        if (createBoardModal) {
            createBoardModal.addEventListener('click', function(e) {
                if (e.target === this) {
                    self.handleCancelBoardButtonClick();
                }
            });
        }

        // Enter key in board name input
        var boardNameInput = document.getElementById('boardNameInput');
        if (boardNameInput) {
            boardNameInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    self.handleSaveBoardButtonClick();
                }
            });
        }

        // Event delegation for action buttons
        document.addEventListener('click', function(e) {
            var target = e.target;
            
            // Open board button
            if (target.classList.contains('btn-open') || target.closest('.btn-open')) {
                var button = target.classList.contains('btn-open') ? target : target.closest('.btn-open');
                var boardId = button.getAttribute('data-board-id');
                self.handleOpenBoardButtonClick(boardId);
            }
            
            // Delete board button
            if (target.classList.contains('btn-delete') || target.closest('.btn-delete')) {
                var button = target.classList.contains('btn-delete') ? target : target.closest('.btn-delete');
                var boardId = button.getAttribute('data-board-id');
                self.handleDeleteBoardButtonClick(boardId);
            }
        });

        // Window beforeunload - clean up
        window.addEventListener('beforeunload', function() {
            self.cleanup();
        });
    };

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
    };

    BoardListController.prototype.isInitialized = function() {
        return this.dataTable !== null && this.model !== null && this.view !== null;
    };

    return BoardListController;
})();