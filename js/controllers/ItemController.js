var ItemController = (function() {
    'use strict';
    
    function ItemController(item, cardId, columnId, cardController) {
        this.item = item;
        this.cardId = cardId;
        this.columnId = columnId;
        this.cardController = cardController;
        this.view = new ItemView();
        this.itemElement = null;
        
        this.init();
    }

    ItemController.prototype.init = function() {
        this.renderItem();
        this.setupEventListeners();
    };

    ItemController.prototype.renderItem = function() {
        // Create the item element
        this.itemElement = this.view.render(this.item, this.cardId);
        
        // Append it to the items container
        var itemsContainer = document.getElementById('items-' + this.cardId);
        if (itemsContainer && this.itemElement) {
            itemsContainer.appendChild(this.itemElement);
        }
    };

    ItemController.prototype.setupEventListeners = function() {
        var self = this;
        
        // Wait for the element to be in the DOM
        if (!this.itemElement) return;
        
        // Delete item button
        var deleteBtn = this.itemElement.querySelector('.delete-item-btn');
        if (deleteBtn) {
            deleteBtn.addEventListener('click', function() {
                self.deleteItem();
            });
        }

        // Edit item button
        var editBtn = this.itemElement.querySelector('.edit-item-btn');
        if (editBtn) {
            editBtn.addEventListener('click', function() {
                self.openEditForm();
            });
        }

        // Save edit item button
        var saveBtn = this.itemElement.querySelector('.save-item-btn');
        if (saveBtn) {
            saveBtn.addEventListener('click', function() {
                self.saveEdit();
            });
        }

        // Cancel edit item button
        var cancelBtn = this.itemElement.querySelector('.cancel-edit-item-btn');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', function() {
                self.closeEditForm();
            });
        }

        // Checklist checkboxes
        var checklistCheckboxes = this.itemElement.querySelectorAll('.checklist-checkbox');
        checklistCheckboxes.forEach(function(checkbox) {
            checkbox.addEventListener('change', function(e) {
                var taskElement = e.target.closest('.checklist-item');
                var taskId = taskElement.getAttribute('data-task-id');
                self.toggleChecklistTask(taskId, e.target.checked);
            });
        });
    };

    ItemController.prototype.openEditForm = function() {
        this.view.openEditForm(this.itemElement);
        
        // Set up checklist editing if it's a checklist
        if (this.item.type === 'checklist') {
            this.setupChecklistEditForm();
        }
    };

    ItemController.prototype.closeEditForm = function() {
        this.view.closeEditForm(this.itemElement);
    };

    ItemController.prototype.setupChecklistEditForm = function() {
        var self = this;
        if (!this.itemElement) return;

        var addChecklistItemBtn = this.itemElement.querySelector('.add-checklist-item-btn');
        var checklistItemsContainer = this.itemElement.querySelector('.checklist-items-container');

        if (addChecklistItemBtn) {
            // Remove any existing event listeners first
            var newAddBtn = addChecklistItemBtn.cloneNode(true);
            addChecklistItemBtn.parentNode.replaceChild(newAddBtn, addChecklistItemBtn);
            addChecklistItemBtn = newAddBtn;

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
        }

        // Add event listeners to existing remove buttons
        if (checklistItemsContainer) {
            checklistItemsContainer.querySelectorAll('.remove-checklist-item').forEach(function(btn) {
                // Clone and replace to remove existing listeners
                var newBtn = btn.cloneNode(true);
                btn.parentNode.replaceChild(newBtn, btn);

                newBtn.addEventListener('click', function() {
                    this.parentElement.remove();
                });
            });
        }
    };

    ItemController.prototype.saveEdit = function() {
        if (!this.itemElement) return;
        
        var editForm = this.itemElement.querySelector('.edit-item-form');
        if (!editForm) return;
    
        switch (this.item.type) {
            case 'text':
                var textInput = editForm.querySelector('input');
                if (textInput) {
                    this.item.data.text = textInput.value.trim();
                }
                break;
            case 'description':
                var descriptionInput = editForm.querySelector('textarea');
                if (descriptionInput) {
                    this.item.data.description = descriptionInput.value.trim();
                }
                break;
            case 'attachment':
                var inputs = editForm.querySelectorAll('input');
                if (inputs.length >= 2) {
                    this.item.data.name = inputs[0].value.trim();
                    this.item.data.url = inputs[1].value.trim();
                }
                break;
            case 'checklist':
                var titleInput = editForm.querySelector('input:first-of-type');
                if (titleInput) {
                    this.item.data.title = titleInput.value.trim();
                }
            
                var taskInputs = editForm.querySelectorAll('.checklist-item-input input');
                var tasks = [];
                var self = this;
            
                taskInputs.forEach(function(input, index) {
                    var text = input.value.trim();
                    if (text) {
                        // Try to preserve task completion status
                        var existingTask = self.item.data.tasks && self.item.data.tasks[index];
                        tasks.push({
                            id: existingTask ? existingTask.id : Date.now() + index,
                            text: text,
                            completed: existingTask ? existingTask.completed : false
                        });
                    }
                });
            
                this.item.data.tasks = tasks;
                break;
        }
    
        this.closeEditForm();
        this.refreshItemView();
        this.cardController.updateItem(this.item.id, this.item);
    };

    ItemController.prototype.refreshItemView = function() {
        if (!this.itemElement || !this.itemElement.parentNode) return;

    // Store the current position in the container
    var itemsContainer = this.itemElement.parentElement;
    var itemIndex = Array.from(itemsContainer.children).indexOf(this.itemElement);
    
    // Create new item element
    var newItemElement = this.view.render(this.item, this.cardId);
    
    // Replace the existing element at the same position
        if (itemIndex >= 0) {
            itemsContainer.replaceChild(newItemElement, this.itemElement);
        } else {
            // Fallback: just append if position can't be determined
            itemsContainer.appendChild(newItemElement);
        }

        // Update the element reference
        this.itemElement = newItemElement;

        // Re-setup event listeners
        this.setupEventListeners();

        // Also refresh the card view to update progress
        this.cardController.refreshCardView();
    };

    ItemController.prototype.deleteItem = function() {
        // Remove from DOM
        if (this.itemElement && this.itemElement.parentNode) {
            this.itemElement.parentNode.removeChild(this.itemElement);
        }
        
        // Delete through card controller
        this.cardController.deleteItem(this.item.id);
    };

    ItemController.prototype.toggleChecklistTask = function(taskId, completed) {
        if (this.item.type === 'checklist') {
            var task = this.item.data.tasks.find(function(task) {
                return task.id == taskId;
            });
            if (task) {
                task.completed = completed;
                
                // Refresh the item view to show updated progress
                this.refreshItemView();
                
                // Update through card controller
                this.cardController.updateItem(this.item.id, this.item);
            }
        }
    };

    return ItemController;
})();