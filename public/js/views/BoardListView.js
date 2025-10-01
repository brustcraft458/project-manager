var BoardListView = (function() {
    'use strict';
    
    function BoardListView() {}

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
                // Fixed: Use boards from closure instead of undefined json parameter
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
                <button class="modal-btn modal-btn-danger btn-delete" data-board-id="${boardId}" title="Delete this board">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        `;
    };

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

    BoardListView.prototype.showEmptyState = function() {
        // DataTable automatically shows empty state
    };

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

    BoardListView.prototype.showSuccessMessage = function(message) {
        // Replace with toast notification in production
        console.log('Success:', message);
        //alert(message);
    };

    BoardListView.prototype.showErrorMessage = function(message) {
        // Replace with toast notification in production
        console.error('Error:', message);
        //alert('Error: ' + message);
    };

    BoardListView.prototype.confirmDelete = function(boardName) {
        return confirm('Are you sure you want to delete the board "' + boardName + '"? This action cannot be undone.');
    };

    return BoardListView;
})();