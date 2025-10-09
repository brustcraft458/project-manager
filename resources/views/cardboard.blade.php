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
</head>
<body>
    <div class="container">
        <header>
            <h1>Project Plan</h1>
        </header>
        
        <div class="board-controls">
            <button class="add-card-btn" id="addCardBtn">Add Card</button>
        </div>
        
        <div class="board" id="board">
            <!-- Board will be rendered entirely by BoardView -->
        </div>
    </div>

    <!-- Modal for creating/editing cards -->
    <div class="modal" id="cardModal">
        <div class="modal-content">
            <h2 id="modalTitle">Add New Card</h2>
            <input type="text" class="modal-input" id="cardTitleInput" placeholder="Enter card title">
            <div class="modal-buttons">
                <button class="modal-btn modal-btn-secondary" id="cancelCardBtn">Cancel</button>
                <button class="modal-btn modal-btn-primary" id="saveCardBtn">Save</button>
            </div>
        </div>
    </div>

    <!-- Scripts -->
    <script> var API_BASE_URL = "{{url('/api')}}"; </script>
    <script src="{{ url('js/utils/Storage.js') }}"></script>
    <script src="{{ url('js/models/Auth.js') }}"></script>
    <script src="{{ url('js/models/Board.js') }}"></script>
    <script src="{{ url('js/models/Card.js') }}"></script>
    <script src="{{ url('js/models/Item.js') }}"></script>
    <script src="{{ url('js/views/HeaderView.js') }}"></script>
    <script src="{{ url('js/views/AuthView.js') }}"></script>
    <script src="{{ url('js/views/BoardView.js') }}"></script>
    <script src="{{ url('js/views/CardView.js') }}"></script>
    <script src="{{ url('js/views/ItemView.js') }}"></script>
    <script src="{{ url('js/utils/DragDrop.js') }}"></script>
    <script src="{{ url('js/utils/ItemDragDrop.js') }}"></script>
    <script src="{{ url('js/controllers/AuthController.js') }}"></script>
    <script src="{{ url('js/controllers/BoardController.js') }}"></script>
    <script>
        // Initialize the application when the DOM is loaded
        document.addEventListener('DOMContentLoaded', function() {
            var authController = new AuthController();
            authController.init();
            
            var boardController = new BoardController();
            boardController.init('{{ $board_id }}');
        });
    </script>
</body>
</html>