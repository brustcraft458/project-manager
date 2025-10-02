<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Project Plan</title>
    
    <!-- CSS Files -->
    <link rel="stylesheet" href="{{ url('css/app.css') }}">
    <link rel="stylesheet" href="{{ url('css/components/board.css') }}">
    <link rel="stylesheet" href="{{ url('css/components/card.css') }}">
    <link rel="stylesheet" href="{{ url('css/components/modal.css') }}">
    <link rel="stylesheet" href="{{ url('css/components/item.css') }}">
    <link rel="stylesheet" href="{{ url('css/components/board-list.css') }}">
    <link rel="stylesheet" href="https://cdn.datatables.net/1.13.6/css/jquery.dataTables.min.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
</head>
<body>
    <div class="container">
        <header>
            <h1>Project Plan</h1>
        </header>
        
        <div class="board-controls">
            <button class="add-card-btn" id="createBoardBtn">
                <i class="fas fa-plus"></i> Create New Board
            </button>
        </div>
        
        <div class="board-table-container mb-2">
            <table id="boardsTable" class="display" style="width:100%">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Created At</th>
                        <th>Updated At</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <!-- DataTable will populate this -->
                </tbody>
            </table>
        </div>
    </div>

    <!-- Modal for creating Board-->
    <div class="modal" id="createBoardModal">
        <div class="modal-content">
            <h2 id="modalTitle">Add New Card</h2>
            <input type="text" class="modal-input" id="boardNameInput" placeholder="Enter board name">
            <div class="modal-buttons">
                <button class="modal-btn modal-btn-secondary" id="cancelBoardBtn">Cancel</button>
                <button class="modal-btn modal-btn-primary" id="saveBoardBtn">Create</button>
            </div>
        </div>
    </div>

    <!-- Main Modal for managing Board Access -->
    <div class="modal" id="boardAccessModal">
        <div class="modal-content" style="width: 90%; max-width: 1000px;">
            <h2 id="boardAccessModalTitle">Manage Board Access</h2>
            
            <!-- Current Users with Access -->
            <div class="access-section">
                <div class="section-header">
                    <h3>Users with Access</h3>
                    <button class="modal-btn modal-btn-primary" id="addUserAccessBtn">
                        <i class="fas fa-plus"></i> Add Users
                    </button>
                </div>
                <div class="table-container">
                    <table id="currentAccessTable" class="display" style="width:100%">
                        <thead>
                            <tr>
                                <th>User ID</th>
                                <th>Username</th>
                                <th>Email</th>
                                <th>Permission</th>
                                <th>Added Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <!-- Will be populated by JavaScript -->
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="modal-buttons">
                <button class="modal-btn modal-btn-secondary" id="closeBoardAccessBtn">Close</button>
            </div>
        </div>
    </div>

    <!-- Nested Modal for Adding Users -->
    <div class="modal nested-modal" id="addUsersModal">
        <div class="modal-content" style="width: 95%; max-width: 1200px;">
            <h2>Add Users to Board</h2>

            <!-- Users Table for Selection -->
            <div class="table-section">
                <div class="table-container">
                    <table id="availableUsersTable" class="display" style="width:100%">
                        <thead>
                            <tr>
                                <th>
                                    <input type="checkbox" id="selectAllUsers">
                                </th>
                                <th>User ID</th>
                                <th>Username</th>
                                <th>Email</th>
                                <th>Add With Permission</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            <!-- Will be populated by JavaScript -->
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Bulk Actions -->
            <div class="bulk-actions">
                <button class="modal-btn modal-btn-primary" id="addSelectedUsersBtn" disabled>
                    <i class="fas fa-user-plus"></i> Add Selected Users
                </button>
                <span id="selectedCount">0 users selected</span>
            </div>

            <div class="modal-buttons">
                <button class="modal-btn modal-btn-secondary" id="saveAndCloseUsersBtn">Close</button>
            </div>
        </div>
    </div>

    <!-- Scripts -->
    <script src="https://code.jquery.com/jquery-3.7.0.min.js"></script>
    <script src="https://cdn.datatables.net/1.13.6/js/jquery.dataTables.min.js"></script>
    <script src="https://cdn.datatables.net/select/1.7.0/js/dataTables.select.min.js"></script>
    <link rel="stylesheet" href="https://cdn.datatables.net/select/1.7.0/css/select.dataTables.min.css">
    <script>
        // Define configuration as window properties (minimal safe usage)
        window.API_BASE_URL = "{{ url('/api') }}";
        window.BASE_URL = "{{ url('/') }}";
    </script>
    <script src="{{ url('js/utils/Storage.js') }}"></script>
    <script src="{{ url('js/models/Auth.js') }}"></script>
    <script src="{{ url('js/models/BoardList.js') }}"></script>
    <script src="{{ url('js/views/HeaderView.js') }}"></script>
    <script src="{{ url('js/views/AuthView.js') }}"></script>
    <script src="{{ url('js/views/BoardListView.js') }}"></script>
    <script src="{{ url('js/controllers/AuthController.js') }}"></script>
    <script src="{{ url('js/controllers/BoardListController.js') }}"></script>
    <script>
        // Initialize the board list when DOM is loaded
        document.addEventListener('DOMContentLoaded', function() {
            var authController = new AuthController();
            authController.init();

            // Create instances with dependency injection
            var storage = new Storage();
            var model = new BoardList(storage);
            var view = new BoardListView();
            var boardListController = new BoardListController(model, view);
            boardListController.init();
            
            // For debugging only - remove in production
            if (typeof console !== 'undefined') {
                console.boardListController = boardListController;
            }
        });
    </script>
</body>
</html>