var Board = (function() {
    'use strict';
    
    function Board() {
        this.storage = new Storage();
        this.columns = {
            pending: [],
            ongoing: [],
            finished: []
        };
    }

    Board.prototype.getAuthToken = function() {
        return this.storage.get('authToken');
    }

    // Remove all localStorage methods
    Board.prototype.loadFromStorage = function() {
        // No longer used - data comes from API
        return this;
    };

    Board.prototype.saveToStorage = function() {
        // No longer used - data goes to API
        return this;
    };

    // Keep other methods the same...
    Board.prototype.getCards = function(columnId) {
        return this.columns[columnId] || [];
    };

    Board.prototype.addCard = function(columnId, card) {
        if (this.columns[columnId]) {
            this.columns[columnId].push(card);
        }
        return this;
    };

    Board.prototype.updateCard = function(columnId, cardId, updatedCard) {
        var column = this.columns[columnId];
        if (column) {
            var index = column.findIndex(function(card) {
                return card.id === cardId;
            });
            if (index !== -1) {
                for (var key in updatedCard) {
                    if (updatedCard.hasOwnProperty(key)) {
                        column[index][key] = updatedCard[key];
                    }
                }
            }
        }
        return this;
    };

    Board.prototype.deleteCard = function(columnId, cardId) {
        var column = this.columns[columnId];
        if (column) {
            this.columns[columnId] = column.filter(function(card) {
                return card.id !== cardId;
            });
        }
        return this;
    };
    
    Board.prototype.moveCard = function(cardId, fromColumn, toColumn) {
        if (!this.columns[fromColumn] || !this.columns[toColumn]) {
            console.error('Invalid column:', fromColumn, 'or', toColumn);
            return this;
        }

        var cardIndex = this.columns[fromColumn].findIndex(function(card) {
            return card.id === cardId;
        });
        if (cardIndex === -1) return this;

        var card = this.columns[fromColumn][cardIndex];
        this.columns[fromColumn].splice(cardIndex, 1);
        this.columns[toColumn].push(card);

        return this;
    };

    return Board;
})();