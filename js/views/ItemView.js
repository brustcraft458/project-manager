var ItemView = (function() {
    'use strict';
    
    function ItemView() {
        // Constructor if needed
    }
    
    ItemView.prototype.render = function(item, cardId) {
        return this.createItemElement(item);
    };

    ItemView.prototype.createItemElement = function(item) {
        var itemDiv = document.createElement('div');
        itemDiv.className = 'item';
        itemDiv.setAttribute('data-item-id', item.id);
        itemDiv.draggable = true; // Enable dragging for items
        
        itemDiv.innerHTML = this.renderItemContent(item);
        
        return itemDiv;
    };

    ItemView.prototype.renderItemContent = function(item) {
        var contentHTML = '';
        switch (item.type) {
            case 'text':
                contentHTML = this.renderTextItem(item);
                break;
            case 'description':
                contentHTML = this.renderDescriptionItem(item);
                break;
            case 'attachment':
                contentHTML = this.renderAttachmentItem(item);
                break;
            case 'checklist':
                contentHTML = this.renderChecklistItem(item);
                break;
            default:
                contentHTML = '';
        }

        return contentHTML;
    };

    ItemView.prototype.renderTextItem = function(item) {
        return '<div class="item-header">' +
                    '<span class="item-type">Text</span>' +
                    '<div>' +
                        '<button class="card-action-btn edit-item-btn">✏️</button>' +
                        '<button class="card-action-btn delete-item-btn">🗑️</button>' +
                    '</div>' +
                '</div>' +
                '<div class="item-content">' +
                    '<div class="item-text">' + (item.data.text || '') + '</div>' +
                '</div>' +
                '<div class="edit-item-form" style="display: none;">' +
                    '<input type="text" class="item-input" value="' + (item.data.text || '') + '" placeholder="Enter text">' +
                    '<div class="edit-item-buttons">' +
                        '<button class="save-item-btn">Save</button>' +
                        '<button class="cancel-edit-item-btn">Cancel</button>' +
                    '</div>' +
                '</div>';
    };

    ItemView.prototype.renderDescriptionItem = function(item) {
        return '<div class="item-header">' +
                    '<span class="item-type">Description</span>' +
                    '<div>' +
                        '<button class="card-action-btn edit-item-btn">✏️</button>' +
                        '<button class="card-action-btn delete-item-btn">🗑️</button>' +
                    '</div>' +
                '</div>' +
                '<div class="item-content">' +
                    '<div class="item-description">' + item.data.description + '</div>' +
                '</div>' +
                '<div class="edit-item-form">' +
                    '<textarea class="item-textarea" placeholder="Description">' + item.data.description + '</textarea>' +
                    '<div class="edit-item-buttons">' +
                        '<button class="save-item-btn">Save</button>' +
                        '<button class="cancel-edit-item-btn">Cancel</button>' +
                    '</div>' +
                '</div>';
    };

    ItemView.prototype.renderAttachmentItem = function(item) {
        var isImage = /\.(jpg|jpeg|png|gif|bmp|svg|webp)$/i.test(item.data.url);
        var imageHTML = isImage ? 
            '<img src="' + item.data.url + '" alt="' + item.data.name + '" class="attachment-image">' : '';
        
        return '<div class="item-header">' +
                    '<span class="item-type">Attachment</span>' +
                    '<div>' +
                        '<button class="card-action-btn edit-item-btn">✏️</button>' +
                        '<button class="card-action-btn delete-item-btn">🗑️</button>' +
                    '</div>' +
                '</div>' +
                '<div class="item-content">' +
                    '<div class="item-text">' + item.data.name + '</div>' +
                    '<div class="item-attachment">' +
                        '<span class="attachment-icon">📎</span>' +
                        '<a href="' + item.data.url + '" target="_blank" class="attachment-link">' + item.data.url + '</a>' +
                        imageHTML +
                    '</div>' +
                '</div>' +
                '<div class="edit-item-form">' +
                    '<input type="text" class="item-input" value="' + item.data.name + '" placeholder="File name">' +
                    '<input type="text" class="item-input" value="' + item.data.url + '" placeholder="URL">' +
                    '<div class="edit-item-buttons">' +
                        '<button class="save-item-btn">Save</button>' +
                        '<button class="cancel-edit-item-btn">Cancel</button>' +
                    '</div>' +
                '</div>';
    };

    ItemView.prototype.renderChecklistItem = function(item) {
        var totalTasks = item.data.tasks ? item.data.tasks.length : 0;
        var completedTasks = item.data.tasks ? item.data.tasks.filter(function(task) {
            return task.completed;
        }).length : 0;
        var checklistProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
        
        var tasksHTML = '';
        if (item.data.tasks) {
            tasksHTML = item.data.tasks.map(function(task) {
                return '<div class="checklist-item" data-task-id="' + task.id + '">' +
                            '<input type="checkbox" class="checklist-checkbox" ' + (task.completed ? 'checked' : '') + '>' +
                            '<span class="checklist-text ' + (task.completed ? 'completed' : '') + '">' + task.text + '</span>' +
                        '</div>';
            }).join('');
        }
        
        var editTasksHTML = '';
        if (item.data.tasks) {
            editTasksHTML = item.data.tasks.map(function(task, index) {
                return '<div class="checklist-item-input">' +
                            '<input type="text" value="' + (task.text || '') + '" placeholder="Task ' + (index + 1) + '">' +
                            '<button type="button" class="remove-checklist-item">❌</button>' +
                        '</div>';
            }).join('');
        }
        
        return '<div class="item-header">' +
                    '<span class="item-type">Checklist</span>' +
                    '<div>' +
                        '<button class="card-action-btn edit-item-btn">✏️</button>' +
                        '<button class="card-action-btn delete-item-btn">🗑️</button>' +
                    '</div>' +
                '</div>' +
                '<div class="item-content">' +
                    '<div class="item-text">' + (item.data.title || '') + '</div>' +
                    '<div class="checklist">' +
                        '<div class="checklist-title">Progress: ' + completedTasks + '/' + totalTasks + ' (' + checklistProgress + '%)</div>' +
                        tasksHTML +
                    '</div>' +
                '</div>' +
                '<div class="edit-item-form" style="display: none;">' +
                    '<input type="text" class="item-input" value="' + (item.data.title || '') + '" placeholder="Checklist title">' +
                    '<div class="checklist-items-container">' +
                        editTasksHTML +
                    '</div>' +
                    '<button type="button" class="add-checklist-item-btn">+ Add Task</button>' +
                    '<div class="edit-item-buttons">' +
                        '<button class="save-item-btn">Save</button>' +
                        '<button class="cancel-edit-item-btn">Cancel</button>' +
                    '</div>' +
                '</div>';
    };

    ItemView.prototype.openEditForm = function(itemElement) {
        if (!itemElement) return;
        
        var contentElement = itemElement.querySelector('.item-content');
        var editForm = itemElement.querySelector('.edit-item-form');
        
        if (contentElement && editForm) {
            contentElement.style.display = 'none';
            editForm.style.display = 'block';
        }
    };

    ItemView.prototype.closeEditForm = function(itemElement) {
        if (!itemElement) return;

        var contentElement = itemElement.querySelector('.item-content');
        var editForm = itemElement.querySelector('.edit-item-form');

        if (contentElement && editForm) {
            contentElement.style.display = 'block';
            editForm.style.display = 'none';
        }
    };

    return ItemView;
})();