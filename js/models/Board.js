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

    // Load data from localStorage and convert to Card instances
    Board.prototype.loadFromStorage = function() {
        var savedData = this.storage.getJSON('kanbanBoard');
        if (savedData) {
            // Convert plain objects to Card instances
            var self = this;
            Object.keys(savedData).forEach(function(columnId) {
                if (self.columns.hasOwnProperty(columnId)) {
                    self.columns[columnId] = savedData[columnId].map(function(cardData) {
                        return self.createCardFromData(cardData);
                    });
                }
            });
        }
        return this;
    };

    // Convert plain object to Card instance
    Board.prototype.createCardFromData = function(cardData) {
        var card = new Card(cardData.id, cardData.title, cardData.items || []);
        return card;
    };

    // Save data to localStorage
    Board.prototype.saveToStorage = function() {
        this.storage.setJSON('kanbanBoard', this.columns);
        return this;
    };

    // Get all cards from a column
    Board.prototype.getCards = function(columnId) {
        return this.columns[columnId] || [];
    };

    // Add a card to a column
    Board.prototype.addCard = function(columnId, card) {
        if (this.columns[columnId]) {
            this.columns[columnId].push(card);
            this.saveToStorage();
        }
        return this;
    };

    // Update a card
    Board.prototype.updateCard = function(columnId, cardId, updatedCard) {
        var column = this.columns[columnId];
        if (column) {
            var index = column.findIndex(function(card) {
                return card.id === cardId;
            });
            if (index !== -1) {
                // Merge the updated properties
                for (var key in updatedCard) {
                    if (updatedCard.hasOwnProperty(key)) {
                        column[index][key] = updatedCard[key];
                    }
                }
                this.saveToStorage();
            }
        }
        return this;
    };

    // Delete a card from a column
    Board.prototype.deleteCard = function(columnId, cardId) {
        var column = this.columns[columnId];
        if (column) {
            this.columns[columnId] = column.filter(function(card) {
                return card.id !== cardId;
            });
            this.saveToStorage();
        }
        return this;
    };
    
    // Move a card between columns
    Board.prototype.moveCard = function(cardId, fromColumn, toColumn) {
        // Check if both source and target columns exist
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
        this.saveToStorage();

        return this;
    };

    // Export data (for backup/download)
    Board.prototype.exportData = function() {
        return JSON.stringify(this.columns, null, 2);
    };

    // Import data (from backup/upload)
    Board.prototype.importData = function(jsonData) {
        try {
            var data = JSON.parse(jsonData);
            if (data.pending !== undefined && data.ongoing !== undefined && data.finished !== undefined) {
                this.columns = data;
                this.saveToStorage();
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    };

    return Board;
})();