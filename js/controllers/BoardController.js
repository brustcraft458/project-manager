var BoardController = (function() {
    'use strict';
    
    function BoardController() {
        this.model = new Board();
        this.view = new BoardView();
        this.cardControllers = {}; // Object to store card controllers
        this.dragDrop = new DragDrop();
        this.currentCard = null;
    }

    BoardController.prototype.init = function() {
        this.model.loadFromStorage();
        this.view.render(this.model.columns);
        this.setupEventListeners();
        this.setupCardControllers();
        this.dragDrop.init(this);
    };

    BoardController.prototype.setupEventListeners = function() {
        var self = this;
        
        // Add card button
        document.getElementById('addCardBtn').addEventListener('click', function() {
            self.openCardModal();
        });

        // Card modal buttons
        document.getElementById('cancelCardBtn').addEventListener('click', function() {
            self.closeCardModal();
        });

        document.getElementById('saveCardBtn').addEventListener('click', function() {
            self.saveCard();
        });

        // Close modal when clicking outside
        document.getElementById('cardModal').addEventListener('click', function(e) {
            if (e.target === e.currentTarget) {
                self.closeCardModal();
            }
        });
    };

    BoardController.prototype.setupCardControllers = function() {
        var self = this;
        
        // Clear existing card controllers
        this.cardControllers = {};
        
        // Initialize card controllers for existing cards
        Object.keys(this.model.columns).forEach(function(columnId) {
            self.model.columns[columnId].forEach(function(card) {
                // Ensure card is a Card instance
                if (!(card instanceof Card)) {
                    card = self.model.createCardFromData(card);
                }
                self.createCardController(card, columnId);
            });
        });
    };

    BoardController.prototype.createCardController = function(card, columnId) {
        var cardController = new CardController(card, columnId, this);
        this.cardControllers[card.id] = cardController;
        return cardController;
    };

    BoardController.prototype.openCardModal = function(card) {
        this.currentCard = card;
        var modalTitle = document.getElementById('modalTitle');
        var cardTitleInput = document.getElementById('cardTitleInput');

        if (card) {
            modalTitle.textContent = 'Edit Card';
            cardTitleInput.value = card.title;
        } else {
            modalTitle.textContent = 'Add New Card';
            cardTitleInput.value = '';
        }

        document.getElementById('cardModal').style.display = 'flex';
        cardTitleInput.focus();
    };

    BoardController.prototype.closeCardModal = function() {
        document.getElementById('cardModal').style.display = 'none';
        this.currentCard = null;
    };

    BoardController.prototype.saveCard = function() {
        var title = document.getElementById('cardTitleInput').value.trim();
        if (!title) return;

        if (this.currentCard) {
            // Editing existing card
            this.model.updateCard(this.currentCard.columnId, this.currentCard.id, { title: title });
            var cardController = this.cardControllers[this.currentCard.id];
            if (cardController) {
                cardController.updateCardTitle(title);
                // Refresh the card view to ensure all changes are visible
                cardController.refreshCardView();
            }
        } else {
            // Creating new card
            var newCard = Card.create(title);
            this.model.addCard('pending', newCard);
            this.createCardController(newCard, 'pending');
            
            // Refresh the board view to show the new card
            this.refreshBoardView();
        }

        this.closeCardModal();
    };

    // New method to refresh the entire board view
    BoardController.prototype.refreshBoardView = function() {
        this.view.render(this.model.columns);
        this.setupCardControllers();
        this.dragDrop.init(this);
    };

    BoardController.prototype.moveCard = function(cardId, fromColumn, toColumn) {
        this.model.moveCard(cardId, fromColumn, toColumn);
        
        // Update the card controller's column
        var cardController = this.cardControllers[cardId];
        if (cardController) {
            cardController.updateColumn(toColumn);
        }
        
        // Refresh the board to show the card in the new column
        this.refreshBoardView();
    };

    BoardController.prototype.deleteCard = function(cardId, columnId) {
        if (confirm('Are you sure you want to delete this card?')) {
            this.model.deleteCard(columnId, cardId);
            delete this.cardControllers[cardId];
            this.refreshBoardView();
        }
    };

    // Method to handle item updates from card controllers
    BoardController.prototype.handleItemUpdate = function(cardId, columnId) {
        this.model.saveToStorage();
        // The card controller will handle refreshing its own view
    };

    return BoardController;
})();