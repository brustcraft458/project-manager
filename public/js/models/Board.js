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

    Board.prototype.loadFromStorage = function() {
        var savedData = this.storage.getJSON('kanbanBoard');
        if (savedData) {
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

    Board.prototype.createCardFromData = function(cardData) {
        var card = new Card(cardData.id, cardData.title, cardData.items || []);
        return card;
    };

    Board.prototype.saveToStorage = function() {
        this.storage.setJSON('kanbanBoard', this.columns);
        return this;
    };

    Board.prototype.getCards = function(columnId) {
        return this.columns[columnId] || [];
    };

    Board.prototype.addCard = function(columnId, card) {
        if (this.columns[columnId]) {
            this.columns[columnId].push(card);
            this.saveToStorage();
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
                this.saveToStorage();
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
            this.saveToStorage();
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
        this.saveToStorage();

        return this;
    };

    return Board;
})();