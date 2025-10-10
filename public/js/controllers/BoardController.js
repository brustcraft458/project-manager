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
        this.setupAutoSync();
        this.dragDrop.init(this);
        this.itemDragDrop.init(this);
    };

    BoardController.prototype.setupAutoSync = function() {
        var self = this;
        setInterval(() => {
            // Don't sync if user is editing anything or dragging
            if (self.isEditing() || self.isDragging()) {
                console.log('Auto-sync skipped: user is editing or dragging');
                return;
            }
            self.loadBoardFromAPI('sync');
        }, 500);
    };

    BoardController.prototype.isEditing = function() {
        // Check if card modal is open
        var cardModal = document.getElementById('cardModal');
        if (cardModal && cardModal.style.display === 'flex') {
            return true;
        }
        
        // Check if any item is in edit mode
        var editingItems = document.querySelectorAll('.edit-item-form[style*="display: block"]');
        if (editingItems.length > 0) {
            return true;
        }
        
        // Check if any add item form is open
        var openAddForms = document.querySelectorAll('.add-item-form[style*="display: block"]');
        if (openAddForms.length > 0) {
            return true;
        }
        
        return false;
    };

    BoardController.prototype.isDragging = function() {
        // Check if any drag operation is in progress
        return (this.dragDrop && this.dragDrop.isDragging) || 
               (this.itemDragDrop && this.itemDragDrop.isDragging);
    };

    BoardController.prototype.loadBoardFromAPI = function(mode = '') {
        var self = this;
        const params = new URLSearchParams();
        if (mode === 'sync') {
          params.append('last', '1');
        }

        // Init
        const urlQuery = (params.toString() && `?${params}`);
        const url = API_BASE_URL + '/board/' + this.boardId + '/data' + urlQuery;

        // Call Api
        fetch(url, {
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
            if (mode != 'sync') {
                console.error('Error loading board:', error);
                alert('Failed to load board data: ' + error.message);
            }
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
                //self.loadBoardFromAPI();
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
                //self.loadBoardFromAPI();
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
                //self.loadBoardFromAPI();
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

        // Show loading state
        var saveBtn = document.getElementById('saveCardBtn');
        var originalText = saveBtn.textContent;
        saveBtn.textContent = 'Saving...';
        saveBtn.disabled = true;

        this.saveCardToAPI(cardData, !this.currentCard)
            .then(() => {
                self.closeCardModal();
                // Force a sync after successful save
                setTimeout(() => self.loadBoardFromAPI('sync'), 100);
            })
            .catch(error => {
                console.error('Error saving card:', error);
                alert('Failed to save card. Please try again.');
            })
            .finally(() => {
                // Restore button state
                saveBtn.textContent = originalText;
                saveBtn.disabled = false;
            });
    };

    BoardController.prototype.deleteCard = function(cardId, columnId) {
        var self = this;
        
        if (confirm('Are you sure you want to delete this card?')) {
            this.deleteCardFromAPI(cardId)
                .then(() => {
                    // Force a sync after successful delete
                    setTimeout(() => self.loadBoardFromAPI('sync'), 100);
                })
                .catch(error => {
                    console.error('Error deleting card:', error);
                    alert('Failed to delete card. Please try again.');
                });
        }
    };

    BoardController.prototype.moveCard = function(cardId, fromColumn, toColumn) {
        var self = this;
        this.moveCardToAPI(cardId, fromColumn, toColumn)
            .then(() => {
                // Force a sync after successful move
                setTimeout(() => self.loadBoardFromAPI('sync'), 100);
            })
            .catch(error => {
                console.error('Error moving card:', error);
                alert('Failed to move card. Please try again.');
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

        // Add attachment URL button
        else if (target.classList.contains('add-attachment-url-btn')) {
            var container = target.previousElementSibling;
            if (container) {
                var urlCount = container.children.length;
                var newUrlInput = document.createElement('div');
                newUrlInput.className = 'attachment-url-input';
                newUrlInput.innerHTML = '<input type="text" placeholder="URL ' + (urlCount + 1) + '">' +
                                      '<button type="button" class="remove-attachment-url">❌</button>';
                container.appendChild(newUrlInput);
            }
        }

        // Remove attachment URL button
        else if (target.classList.contains('remove-attachment-url')) {
            var urlInput = target.closest('.attachment-url-input');
            if (urlInput) {
                urlInput.remove();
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
        var isCompleted = checkbox.checked;

        console.log('Toggling task:', {cardId, itemId, taskId, isCompleted});

        // Use individual checklist task API
        this.updateChecklistTaskInAPI(cardId, itemId, taskId, isCompleted)
        .then(() => {
            // Update UI immediately for better UX
            var taskText = checklistItem.querySelector('.checklist-text');
            if (taskText) {
                if (isCompleted) {
                    taskText.classList.add('completed');
                } else {
                    taskText.classList.remove('completed');
                }
            }
            // Progress will be updated when board reloads
        })
        .catch(error => {
            console.error('Error toggling checklist task:', error);
            // Revert checkbox on error
            checkbox.checked = !isCompleted;
            alert('Failed to update task: ' + error.message);
        });
    };

    BoardController.prototype.updateChecklistTaskInAPI = function(cardId, itemId, taskId, completed) {
        var self = this;

        var taskData = {
            completed: completed
        };

        console.log('Updating checklist task via API:', {cardId, itemId, taskId, taskData});

        return fetch(API_BASE_URL + '/board/' + this.boardId + '/card/' + cardId + '/item/' + itemId + '/task/' + taskId, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + this.getAuthToken()
            },
            body: JSON.stringify(taskData)
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                console.log('Checklist task updated successfully via API');
                // Reload board to get latest state and progress
                //self.loadBoardFromAPI();
            } else {
                throw new Error(data.message || 'Failed to update checklist task');
            }
            return data;
        });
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
                fieldsHTML = '<input type="text" class="item-input" placeholder="Attachment title">' +
                           '<div class="checklist-items-container">' +  // Use same class as checklist
                               '<div class="checklist-item-input">' +   // Use same class as checklist
                                   '<input type="text" placeholder="URL 1">' +
                                   '<button type="button" class="remove-checklist-item">❌</button>' +  // Use same class as checklist
                               '</div>' +
                           '</div>' +
                           '<button type="button" class="add-checklist-item-btn">+ Add URL</button>';  // Use same class as checklist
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
                var title = formFields.querySelector('input[placeholder*="title" i]').value.trim();
                console.log('Attachment title:', title);
                if (!title) isValid = false;

                var urlInputs = formFields.querySelectorAll('.checklist-item-input input');  // Use same selector as checklist
                var urls = [];
                urlInputs.forEach(function(input) {
                    var url = input.value.trim();
                    console.log('Attachment URL:', url);
                    if (url) {
                        urls.push(url);
                    }
                });
            
                if (urls.length === 0) isValid = false;
                itemData = { title: title, urls: urls };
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
            //this.loadBoardFromAPI();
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
            //this.loadBoardFromAPI();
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

        console.log('Populating edit form for item:', item);

        if (item.type === 'text') {
            var input = form.querySelector('input, textarea');
            if (input) input.value = item.data.text || '';
        } else if (item.type === 'description') {
            var textarea = form.querySelector('textarea');
            if (textarea) textarea.value = item.data.description || '';
        } else if (item.type === 'attachment') {
            // Handle both old and new data structures
            var title = item.data.title || item.data.name || '';
            var urls = item.data.urls || [];

            // If old single URL structure, convert to array
            if (item.data.url && urls.length === 0) {
                urls = [item.data.url];
            }

            console.log('Attachment data:', { title: title, urls: urls });

            var titleInput = form.querySelector('input[placeholder*="title" i], input:first-of-type');
            if (titleInput) {
                titleInput.value = title;
                console.log('Set title input to:', title);
            }

            var urlsContainer = form.querySelector('.checklist-items-container');
            if (urlsContainer) {
                urlsContainer.innerHTML = '';
                console.log('URLs to populate:', urls);

                urls.forEach(function(url, index) {
                    var urlInputDiv = document.createElement('div');
                    urlInputDiv.className = 'checklist-item-input';
                    urlInputDiv.innerHTML = '<input type="text" value="' + this.escapeHTML(url) + '" placeholder="URL ' + (index + 1) + '">' +
                                          '<button type="button" class="remove-checklist-item">❌</button>';
                    urlsContainer.appendChild(urlInputDiv);
                    console.log('Added URL input:', url);
                }.bind(this));
            }
        } else if (item.type === 'checklist') {
            var titleInput = form.querySelector('input[placeholder*="title" i], input:first-of-type');
            if (titleInput) titleInput.value = item.data.title || '';

            // Handle checklist tasks - this would need more complex UI
            console.log('Checklist editing not fully implemented yet');
        }
    };

    // Add escapeHTML method to BoardController if it doesn't exist
    BoardController.prototype.escapeHTML = function(str) {
        if (!str) return '';
        return str.toString()
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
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
    
        var editForm = itemElement.querySelector('.edit-item-form');
        if (!editForm) {
            console.error('Edit form not found in item element');
            return;
        }
    
        var isValid = true;
        var updatedData = {};
    
        // Update item data based on type
        if (item.type === 'text') {
            var input = editForm.querySelector('input');
            if (input && input.value.trim()) {
                updatedData.text = input.value.trim();
            } else {
                isValid = false;
            }
        } else if (item.type === 'description') {
            var textarea = editForm.querySelector('textarea');
            if (textarea && textarea.value.trim()) {
                updatedData.description = textarea.value.trim();
            } else {
                isValid = false;
            }
        } else if (item.type === 'attachment') {
            var titleInput = editForm.querySelector('input[placeholder*="title" i], input:first-of-type');
            if (titleInput && titleInput.value.trim()) {
                updatedData.title = titleInput.value.trim();
            } else {
                isValid = false;
            }
        
            var urlInputs = editForm.querySelectorAll('.checklist-item-input input');
            var urls = [];
            urlInputs.forEach(function(input) {
                var url = input.value.trim();
                if (url) {
                    urls.push(url);
                }
            });
            
            if (urls.length === 0) {
                isValid = false;
            } else {
                updatedData.urls = urls;
            }
        } else if (item.type === 'checklist') {
            var titleInput = editForm.querySelector('input[placeholder*="title" i], input:first-of-type');
            if (titleInput && titleInput.value.trim()) {
                updatedData.title = titleInput.value.trim();
            } else {
                isValid = false;
            }
        
            // Update checklist tasks
            var taskInputs = editForm.querySelectorAll('.checklist-item-input input');
            var tasks = [];
            taskInputs.forEach(function(input, index) {
                var text = input.value.trim();
                if (text) {
                    // Preserve existing task ID if possible, otherwise create new one
                    var existingTask = item.data.tasks && item.data.tasks[index];
                    tasks.push({
                        id: existingTask ? existingTask.id : Date.now() + index,
                        text: text,
                        completed: existingTask ? existingTask.completed : false
                    });
                }
            });
            
            if (tasks.length === 0) {
                isValid = false;
            } else {
                updatedData.tasks = tasks;
            }
        }
    
        if (!isValid) {
            alert('Please fill in all required fields');
            return;
        }
    
        // Use individual item API instead of updating entire card
        this.updateItemInAPI(cardId, itemId, item.type, updatedData)
        .then(() => {
            this.closeItemEditForm(itemElement);
            // Force a sync after successful save
            setTimeout(() => this.loadBoardFromAPI('sync'), 100);
        })
        .catch(error => {
            console.error('Error saving item edit:', error);
            alert('Failed to save item changes');
        });
    };

    BoardController.prototype.updateItemInAPI = function(cardId, itemId, type, data) {
        var self = this;

        var itemData = {
            type: type,
            data: data
        };

        console.log('Updating item via API:', {cardId, itemId, itemData});

        return fetch(API_BASE_URL + '/board/' + this.boardId + '/card/' + cardId + '/item/' + itemId, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + this.getAuthToken()
            },
            body: JSON.stringify(itemData)
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                console.log('Item updated successfully via API');
                // Reload board to get latest state
                //self.loadBoardFromAPI();
            } else {
                throw new Error(data.message || 'Failed to update item');
            }
            return data;
        });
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
        var self = this;
        
        // Use individual item API instead of updating entire card
        this.deleteItemFromAPI(cardId, itemId)
        .then(() => {
            // Force a sync after successful delete
            setTimeout(() => self.loadBoardFromAPI('sync'), 100);
        })
        .catch(error => {
            console.error('Error deleting item:', error);
            alert('Failed to delete item');
        });
    };
    
    BoardController.prototype.deleteItemFromAPI = function(cardId, itemId) {
        var self = this;
        
        console.log('Deleting item via API:', {cardId, itemId});
    
        return fetch(API_BASE_URL + '/board/' + this.boardId + '/card/' + cardId + '/item/' + itemId, {
            method: 'DELETE',
            headers: {
                'Authorization': 'Bearer ' + this.getAuthToken()
            }
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                console.log('Item deleted successfully via API');
                // Reload board to get latest state
                //self.loadBoardFromAPI();
            } else {
                throw new Error(data.message || 'Failed to delete item');
            }
            return data;
        });
    };
    
    BoardController.prototype.addItemToCard = function(cardId, columnId, type, data) {
        console.log('addItemToCard called:', {cardId, columnId, type, data});
        
        var self = this;
        
        var itemData = {
            type: type,
            data: data
        };
    
        console.log('Sending item data to API:', itemData, self.boardId);
    
        // Use individual item API instead of updating entire card
        fetch(API_BASE_URL + '/board/' + self.boardId + '/card/' + cardId + '/item', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + this.getAuthToken()
            },
            body: JSON.stringify(itemData)
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                console.log('Item added successfully via API');
                // Force a sync after successful add
                setTimeout(() => self.loadBoardFromAPI('sync'), 100);
            } else {
                throw new Error(data.message || 'Failed to add item');
            }
        })
        .catch(error => {
            console.error('Error adding item:', error);
            alert('Failed to add item: ' + error.message);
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