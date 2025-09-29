var CardController = (function() {
    'use strict';
    
    function CardController(card, columnId, boardController) {
        this.card = card;
        this.columnId = columnId;
        this.boardController = boardController;
        this.view = new CardView();
        this.itemControllers = {};
        
        this.init();
    }

    CardController.prototype.init = function() {
        this.view.render(this.card, this.columnId);
        this.setupEventListeners();
        this.setupItemControllers();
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

    CardController.prototype.createItemController = function(item) {
        // Pass this CardController instance to ItemController instead of boardController
        var itemController = new ItemController(item, this.card.id, this.columnId, this);
        this.itemControllers[item.id] = itemController;
        return itemController;
    };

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
        
        // Save to storage and refresh the card view
        this.boardController.handleItemUpdate(this.card.id, this.columnId);
        
        // Re-render the specific card to show the new item
        this.refreshCardView();
    };

    // New method to refresh only this card's view
    CardController.prototype.refreshCardView = function() {
        // Remove the current card element
        var currentCardElement = document.querySelector('[data-card-id="' + this.card.id + '"]');
        if (currentCardElement) {
            currentCardElement.remove();
        }
        
        // Re-render the card
        this.view.render(this.card, this.columnId);
        
        // Re-setup event listeners for the new card element
        this.setupEventListeners();
        
        // Re-setup item controllers for the new card element
        this.setupItemControllers();
    };

    CardController.prototype.updateCardTitle = function(title) {
        this.card.title = title;
        
        // Instead of just updating the title, refresh the entire card view
        // This ensures progress bars and other elements are also updated
        this.refreshCardView();
    };

    CardController.prototype.updateColumn = function(newColumnId) {
        this.columnId = newColumnId;
    };

    CardController.prototype.deleteItem = function(itemId) {
        this.card.deleteItem(itemId);
        delete this.itemControllers[itemId];
        this.boardController.handleItemUpdate(this.card.id, this.columnId);
        
        // Refresh the card view to reflect the deletion
        this.refreshCardView();
    };

    CardController.prototype.updateItem = function(itemId, updatedItem) {
        // Find and update the item in the card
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
            
            // Refresh the card view to reflect the update
            this.refreshCardView();
        }
    };

    return CardController;
})();