var ItemController = (function() {
    'use strict';
    
    function ItemController(item, cardId, columnId, cardController) {
        this.item = item;
        this.cardId = cardId;
        this.columnId = columnId;
        this.cardController = cardController; // Changed from boardController to cardController
        this.view = new ItemView();
        
        this.init();
    }

    ItemController.prototype.init = function() {
        this.view.render(this.item, this.cardId);
        this.setupEventListeners();
    };

    ItemController.prototype.setupEventListeners = function() {
        var self = this;
        var itemElement = document.querySelector('[data-item-id="' + this.item.id + '"]');
        if (!itemElement) return;

        // Delete item button
        itemElement.querySelector('.delete-item-btn').addEventListener('click', function() {
            self.deleteItem();
        });

        // Edit item button
        itemElement.querySelector('.edit-item-btn').addEventListener('click', function() {
            self.openEditForm();
        });

        // Save edit item button
        itemElement.querySelector('.save-item-btn').addEventListener('click', function() {
            self.saveEdit();
        });

        // Cancel edit item button
        itemElement.querySelector('.cancel-edit-item-btn').addEventListener('click', function() {
            self.closeEditForm();
        });

        // Checklist checkboxes
        var checklistCheckboxes = itemElement.querySelectorAll('.checklist-checkbox');
        checklistCheckboxes.forEach(function(checkbox) {
            checkbox.addEventListener('change', function(e) {
                var taskElement = e.target.closest('.checklist-item');
                var taskId = taskElement.getAttribute('data-task-id');
                self.toggleChecklistTask(taskId, e.target.checked);
            });
        });
    };

    ItemController.prototype.openEditForm = function() {
        this.view.openEditForm(this.item);
        
        // Set up checklist editing if it's a checklist
        if (this.item.type === 'checklist') {
            this.setupChecklistEditForm();
        }
    };

    ItemController.prototype.setupChecklistEditForm = function() {
        var self = this;
        var itemElement = document.querySelector('[data-item-id="' + this.item.id + '"]');
        var addChecklistItemBtn = itemElement.querySelector('.add-checklist-item-btn');
        var checklistItemsContainer = itemElement.querySelector('.checklist-items-container');
        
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

    ItemController.prototype.closeEditForm = function() {
        this.view.closeEditForm(this.item.id);
    };

    ItemController.prototype.saveEdit = function() {
        var itemElement = document.querySelector('[data-item-id="' + this.item.id + '"]');
        var editForm = itemElement.querySelector('.edit-item-form');
        
        switch (this.item.type) {
            case 'text':
                var textInput = editForm.querySelector('input');
                this.item.data.text = textInput.value.trim();
                break;
            case 'description':
                var descriptionInput = editForm.querySelector('textarea');
                this.item.data.description = descriptionInput.value.trim();
                break;
            case 'attachment':
                var nameInput = editForm.querySelector('input:first-of-type');
                var urlInput = editForm.querySelector('input:last-of-type');
                this.item.data.name = nameInput.value.trim();
                this.item.data.url = urlInput.value.trim();
                break;
            case 'checklist':
                var titleInput = editForm.querySelector('input:first-of-type');
                this.item.data.title = titleInput.value.trim();
                
                var taskInputs = editForm.querySelectorAll('.checklist-item-input input');
                var tasks = [];
                var self = this;
                
                taskInputs.forEach(function(input, index) {
                    var text = input.value.trim();
                    if (text) {
                        // Try to preserve task completion status
                        var existingTask = self.item.data.tasks[index];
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
        
        // Use cardController to handle the update and refresh
        this.cardController.updateItem(this.item.id, this.item);
    };

    ItemController.prototype.deleteItem = function() {
        // Use cardController to handle the deletion and refresh
        this.cardController.deleteItem(this.item.id);
    };

    ItemController.prototype.toggleChecklistTask = function(taskId, completed) {
        if (this.item.type === 'checklist') {
            var task = this.item.data.tasks.find(function(task) {
                return task.id == taskId;
            });
            if (task) {
                task.completed = completed;
                
                // Use cardController to handle the update and refresh
                this.cardController.updateItem(this.item.id, this.item);
            }
        }
    };

    return ItemController;
})();