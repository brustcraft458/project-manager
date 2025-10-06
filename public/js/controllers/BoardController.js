var BoardController = (function() {
    'use strict';
    
    function BoardController() {
        this.model = new Board();
        this.view = new BoardView();
        this.dragDrop = new DragDrop();
        this.itemDragDrop = new ItemDragDrop();
        this.currentCard = null;
        this.editingItem = null;
        this.boardId = null; // Will be set from HTML
    }

    BoardController.prototype.init = function(boardId) {
        this.boardId = boardId;
        this.loadBoardFromAPI();
        this.setupEventListeners();
        this.dragDrop.init(this);
        this.itemDragDrop.init(this);
    };

    BoardController.prototype.loadBoardFromAPI = function() {
        var self = this;

        console.log('Loading board from API:', API_BASE_URL + '/board/' + this.boardId + '/data');

        fetch(API_BASE_URL + '/board/' + this.boardId + '/data', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + this.getAuthToken()
            }
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok: ' + response.statusText);
            }
            return response.json();
        })
        .then(data => {
            console.log('Board data loaded:', data);
            // Convert plain objects to Card instances
            self.hydrateBoardData(data);
            self.renderBoard();
        })
        .catch(error => {
            console.error('Error loading board:', error);
            alert('Failed to load board data: ' + error.message);
        });
    };

    BoardController.prototype.hydrateBoardData = function(data) {
        var self = this;
        this.model.columns = {};

        console.log('Hydrating board data:', data);

        // Iterate through each column in the data
        Object.keys(data).forEach(function(columnId) {
            self.model.columns[columnId] = data[columnId].map(function(cardData) {
                console.log('Processing card data:', cardData);
                // Ensure ID is treated consistently (as string)
                var cardId = cardData.id != null ? cardData.id.toString() : Date.now().toString();
                var card = new Card(cardId, cardData.title, cardData.items || []);
                console.log('Created card:', card);
                return card;
            });
        });
    };

    BoardController.prototype.saveCardToAPI = function(cardData, isNew = false) {
        var self = this;
        var url = API_BASE_URL + '/board/' + this.boardId + '/card';
        var method = 'POST';

        if (!isNew) {
            url += '/' + cardData.id;
            method = 'PUT';
        }

        // Prepare the data for API
        var apiData = {
            title: cardData.title,
            column_id: cardData.column_id
        };

        // Only include items if they exist
        if (cardData.items) {
            apiData.items = cardData.items;
        }

        // Include position for new cards
        if (isNew && cardData.position !== undefined) {
            apiData.position = cardData.position;
        }

        console.log('Making API call:', {
            method: method,
            url: url,
            data: apiData,
            isNew: isNew
        });

        return fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + this.getAuthToken()
            },
            body: JSON.stringify(apiData)
        })
        .then(response => {
            console.log('API response status:', response.status);
            if (!response.ok) {
                throw new Error('Network response was not ok: ' + response.statusText);
            }
            return response.json();
        })
        .then(data => {
            console.log('API response data:', data);
            if (data.success) {
                console.log('Card saved successfully, reloading board...');
                // Reload board to get latest state from server
                self.loadBoardFromAPI();
            } else {
                console.error('API returned error:', data);
                throw new Error(data.message || 'Failed to save card');
            }
            return data;
        })
        .catch(error => {
            console.error('Error in saveCardToAPI:', error);
            throw error;
        });
    };

    BoardController.prototype.deleteCardFromAPI = function(cardId) {
        var self = this;
        
        return fetch(API_BASE_URL + '/board/' + this.boardId + '/card/' + cardId, {
            method: 'DELETE',
            headers: {
                'Authorization': 'Bearer ' + this.getAuthToken()
            }
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                self.loadBoardFromAPI();
            }
            return data;
        });
    };

    BoardController.prototype.moveCardToAPI = function(cardId, fromColumn, toColumn) {
        var self = this;
        
        return fetch(API_BASE_URL + '/board/' + this.boardId + '/card/' + cardId + '/move', {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + this.getAuthToken()
            },
            body: JSON.stringify({
                new_column: toColumn
            })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                self.loadBoardFromAPI();
            }
            return data;
        });
    };

    // Modified existing methods to use API
    BoardController.prototype.saveCard = function() {
        var self = this;
        var title = document.getElementById('cardTitleInput').value.trim();
        if (!title) return;

        var cardData = {
            title: title,
            column_id: this.currentCard ? this.currentCard.columnId : 'pending'
        };

        if (this.currentCard) {
            cardData.id = this.currentCard.id;
        }

        this.saveCardToAPI(cardData, !this.currentCard)
            .then(() => {
                self.closeCardModal();
            })
            .catch(error => {
                console.error('Error saving card:', error);
                alert('Failed to save card. Please try again.');
            });
    };

    BoardController.prototype.deleteCard = function(cardId, columnId) {
        var self = this;
        
        if (confirm('Are you sure you want to delete this card?')) {
            this.deleteCardFromAPI(cardId)
                .catch(error => {
                    console.error('Error deleting card:', error);
                    alert('Failed to delete card. Please try again.');
                });
        }
    };

    BoardController.prototype.moveCard = function(cardId, fromColumn, toColumn) {
        this.moveCardToAPI(cardId, fromColumn, toColumn)
            .catch(error => {
                console.error('Error moving card:', error);
                alert('Failed to move card. Please try again.');
                // Reload to sync with server state
                this.loadBoardFromAPI();
            });
    };

    BoardController.prototype.getAuthToken = function() {
        // Get token from meta tag or global variable
        return this.model.getAuthToken();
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
        var cardElement, cardId, columnId, card, itemElement;

        // Edit card button
        if (target.classList.contains('edit-card-btn')) {
            cardElement = target.closest('.card');
            if (!cardElement) return;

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
            if (!cardElement) return;

            cardId = cardElement.getAttribute('data-card-id');
            columnId = cardElement.closest('.column').getAttribute('data-column');
            this.deleteCard(cardId, columnId);
        }

        // Add item placeholder
        else if (target.classList.contains('add-item-placeholder')) {
            cardElement = target.closest('.card');
            if (!cardElement) return;

            var form = cardElement.querySelector('.add-item-form');
            var placeholder = cardElement.querySelector('.add-item-placeholder');
            if (form && placeholder) {
                placeholder.style.display = 'none';
                form.style.display = 'block';
                var firstInput = form.querySelector('input, textarea, select');
                if (firstInput) firstInput.focus();
            }
        }

        // Add item buttons
        else if (target.classList.contains('add-item-btn')) {
            var form = target.closest('.add-item-form');
            if (form) {
                this.saveNewItem(form);
            }
        }

        else if (target.classList.contains('cancel-item-btn')) {
            var form = target.closest('.add-item-form');
            if (!form) return;

            var placeholder = form.closest('.card').querySelector('.add-item-placeholder');
            if (form && placeholder) {
                form.style.display = 'none';
                placeholder.style.display = 'block';
                this.resetItemForm(form);
            }
        }

        // Add checklist item button
        else if (target.classList.contains('add-checklist-item-btn')) {
            var container = target.previousElementSibling;
            if (container) {
                var itemCount = container.children.length;
                var newItem = document.createElement('div');
                newItem.className = 'checklist-item-input';
                newItem.innerHTML = '<input type="text" placeholder="Task ' + (itemCount + 1) + '">' +
                                  '<button type="button" class="remove-checklist-item">❌</button>';
                container.appendChild(newItem);
            }
        }

        // Remove checklist item button
        else if (target.classList.contains('remove-checklist-item')) {
            var itemInput = target.closest('.checklist-item-input');
            if (itemInput) {
                itemInput.remove();
            }
        }

        // Edit item button - FIXED with better element finding
        else if (target.classList.contains('edit-item-btn')) {
            itemElement = target.closest('.item');
            if (itemElement) {
                this.openItemEditForm(itemElement);
            } else {
                console.warn('Edit item button clicked but no .item parent found');
            }
        }

        // Delete item button - FIXED with better element finding
        else if (target.classList.contains('delete-item-btn')) {
            itemElement = target.closest('.item');
            if (itemElement) {
                this.deleteItem(itemElement);
            } else {
                console.warn('Delete item button clicked but no .item parent found');
            }
        }

        // Save item edit button - FIXED with better element finding
        else if (target.classList.contains('save-item-btn')) {
            itemElement = target.closest('.item');
            if (itemElement) {
                this.saveItemEdit(itemElement);
            } else {
                console.warn('Save item button clicked but no .item parent found');
            }
        }

        // Cancel item edit button - FIXED with better element finding
        else if (target.classList.contains('cancel-edit-item-btn')) {
            itemElement = target.closest('.item');
            if (itemElement) {
                this.closeItemEditForm(itemElement);
            } else {
                console.warn('Cancel edit item button clicked but no .item parent found');
            }
        }
    };

    BoardController.prototype.handleBoardChange = function(e) {
        var target = e.target;
        console.log('Board change event:', target, 'class:', target.classList);

        // Item type selector change
        if (target.classList.contains('item-type-selector')) {
            this.updateItemFormFields(target);
        }

        // Checklist checkbox change
        if (target.classList.contains('checklist-checkbox')) {
            console.log('Checklist checkbox changed:', target.checked);
            this.toggleChecklistTask(target);
        }
    };

    BoardController.prototype.toggleChecklistTask = function(checkbox) {
        console.log('Toggle checklist task called:', checkbox);
        
        if (!checkbox) {
            console.error('Checkbox element is null');
            return;
        }

        var checklistItem = checkbox.closest('.checklist-item');
        if (!checklistItem) {
            console.error('Checklist item not found for checkbox');
            return;
        }

        var taskId = checklistItem.getAttribute('data-task-id');
        var itemElement = checklistItem.closest('.item');
        if (!itemElement) {
            console.error('Item element not found for checklist');
            return;
        }

        var itemId = itemElement.getAttribute('data-item-id');
        var cardElement = itemElement.closest('.card');
        if (!cardElement) {
            console.error('Card element not found for item');
            return;
        }

        var cardId = cardElement.getAttribute('data-card-id');
        var columnId = cardElement.closest('.column').getAttribute('data-column');

        var card = this.findCard(cardId, columnId);
        if (!card) {
            console.error('Card not found:', cardId);
            return;
        }

        var item = card.items.find(function(i) { return i.id === itemId; });
        if (!item || item.type !== 'checklist') {
            console.error('Checklist item not found or wrong type:', itemId);
            return;
        }

        // Find the task in the checklist
        var taskIndex = item.data.tasks.findIndex(function(task) {
            return task.id == taskId; // Use == to handle string/number comparison
        });

        if (taskIndex === -1) {
            console.error('Task not found in checklist:', taskId);
            return;
        }

        // Toggle the task completion status
        var isCompleted = checkbox.checked;
        item.data.tasks[taskIndex].completed = isCompleted;

        // Update the task text style
        var taskText = checklistItem.querySelector('.checklist-text');
        if (taskText) {
            if (isCompleted) {
                taskText.classList.add('completed');
            } else {
                taskText.classList.remove('completed');
            }
        }

        // Update the progress display
        this.updateChecklistProgress(itemElement, item);

        // Save the changes to the API
        this.saveCardToAPI({
            id: cardId,
            title: card.title,
            column_id: columnId,
            items: card.items
        }, false).catch(error => {
            console.error('Error saving checklist task toggle:', error);
            // Revert the checkbox state on error
            checkbox.checked = !isCompleted;
            if (taskText) {
                if (isCompleted) {
                    taskText.classList.remove('completed');
                } else {
                    taskText.classList.add('completed');
                }
            }
            this.updateChecklistProgress(itemElement, item);
        });
    };

    BoardController.prototype.updateChecklistProgress = function(itemElement, item) {
        if (!itemElement || !item || item.type !== 'checklist') {
            return;
        }

        var totalTasks = item.data.tasks.length;
        var completedTasks = item.data.tasks.filter(function(task) {
            return task.completed;
        }).length;

        var percentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

        var progressElement = itemElement.querySelector('.checklist-title');
        if (progressElement) {
            progressElement.textContent = 'Progress: ' + completedTasks + '/' + totalTasks + ' (' + percentage + '%)';
        }

        // Also update the card progress if needed
        var cardElement = itemElement.closest('.card');
        if (cardElement) {
            this.updateCardProgress(cardElement);
        }
    };

    BoardController.prototype.updateCardProgress = function(cardElement) {
        // This method would update the card's overall progress display
        // You can implement this if you have a progress bar on cards
        console.log('Update card progress for:', cardElement);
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
        console.log('saveNewItem called with form:', form);

        if (!form) {
            console.error('No form found!');
            return;
        }

        var cardElement = form.closest('.card');
        if (!cardElement) {
            console.error('No card element found!');
            return;
        }

        var cardId = cardElement.getAttribute('data-card-id');
        var columnElement = cardElement.closest('.column');
        var columnId = columnElement ? columnElement.getAttribute('data-column') : null;

        console.log('Card ID:', cardId, 'Column ID:', columnId, 'Column element:', columnElement);

        if (!columnId) {
            console.error('Could not find column ID!');
            // Try to get column ID from the first available column
            columnId = Object.keys(this.model.columns)[0];
            console.log('Using fallback column ID:', columnId);
        }

        var type = form.querySelector('.item-type-selector').value;
        var formFields = form.querySelector('.item-form-fields');

        console.log('Item type:', type);

        var itemData = {};
        var isValid = true;

        switch (type) {
            case 'text':
                var text = formFields.querySelector('input').value.trim();
                console.log('Text input value:', text);
                if (!text) isValid = false;
                itemData = { text: text };
                break;
            case 'description':
                var description = formFields.querySelector('textarea').value.trim();
                console.log('Description value:', description);
                if (!description) isValid = false;
                itemData = { description: description };
                break;
            case 'attachment':
                var name = formFields.querySelector('input:first-of-type').value.trim();
                var url = formFields.querySelector('input:last-of-type').value.trim();
                console.log('Attachment name:', name, 'URL:', url);
                if (!name || !url) isValid = false;
                itemData = { name: name, url: url };
                break;
            case 'checklist':
                var checklistTitle = formFields.querySelector('input:first-of-type').value.trim();
                console.log('Checklist title:', checklistTitle);
                if (!checklistTitle) isValid = false;

                var taskInputs = formFields.querySelectorAll('.checklist-item-input input');
                var tasks = [];
                taskInputs.forEach(function(input) {
                    var text = input.value.trim();
                    console.log('Checklist task:', text);
                    if (text) {
                        tasks.push(text);
                    }
                });

                if (tasks.length === 0) isValid = false;
                itemData = { title: checklistTitle, tasks: tasks };
                break;
        }

        if (!isValid) {
            console.log('Form validation failed');
            alert('Please fill in all required fields');
            return;
        }

        console.log('Calling addItemToCard with:', cardId, columnId, type, itemData);
        this.addItemToCard(cardId, columnId, type, itemData);

        // Reset form
        form.style.display = 'none';
        var placeholder = form.closest('.card').querySelector('.add-item-placeholder');
        if (placeholder) {
            placeholder.style.display = 'block';
        }
        this.resetItemForm(form);
    };

    BoardController.prototype.moveItemToCard = function(itemId, sourceCardId, targetCardId) {
        var self = this;
        
        // Find source and target cards
        var sourceCard, targetCard, sourceColumnId, targetColumnId;
        
        // Search through all columns to find the cards
        Object.keys(this.model.columns).forEach(function(columnId) {
            var column = self.model.columns[columnId];
            column.forEach(function(card) {
                if (card.id === sourceCardId) {
                    sourceCard = card;
                    sourceColumnId = columnId;
                }
                if (card.id === targetCardId) {
                    targetCard = card;
                    targetColumnId = columnId;
                }
            });
        });
        
        if (!sourceCard || !targetCard) return;
        
        // Find the item in source card
        var itemIndex = sourceCard.items.findIndex(function(item) {
            return item.id === itemId;
        });
        
        if (itemIndex === -1) return;
        
        var item = sourceCard.items[itemIndex];
        
        // Remove from source card
        sourceCard.items.splice(itemIndex, 1);
        
        // Add to target card
        targetCard.items.push(item);
        
        // Save both cards to API
        Promise.all([
            this.saveCardToAPI({
                id: sourceCardId,
                title: sourceCard.title,
                column_id: sourceColumnId,
                items: sourceCard.items
            }, false),
            this.saveCardToAPI({
                id: targetCardId,
                title: targetCard.title,
                column_id: targetColumnId,
                items: targetCard.items
            }, false)
        ]).catch(error => {
            console.error('Error moving item:', error);
            // Reload to sync with server state
            this.loadBoardFromAPI();
        });
    };

    BoardController.prototype.reorderItems = function(cardId, newItemOrder) {
        var self = this;

        // Find the card
        var card, columnId;
        Object.keys(this.model.columns).forEach(function(colId) {
            var column = self.model.columns[colId];
            var foundCard = column.find(function(c) {
                return c.id === cardId;
            });
            if (foundCard) {
                card = foundCard;
                columnId = colId;
            }
        });

        if (!card) return;

        // Reorder items based on the new order
        var reorderedItems = [];
        newItemOrder.forEach(function(itemId) {
            var item = card.items.find(function(i) {
                return i.id === itemId;
            });
            if (item) {
                reorderedItems.push(item);
            }
        });

        card.items = reorderedItems;

        // Save to API
        this.saveCardToAPI({
            id: cardId,
            title: card.title,
            column_id: columnId,
            items: card.items
        }, false).catch(error => {
            console.error('Error reordering items:', error);
            this.loadBoardFromAPI();
        });
    };

    BoardController.prototype.findCard = function(cardId, columnId) {
        console.log('Searching for card:', cardId, 'in column:', columnId, 'Type of cardId:', typeof cardId);

        var column = this.model.columns[columnId];
        if (!column) {
            console.log('Column not found:', columnId);
            return null;
        }

        var foundCard = column.find(function(card) {
            // Compare as both string and number to handle different types
            return card.id == cardId || card.id.toString() === cardId.toString();
        });

        console.log('Found card:', foundCard);
        return foundCard;
    };

    BoardController.prototype.openItemEditForm = function(itemElement) {
        if (!itemElement) {
            console.error('Item element is null in openItemEditForm');
            return;
        }

        this.editingItem = itemElement;
        var itemId = itemElement.getAttribute('data-item-id');
        var cardElement = itemElement.closest('.card');

        if (!cardElement) {
            console.error('Card element not found for item:', itemId);
            return;
        }

        var cardId = cardElement.getAttribute('data-card-id');
        var columnId = cardElement.closest('.column').getAttribute('data-column');

        var card = this.findCard(cardId, columnId);
        var item = card.items.find(function(i) { return i.id === itemId; });

        if (!item) {
            console.error('Item not found in model:', itemId);
            return;
        }

        // Hide the item content and show edit form
        var itemContent = itemElement.querySelector('.item-content');
        var editForm = itemElement.querySelector('.edit-item-form'); // CHANGED: was '.item-edit-form'

        if (!itemContent || !editForm) {
            console.error('Item content or edit form not found in item element');
            console.log('Available elements in item:', {
                itemContent: itemElement.querySelector('.item-content'),
                editForm: itemElement.querySelector('.edit-item-form'),
                allElements: itemElement.innerHTML
            });
            return;
        }

        itemContent.style.display = 'none';
        editForm.style.display = 'block';

        // Populate form with current values
        this.populateItemEditForm(editForm, item);
    };


    BoardController.prototype.populateItemEditForm = function(form, item) {
        if (!form || !item) {
            console.error('Invalid form or item in populateItemEditForm');
            return;
        }

        var input = form.querySelector('input, textarea');
        if (input) {
            if (item.type === 'text') {
                input.value = item.data.text || '';
            } else if (item.type === 'description') {
                input.value = item.data.description || '';
            } else if (item.type === 'attachment') {
                var nameInput = form.querySelector('input[placeholder*="name" i], input:first-of-type');
                var urlInput = form.querySelector('input[placeholder*="url" i], input:last-of-type');
                if (nameInput) nameInput.value = item.data.name || '';
                if (urlInput) urlInput.value = item.data.url || '';
            } else if (item.type === 'checklist') {
                var titleInput = form.querySelector('input[placeholder*="title" i], input:first-of-type');
                if (titleInput) titleInput.value = item.data.title || '';

                // Handle checklist tasks - this would need more complex UI
                console.log('Checklist editing not fully implemented yet');
            }
        }
    };

    BoardController.prototype.saveItemEdit = function(itemElement) {
        if (!itemElement) {
            console.error('Item element is null in saveItemEdit');
            return;
        }

        var itemId = itemElement.getAttribute('data-item-id');
        var cardElement = itemElement.closest('.card');

        if (!cardElement) {
            console.error('Card element not found for item:', itemId);
            return;
        }

        var cardId = cardElement.getAttribute('data-card-id');
        var columnId = cardElement.closest('.column').getAttribute('data-column');

        var card = this.findCard(cardId, columnId);
        var item = card.items.find(function(i) { return i.id === itemId; });

        if (!item) {
            console.error('Item not found in model:', itemId);
            return;
        }

        var editForm = itemElement.querySelector('.edit-item-form'); // CHANGED: was '.item-edit-form'
        if (!editForm) {
            console.error('Edit form not found in item element');
            return;
        }

        var input = editForm.querySelector('input, textarea');

        if (input && input.value.trim()) {
            // Update item data based on type
            if (item.type === 'text') {
                item.data.text = input.value.trim();
            } else if (item.type === 'description') {
                item.data.description = input.value.trim();
            } else if (item.type === 'attachment') {
                var nameInput = editForm.querySelector('input[placeholder*="name" i], input:first-of-type');
                var urlInput = editForm.querySelector('input[placeholder*="url" i], input:last-of-type');
                if (nameInput) item.data.name = nameInput.value.trim();
                if (urlInput) item.data.url = urlInput.value.trim();
            }

            // Save to API
            this.saveCardToAPI({
                id: cardId,
                title: card.title,
                column_id: columnId,
                items: card.items
            }, false).then(() => {
                this.closeItemEditForm(itemElement);
                // No need to call renderBoard() because saveCardToAPI already reloads the board
            }).catch(error => {
                console.error('Error saving item edit:', error);
                alert('Failed to save item changes');
            });
        } else {
            alert('Please enter a value');
        }
    };

    BoardController.prototype.closeItemEditForm = function(itemElement) {
        if (!itemElement) {
            console.error('Item element is null in closeItemEditForm');
            return;
        }

        var itemContent = itemElement.querySelector('.item-content');
        var editForm = itemElement.querySelector('.edit-item-form'); // CHANGED: was '.item-edit-form'

        if (!itemContent || !editForm) {
            console.error('Item content or edit form not found in item element');
            return;
        }

        itemContent.style.display = 'block';
        editForm.style.display = 'none';
        this.editingItem = null;
    };

    BoardController.prototype.deleteItem = function(itemElement) {
        if (!itemElement) {
            console.error('Item element is null in deleteItem');
            return;
        }

        if (!confirm('Are you sure you want to delete this item?')) return;

        var itemId = itemElement.getAttribute('data-item-id');
        var cardElement = itemElement.closest('.card');

        if (!cardElement) {
            console.error('Card element not found for item:', itemId);
            return;
        }

        var cardId = cardElement.getAttribute('data-card-id');
        var columnId = cardElement.closest('.column').getAttribute('data-column');

        var card = this.findCard(cardId, columnId);
        if (!card) {
            console.error('Card not found:', cardId);
            return;
        }

        // Remove item from card
        card.items = card.items.filter(function(item) {
            return item.id !== itemId;
        });

        // Save to API
        this.saveCardToAPI({
            id: cardId,
            title: card.title,
            column_id: columnId,
            items: card.items
        }, false).then(() => {
            console.log('Item deleted successfully');
            // The board will be reloaded from API in saveCardToAPI
        }).catch(error => {
            console.error('Error deleting item:', error);
            alert('Failed to delete item');
            this.loadBoardFromAPI(); // Reload on error
        });
    };

    BoardController.prototype.deleteItem = function(itemElement) {
        if (!confirm('Are you sure you want to delete this item?')) return;

        var itemId = itemElement.getAttribute('data-item-id');
        var cardElement = itemElement.closest('.card');
        var cardId = cardElement.getAttribute('data-card-id');
        var columnId = cardElement.closest('.column').getAttribute('data-column');

        var card = this.findCard(cardId, columnId);
        card.deleteItem(itemId);

        // Save to API
        this.saveCardToAPI({
            id: cardId,
            title: card.title,
            column_id: columnId,
            items: card.items
        }, false).catch(error => {
            console.error('Error deleting item:', error);
            alert('Failed to delete item');
            this.loadBoardFromAPI(); // Reload on error
        });
    };

    BoardController.prototype.addItemToCard = function(cardId, columnId, type, data) {
        console.log('addItemToCard called:', {cardId, columnId, type, data});

        var self = this;

        // Find the card using the findCard method
        var card = this.findCard(cardId, columnId);

        if (!card) {
            console.error('Card not found. Available columns:', Object.keys(this.model.columns));
            // Try to find the card in any column as a fallback
            var foundInAnyColumn = this.findCardInAnyColumn(cardId);
            if (foundInAnyColumn) {
                card = foundInAnyColumn.card;
                columnId = foundInAnyColumn.columnId;
                console.log('Found card in different column:', columnId);
            } else {
                console.error('Card not found in any column. Card ID:', cardId);
                alert('Error: Card not found. Please refresh the page and try again.');
                return;
            }
        }

        console.log('Found card:', card);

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

        console.log('Created new item:', newItem);

        // Ensure card has items array (initialize if it doesn't exist)
        if (!card.items) {
            card.items = [];
        }

        // Make sure items is an array (not null or undefined)
        if (!Array.isArray(card.items)) {
            console.warn('Card items is not an array, converting:', card.items);
            card.items = [];
        }

        // Add item to card's items array
        card.items.push(newItem);
        console.log('Card items after adding:', card.items);

        // Prepare the card data for API
        var cardData = {
            id: card.id,
            title: card.title,
            column_id: columnId,
            items: card.items // Always include items
        };

        console.log('Saving card data to API:', cardData);

        // Save the updated card to API
        this.saveCardToAPI(cardData, false)
        .then((result) => {
            console.log('Item added successfully, API response:', result);
        })
        .catch(error => {
            console.error('Error saving item:', error);
            alert('Failed to save item: ' + error.message);
            this.loadBoardFromAPI();
        });
    };

    // Add helper method to search all columns
    BoardController.prototype.findCardInAnyColumn = function(cardId) {
        var self = this;
        var foundCard = null;
        var foundColumnId = null;

        Object.keys(this.model.columns).forEach(function(columnId) {
            var column = self.model.columns[columnId];
            var card = column.find(function(c) {
                return c.id == cardId || c.id.toString() === cardId.toString();
            });
            if (card) {
                foundCard = card;
                foundColumnId = columnId;
            }
        });

        return foundCard ? { card: foundCard, columnId: foundColumnId } : null;
    };

    return BoardController;
})();