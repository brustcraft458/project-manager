var CardController = (function() {
    'use strict';
    
    function CardController(card, columnId, boardController) {
        this.card = card;
        this.columnId = columnId;
        this.boardController = boardController;
        this.view = new CardView();
        this.itemControllers = {};
        this.itemDragDrop = new ItemDragDrop();
        
        this.init();
    }

    CardController.prototype.init = function() {
        this.view.render(this.card, this.columnId);
        this.setupEventListeners();
        this.setupItemControllers();
        this.itemDragDrop.init(this);
    };

    CardController.prototype.setupEventListeners = function() {
        var self = this;
        var cardElement = document.querySelector('[data-card-id="' + this.card.id + '"]');
        if (!cardElement) return;

        // Edit card button
        cardElement.querySelector('.edit-card-btn').addEventListener('click', function() {
            self.boardController.openCardModal({
                id: self.card.id,
                title: self.card.title,
                columnId: self.columnId
            });
        });

        // Delete card button
        cardElement.querySelector('.delete-card-btn').addEventListener('click', function() {
            self.boardController.deleteCard(self.card.id, self.columnId);
        });

        // Add item placeholder
        var addItemPlaceholder = cardElement.querySelector('.add-item-placeholder');
        var addItemForm = cardElement.querySelector('.add-item-form');
        var itemTypeSelector = cardElement.querySelector('.item-type-selector');
        var itemFormFields = cardElement.querySelector('.item-form-fields');
        var addItemBtn = cardElement.querySelector('.add-item-btn');
        var cancelItemBtn = cardElement.querySelector('.cancel-item-btn');

        this.setupAddItemForm(
            addItemPlaceholder, 
            addItemForm, 
            itemTypeSelector, 
            itemFormFields, 
            addItemBtn, 
            cancelItemBtn
        );
    };

    CardController.prototype.setupAddItemForm = function(placeholder, form, typeSelector, formFields, addBtn, cancelBtn) {
        var self = this;
        
        // Update form fields based on selected type
        var updateItemFormFields = function() {
            var type = typeSelector.value;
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
            
            // Add event listeners for checklist items
            if (type === 'checklist') {
                self.setupChecklistForm(formFields);
            }
        };
        
        // Initial form fields setup
        updateItemFormFields();
        
        // Update form fields when type changes
        typeSelector.addEventListener('change', updateItemFormFields);
        
        placeholder.addEventListener('click', function() {
            placeholder.style.display = 'none';
            form.style.display = 'block';
            var firstInput = formFields.querySelector('input, textarea');
            if (firstInput) firstInput.focus();
        });
        
        addBtn.addEventListener('click', function() {
            var type = typeSelector.value;
            var itemData = {};
            
            switch (type) {
                case 'text':
                    var text = formFields.querySelector('input').value.trim();
                    if (!text) return;
                    itemData = { text: text };
                    break;
                case 'description':
                    var description = formFields.querySelector('textarea').value.trim();
                    if (!description) return;
                    itemData = { description: description };
                    break;
                case 'attachment':
                    var name = formFields.querySelector('input:first-of-type').value.trim();
                    var url = formFields.querySelector('input:last-of-type').value.trim();
                    if (!name || !url) return;
                    itemData = { name: name, url: url };
                    break;
                case 'checklist':
                    var checklistTitle = formFields.querySelector('input:first-of-type').value.trim();
                    if (!checklistTitle) return;
                    
                    var taskInputs = formFields.querySelectorAll('.checklist-item-input input');
                    var tasks = [];
                    taskInputs.forEach(function(input) {
                        var text = input.value.trim();
                        if (text) {
                            tasks.push(text);
                        }
                    });
                    
                    if (tasks.length === 0) return;
                    itemData = { title: checklistTitle, tasks: tasks };
                    break;
            }
            
            self.addItem(type, itemData);
            
            // Reset form
            form.style.display = 'none';
            placeholder.style.display = 'block';
            updateItemFormFields(); // Reset to default fields
        });
        
        cancelBtn.addEventListener('click', function() {
            form.style.display = 'none';
            placeholder.style.display = 'block';
            updateItemFormFields(); // Reset to default fields
        });
    };

    CardController.prototype.setupChecklistForm = function(formFields) {
        var addChecklistItemBtn = formFields.querySelector('.add-checklist-item-btn');
        var checklistItemsContainer = formFields.querySelector('.checklist-items-container');
        
        addChecklistItemBtn.addEventListener('click', function() {
            var itemCount = checklistItemsContainer.children.length;
            var newItem = document.createElement('div');
            newItem.className = 'checklist-item-input';
            newItem.innerHTML = '<input type="text" placeholder="Task ' + (itemCount + 1) + '">' +
                                '<button type="button" class="remove-checklist-item">❌</button>';
            checklistItemsContainer.appendChild(newItem);
            
            // Add event listener to remove button
            newItem.querySelector('.remove-checklist-item').addEventListener('click', function() {
                newItem.remove();
            });
        });
        
        // Add event listeners to existing remove buttons
        checklistItemsContainer.querySelectorAll('.remove-checklist-item').forEach(function(btn) {
            btn.addEventListener('click', function() {
                this.parentElement.remove();
            });
        });
    };

    CardController.prototype.setupItemControllers = function() {
        var self = this;
        this.card.items.forEach(function(item) {
            self.createItemController(item);
        });
    };

    CardController.prototype.reorderItems = function(newItemOrder) {
        // Create a new array with items in the dragged order
        var reorderedItems = [];
        var self = this;
        
        newItemOrder.forEach(function(itemId) {
            var item = self.card.items.find(function(item) {
                return item.id === itemId;
            });
            if (item) {
                reorderedItems.push(item);
            }
        });

        // Update the card's items array
        this.card.items = reorderedItems;

        // DON'T rebuild item controllers - the DOM is already in correct order
        // this.rebuildItemControllers();

        // Simply save to storage without refreshing
        this.boardController.handleItemUpdate(this.card.id, this.columnId);
    };

    CardController.prototype.rebuildItemControllers = function() {
        var self = this;
        
        // Clear existing item controllers
        this.itemControllers = {};
        
        // Clear the items container
        var itemsContainer = document.querySelector('[data-card-id="' + this.card.id + '"] .items-container');
        if (itemsContainer) {
            itemsContainer.innerHTML = '';
        }
        
        // Recreate item controllers in the new order
        this.card.items.forEach(function(item) {
            self.createItemController(item);
        });
    };

    CardController.prototype.createItemController = function(item) {
        var itemController = new ItemController(item, this.card.id, this.columnId, this);
        this.itemControllers[item.id] = itemController;
        return itemController;
    };

    // Update the refreshCardView method to be more efficient
    CardController.prototype.refreshCardView = function() {
        // Find the current card element
        var currentCardElement = document.querySelector('[data-card-id="' + this.card.id + '"]');
        if (!currentCardElement) return;
        
        // Only update the progress bar if it exists
        var progressContainer = currentCardElement.querySelector('.progress-container');
        if (progressContainer) {
            var progressPercentage = this.card.getProgressPercentage();
            var progressBar = progressContainer.querySelector('.progress-bar');
            if (progressBar && progressPercentage > 0) {
                progressBar.style.width = progressPercentage + '%';
            } else if (progressPercentage === 0 && progressContainer.parentNode) {
                progressContainer.remove();
            }
        } else if (this.card.getProgressPercentage() > 0) {
            // Add progress bar if it doesn't exist but should
            this.addProgressBar(currentCardElement);
        }
        
        // Update card title
        var cardTitle = currentCardElement.querySelector('.card-title');
        if (cardTitle) {
            cardTitle.textContent = this.card.title;
        }
    };

    // Helper method to add progress bar
    CardController.prototype.addProgressBar = function(cardElement) {
        var progressPercentage = this.card.getProgressPercentage();
        if (progressPercentage > 0) {
            var progressHTML = '<div class="progress-container">' +
                '<div class="progress-bar" style="width: ' + progressPercentage + '%"></div>' +
            '</div>';
            
            var cardHeader = cardElement.querySelector('.card-header');
            if (cardHeader && cardHeader.nextSibling) {
                cardHeader.insertAdjacentHTML('afterend', progressHTML);
            }
        }
    };

    // Update the updateCardTitle method to use the more efficient refresh
    CardController.prototype.updateCardTitle = function(title) {
        this.card.title = title;
        this.refreshCardView(); // Use the efficient refresh instead of full re-render
    };

    CardController.prototype.updateColumn = function(newColumnId) {
        this.columnId = newColumnId;
    };

    // Update the addItem method to use efficient refresh
    CardController.prototype.addItem = function(type, data) {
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
        
        this.card.addItem(newItem);
        this.createItemController(newItem);
        
        // Save to storage
        this.boardController.handleItemUpdate(this.card.id, this.columnId);
        
        // Use efficient refresh instead of full re-render
        this.refreshCardView();
    };

    // Update deleteItem to use efficient approach
    CardController.prototype.deleteItem = function(itemId) {
        this.card.deleteItem(itemId);
        delete this.itemControllers[itemId];
        this.boardController.handleItemUpdate(this.card.id, this.columnId);
        
        // Use efficient refresh instead of full re-render
        this.refreshCardView();
    };

    CardController.prototype.updateItem = function(itemId, updatedItem) {
        var itemIndex = this.card.items.findIndex(function(item) {
            return item.id === itemId;
        });

        if (itemIndex !== -1) {
            // Update the item data
            for (var key in updatedItem) {
                if (updatedItem.hasOwnProperty(key)) {
                    this.card.items[itemIndex][key] = updatedItem[key];
                }
            }

            // Update the item controller if it exists
            if (this.itemControllers[itemId]) {
                this.itemControllers[itemId].item = this.card.items[itemIndex];
            }

            this.boardController.handleItemUpdate(this.card.id, this.columnId);

            // Use efficient refresh instead of full re-render
            this.refreshCardView();
        }
    };

    return CardController;
})();