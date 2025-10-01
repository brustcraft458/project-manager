// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    var authController = new AuthController();
    authController.init();

    initializeBoard();

    function initializeBoard() {
        var boardController = new BoardController();
        boardController.init();
    }
});