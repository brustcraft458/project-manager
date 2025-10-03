var Board = (function() {
    'use strict';
    
    function Board() {
        this.storage = new Storage();
        this.columns = {
            pending: [],
            ongoing: [], 
            finished: []
        };
        this.lastBoardDataId = null;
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
        
        // Load last_board_data_id
        this.lastBoardDataId = this.storage.get('last_board_data_id');
        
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

    // Server synchronization methods
    Board.prototype.syncToServer = function() {
        var self = this;
        var token = this.storage.get('authToken');
        var boardId = this.storage.get('board_id') || (typeof BOARD_ID !== 'undefined' ? BOARD_ID : null);
        
        if (!token || !boardId) {
            console.log('User not authenticated or board ID missing, skipping server sync');
            return Promise.resolve();
        }

        return fetch(API_BASE_URL + '/board/' + boardId + '/data', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify({
                data: this.columns
            })
        })
        .then(function(response) {
            return response.json();
        })
        .then(function(data) {
            if (data.id) {
                self.lastBoardDataId = data.id;
                self.storage.set('last_board_data_id', data.id);
                console.log('Board data stored successfully on server');
            }
            return data;
        })
        .catch(function(error) {
            console.error('Error storing board data to server:', error);
            throw error;
        });
    };

    Board.prototype.syncFromServer = function() {
        var self = this;
        var token = this.storage.get('authToken');
        var boardId = this.storage.get('board_id') || (typeof BOARD_ID !== 'undefined' ? BOARD_ID : null);
        var currentId = this.lastBoardDataId;

        if (!token || !boardId) {
            console.log('User not authenticated or board ID missing, skipping server sync');
            return Promise.resolve(null);
        }

        var url = API_BASE_URL + '/board/' + boardId + '/data';
        if (currentId) {
            url += '?current_id=' + currentId;
        }

        return fetch(url, {
            method: 'GET',
            headers: {
                'Authorization': 'Bearer ' + token
            }
        })
        .then(function(response) {
            if (!response.ok) {
                throw 'Not Updated';
            }
            return response.json();
        })
        .then(function(data) {
            if (data.id && data.id !== self.lastBoardDataId && data.data) {
                // New data available
                self.lastBoardDataId = data.id;
                self.storage.set('last_board_data_id', data.id);
                return data.data; // Return the new data for the controller to handle
            }
            return null; // No new data
        })
        .catch(function(error) {
            /*console.error('Error fetching board data from server:', error);
            throw error;*/
        });
    };

    Board.prototype.updateFromServerData = function(serverData) {
        // Only update if server data is different from current data
        if (JSON.stringify(this.columns) !== JSON.stringify(serverData)) {
            var self = this;
            Object.keys(serverData).forEach(function(columnId) {
                if (self.columns.hasOwnProperty(columnId)) {
                    self.columns[columnId] = serverData[columnId].map(function(cardData) {
                        return self.createCardFromData(cardData);
                    });
                }
            });
            this.saveToStorage();
            return true; // Data was updated
        }
        return false; // Data was the same, no update needed
    };

    return Board;
})();