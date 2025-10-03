var BoardController = (function() {
    'use strict';
    
    function BoardController() {
        this.model = new Board();
        this.view = new BoardView();
        this.dragDrop = new DragDrop();
        this.itemDragDrop = new ItemDragDrop();
        this.currentCard = null;
        this.editingItem = null;
        this.syncInterval = null;
    }

    BoardController.prototype.init = function() {
        // Store board_id in storage if available from global variable
        if (typeof BOARD_ID !== 'undefined') {
            this.model.storage.set('board_id', BOARD_ID);
        }
        
        this.model.loadFromStorage();
        this.renderBoard();
        this.setupEventListeners();
        this.dragDrop.init(this);
        this.itemDragDrop.init(this);
        
        // Start periodic sync
        this.startPeriodicSync();
    };

    BoardController.prototype.startPeriodicSync = function() {
        var self = this;
        this.syncInterval = setInterval(function() {
            self.syncBoardFromServer();
        }, 5000); // Every 5 seconds
    };

    BoardController.prototype.stopPeriodicSync = function() {
        if (this.syncInterval) {
            clearInterval(this.syncInterval);
            this.syncInterval = null;
        }
    };

    BoardController.prototype.syncBoardToServer = function() {
        var self = this;
        this.model.syncToServer()
            .catch(function(error) {
                console.error('Failed to sync to server:', error);
            });
    };

    BoardController.prototype.syncBoardFromServer = function() {
        var self = this;
        this.model.syncFromServer()
            .then(function(serverData) {
                if (serverData) {
                    var dataChanged = self.model.updateFromServerData(serverData);
                    if (dataChanged) {
                        self.renderBoard();
                        console.log('Board updated from server with new data');
                    }
                }
            })
            .catch(function(error) {
                console.error('Failed to sync from server:', error);
            });
    };

    BoardController.prototype.renderBoard = function() {
        this.view.render(this.model.columns);
    };

    BoardController.prototype.setupEventListeners = function() {
        var self = this;
        
        // Add card button - only show if user is logged in
        var addCardBtn = document.getElementById('addCardBtn');
        if (addCardBtn) {
            addCardBtn.addEventListener('click', function() {
                self.openCardModal();
            });
        }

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

        // Event delegation for board interactions
        document.getElementById('board').addEventListener('click', function(e) {
            self.handleBoardClick(e);
        });

        document.getElementById('board').addEventListener('change', function(e) {
            self.handleBoardChange(e);
        });
    };

    BoardController.prototype.handleBoardClick = function(e) {
        var target = e.target;
        var cardElement, cardId, columnId, card;

        // Edit card button
        if (target.classList.contains('edit-card-btn')) {
            cardElement = target.closest('.card');
            cardId = cardElement.getAttribute('data-card-id');
            columnId = cardElement.closest('.column').getAttribute('data-column');
            card = this.findCard(cardId, columnId);
            if (card) {
                this.openCardModal({
                    id: cardId,
                    title: card.title,
                    columnId: columnId
                });
            }
        }

        // Delete card button
        else if (target.classList.contains('delete-card-btn')) {
            cardElement = target.closest('.card');
            cardId = cardElement.getAttribute('data-card-id');
            columnId = cardElement.closest('.column').getAttribute('data-column');
            this.deleteCard(cardId, columnId);
        }

        // Add item placeholder
        else if (target.classList.contains('add-item-placeholder')) {
            cardElement = target.closest('.card');
            var form = cardElement.querySelector('.add-item-form');
            var placeholder = cardElement.querySelector('.add-item-placeholder');
            placeholder.style.display = 'none';
            form.style.display = 'block';
            var firstInput = form.querySelector('input, textarea, select');
            if (firstInput) firstInput.focus();
        }

        // Add item buttons
        else if (target.classList.contains('add-item-btn')) {
            var form = target.closest('.add-item-form');
            this.saveNewItem(form);
        }

        else if (target.classList.contains('cancel-item-btn')) {
            var form = target.closest('.add-item-form');
            var placeholder = form.closest('.card').querySelector('.add-item-placeholder');
            form.style.display = 'none';
            placeholder.style.display = 'block';
            this.resetItemForm(form);
        }

        // Add checklist item button
        else if (target.classList.contains('add-checklist-item-btn')) {
            var container = target.previousElementSibling;
            var itemCount = container.children.length;
            var newItem = document.createElement('div');
            newItem.className = 'checklist-item-input';
            newItem.innerHTML = '<input type="text" placeholder="Task ' + (itemCount + 1) + '">' +
                              '<button type="button" class="remove-checklist-item">❌</button>';
            container.appendChild(newItem);
        }

        // Remove checklist item button
        else if (target.classList.contains('remove-checklist-item')) {
            target.parentElement.remove();
        }

        // Edit item button
        else if (target.classList.contains('edit-item-btn')) {
            var itemElement = target.closest('.item');
            this.openItemEditForm(itemElement);
        }

        // Delete item button
        else if (target.classList.contains('delete-item-btn')) {
            var itemElement = target.closest('.item');
            this.deleteItem(itemElement);
        }

        // Save item edit button
        else if (target.classList.contains('save-item-btn')) {
            var itemElement = target.closest('.item');
            this.saveItemEdit(itemElement);
        }

        // Cancel item edit button
        else if (target.classList.contains('cancel-edit-item-btn')) {
            var itemElement = target.closest('.item');
            this.closeItemEditForm(itemElement);
        }
    };

    BoardController.prototype.handleBoardChange = function(e) {
        var target = e.target;

        // Item type selector change
        if (target.classList.contains('item-type-selector')) {
            this.updateItemFormFields(target);
        }

        // Checklist checkbox change
        if (target.classList.contains('checklist-checkbox')) {
            this.toggleChecklistTask(target);
        }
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
        } else {
            // Creating new card
            var newCard = Card.create(title);
            this.model.addCard('pending', newCard);
        }

        this.closeCardModal();
        this.renderBoard();
        this.syncBoardToServer(); // Sync to server after change
    };

    BoardController.prototype.deleteCard = function(cardId, columnId) {
        if (confirm('Are you sure you want to delete this card?')) {
            this.model.deleteCard(columnId, cardId);
            this.renderBoard();
            this.syncBoardToServer(); // Sync to server after change
        }
    };

    BoardController.prototype.moveCard = function(cardId, fromColumn, toColumn) {
        this.model.moveCard(cardId, fromColumn, toColumn);
        this.renderBoard();
        this.syncBoardToServer(); // Sync to server after change
    };

    BoardController.prototype.updateItemFormFields = function(selectElement) {
        var type = selectElement.value;
        var formFields = selectElement.parentElement.querySelector('.item-form-fields');
        var fieldsHTML = '';
        
        switch (type) {
            case 'text':
                fieldsHTML = '<input type="text" class="item-input" placeholder="Enter text">';
                break;
            case 'description':
                fieldsHTML = '<textarea class="item-textarea" placeholder="Description"></textarea>';
                break;
            case 'attachment':
                fieldsHTML = '<input type="text" class="item-input" placeholder="File name">' +
                           '<input type="text" class="item-input" placeholder="URL">';
                break;
            case 'checklist':
                fieldsHTML = '<input type="text" class="item-input" placeholder="Checklist title">' +
                           '<div class="checklist-items-container">' +
                               '<div class="checklist-item-input">' +
                                   '<input type="text" placeholder="Task 1">' +
                                   '<button type="button" class="remove-checklist-item">❌</button>' +
                               '</div>' +
                           '</div>' +
                           '<button type="button" class="add-checklist-item-btn">+ Add Task</button>';
                break;
        }
        
        formFields.innerHTML = fieldsHTML;
    };

    BoardController.prototype.resetItemForm = function(form) {
        var typeSelector = form.querySelector('.item-type-selector');
        typeSelector.value = 'text';
        this.updateItemFormFields(typeSelector);
    };

    BoardController.prototype.saveNewItem = function(form) {
        var cardElement = form.closest('.card');
        var cardId = cardElement.getAttribute('data-card-id');
        var columnId = cardElement.closest('.column').getAttribute('data-column');
        var type = form.querySelector('.item-type-selector').value;
        var formFields = form.querySelector('.item-form-fields');
        
        var itemData = {};
        var isValid = true;
        
        switch (type) {
            case 'text':
                var text = formFields.querySelector('input').value.trim();
                if (!text) isValid = false;
                itemData = { text: text };
                break;
            case 'description':
                var description = formFields.querySelector('textarea').value.trim();
                if (!description) isValid = false;
                itemData = { description: description };
                break;
            case 'attachment':
                var name = formFields.querySelector('input:first-of-type').value.trim();
                var url = formFields.querySelector('input:last-of-type').value.trim();
                if (!name || !url) isValid = false;
                itemData = { name: name, url: url };
                break;
            case 'checklist':
                var checklistTitle = formFields.querySelector('input:first-of-type').value.trim();
                if (!checklistTitle) isValid = false;
                
                var taskInputs = formFields.querySelectorAll('.checklist-item-input input');
                var tasks = [];
                taskInputs.forEach(function(input) {
                    var text = input.value.trim();
                    if (text) {
                        tasks.push(text);
                    }
                });
                
                if (tasks.length === 0) isValid = false;
                itemData = { title: checklistTitle, tasks: tasks };
                break;
        }
        
        if (!isValid) return;
        
        this.addItemToCard(cardId, columnId, type, itemData);
        
        // Reset form
        form.style.display = 'none';
        form.closest('.card').querySelector('.add-item-placeholder').style.display = 'block';
        this.resetItemForm(form);
    };

    BoardController.prototype.addItemToCard = function(cardId, columnId, type, data) {
        var card = this.findCard(cardId, columnId);
        if (!card) return;
        
        var newItem;
        switch (type) {
            case 'text':
                newItem = Item.createText(data.text);
                break;
            case 'description':
                newItem = Item.createDescription(data.description);
                break;
            case 'attachment':
                newItem = Item.createAttachment(data.name, data.url);
                break;
            case 'checklist':
                newItem = Item.createChecklist(data.title, data.tasks);
                break;
        }
        
        card.addItem(newItem);
        this.model.saveToStorage();
        this.renderBoard();
        this.syncBoardToServer(); // Sync to server after change
    };

    BoardController.prototype.openItemEditForm = function(itemElement) {
        var contentElement = itemElement.querySelector('.item-content');
        var editForm = itemElement.querySelector('.edit-item-form');
        
        if (contentElement && editForm) {
            contentElement.style.display = 'none';
            editForm.style.display = 'block';
        }
    };

    BoardController.prototype.closeItemEditForm = function(itemElement) {
        var contentElement = itemElement.querySelector('.item-content');
        var editForm = itemElement.querySelector('.edit-item-form');

        if (contentElement && editForm) {
            contentElement.style.display = 'block';
            editForm.style.display = 'none';
        }
    };

    BoardController.prototype.saveItemEdit = function(itemElement) {
        var itemId = itemElement.getAttribute('data-item-id');
        var cardElement = itemElement.closest('.card');
        var cardId = cardElement.getAttribute('data-card-id');
        var columnId = cardElement.closest('.column').getAttribute('data-column');
        
        var card = this.findCard(cardId, columnId);
        if (!card) return;
        
        var item = card.items.find(function(item) {
            return item.id === itemId;
        });
        if (!item) return;
        
        var editForm = itemElement.querySelector('.edit-item-form');
        
        switch (item.type) {
            case 'text':
                var textInput = editForm.querySelector('input');
                if (textInput) {
                    item.data.text = textInput.value.trim();
                }
                break;
            case 'description':
                var descriptionInput = editForm.querySelector('textarea');
                if (descriptionInput) {
                    item.data.description = descriptionInput.value.trim();
                }
                break;
            case 'attachment':
                var inputs = editForm.querySelectorAll('input');
                if (inputs.length >= 2) {
                    item.data.name = inputs[0].value.trim();
                    item.data.url = inputs[1].value.trim();
                }
                break;
            case 'checklist':
                var titleInput = editForm.querySelector('input:first-of-type');
                if (titleInput) {
                    item.data.title = titleInput.value.trim();
                }
            
                var taskInputs = editForm.querySelectorAll('.checklist-item-input input');
                var tasks = [];
            
                taskInputs.forEach(function(input, index) {
                    var text = input.value.trim();
                    if (text) {
                        var existingTask = item.data.tasks && item.data.tasks[index];
                        tasks.push({
                            id: existingTask ? existingTask.id : Date.now() + index,
                            text: text,
                            completed: existingTask ? existingTask.completed : false
                        });
                    }
                });
            
                item.data.tasks = tasks;
                break;
        }
    
        this.model.saveToStorage();
        this.renderBoard();
        this.syncBoardToServer(); // Sync to server after change
    };

    BoardController.prototype.deleteItem = function(itemElement) {
        var itemId = itemElement.getAttribute('data-item-id');
        var cardElement = itemElement.closest('.card');
        var cardId = cardElement.getAttribute('data-card-id');
        var columnId = cardElement.closest('.column').getAttribute('data-column');
        
        var card = this.findCard(cardId, columnId);
        if (!card) return;
        
        card.deleteItem(itemId);
        this.model.saveToStorage();
        this.renderBoard();
        this.syncBoardToServer(); // Sync to server after change
    };

    BoardController.prototype.toggleChecklistTask = function(checkbox) {
        var taskElement = checkbox.closest('.checklist-item');
        var taskId = taskElement.getAttribute('data-task-id');
        var itemElement = checkbox.closest('.item');
        var itemId = itemElement.getAttribute('data-item-id');
        var cardElement = itemElement.closest('.card');
        var cardId = cardElement.getAttribute('data-card-id');
        var columnId = cardElement.closest('.column').getAttribute('data-column');
        
        var card = this.findCard(cardId, columnId);
        if (!card) return;
        
        var item = card.items.find(function(item) {
            return item.id === itemId;
        });
        if (!item || item.type !== 'checklist') return;
        
        var task = item.data.tasks.find(function(task) {
            return task.id == taskId;
        });
        if (task) {
            task.completed = checkbox.checked;
            this.model.saveToStorage();
            this.renderBoard();
            this.syncBoardToServer(); // Sync to server after change
        }
    };

    BoardController.prototype.findCard = function(cardId, columnId) {
        var column = this.model.columns[columnId];
        if (!column) return null;
        
        return column.find(function(card) {
            return card.id === cardId;
        });
    };

    BoardController.prototype.reorderItems = function(cardId, newItemOrder) {
        var card = null;
        var columnId = null;
        
        for (var colId in this.model.columns) {
            var foundCard = this.model.columns[colId].find(function(card) {
                return card.id === cardId;
            });
            if (foundCard) {
                card = foundCard;
                columnId = colId;
                break;
            }
        }
        
        if (!card) return;
        
        var reorderedItems = [];
        var self = this;
        
        newItemOrder.forEach(function(itemId) {
            var item = card.items.find(function(item) {
                return item.id === itemId;
            });
            if (item) {
                reorderedItems.push(item);
            }
        });

        card.items = reorderedItems;
        this.model.saveToStorage();
        this.syncBoardToServer(); // Sync to server after change
    };

    BoardController.prototype.moveItemToCard = function(itemId, sourceCardId, targetCardId) {
        var sourceCard = null;
        var sourceColumnId = null;
        var targetCard = null;
        var targetColumnId = null;
        
        // Find source card and column
        for (var colId in this.model.columns) {
            var foundCard = this.model.columns[colId].find(function(card) {
                return card.id === sourceCardId;
            });
            if (foundCard) {
                sourceCard = foundCard;
                sourceColumnId = colId;
            }
            
            var foundTargetCard = this.model.columns[colId].find(function(card) {
                return card.id === targetCardId;
            });
            if (foundTargetCard) {
                targetCard = foundTargetCard;
                targetColumnId = colId;
            }
        }
        
        if (!sourceCard || !targetCard) return;
        
        // Find and move the item
        var itemIndex = sourceCard.items.findIndex(function(item) {
            return item.id === itemId;
        });
        
        if (itemIndex === -1) return;
        
        var item = sourceCard.items[itemIndex];
        sourceCard.items.splice(itemIndex, 1);
        targetCard.items.push(item);
        
        this.model.saveToStorage();
        this.renderBoard();
        this.syncBoardToServer(); // Sync to server after change
    };

    // Add cleanup method
    BoardController.prototype.destroy = function() {
        this.stopPeriodicSync();
    };

    return BoardController;
})();