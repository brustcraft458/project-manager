var ItemView = (function() {
    'use strict';
    
    function ItemView() {}
    
    ItemView.prototype.generateItemHTML = function(item, cardId) {
        switch (item.type) {
            case 'text':
                return this.generateTextItemHTML(item, cardId);
            case 'description':
                return this.generateDescriptionItemHTML(item, cardId);
            case 'attachment':
                return this.generateAttachmentItemHTML(item, cardId);
            case 'checklist':
                return this.generateChecklistItemHTML(item, cardId);
            default:
                return '';
        }
    };

    ItemView.prototype.generateTextItemHTML = function(item, cardId) {
        return '<div class="item" data-item-id="' + item.id + '" draggable="true">' +
                    '<div class="item-header">' +
                        '<span class="item-type">Text</span>' +
                        '<div>' +
                            '<button class="card-action-btn edit-item-btn">✏️</button>' +
                            '<button class="card-action-btn delete-item-btn">🗑️</button>' +
                        '</div>' +
                    '</div>' +
                    '<div class="item-content">' +
                        '<div class="item-text">' + this.escapeHTML(item.data.text) + '</div>' +
                    '</div>' +
                    '<div class="edit-item-form" style="display: none;">' +
                        '<input type="text" class="item-input" value="' + this.escapeHTML(item.data.text) + '" placeholder="Enter text">' +
                        '<div class="edit-item-buttons">' +
                            '<button class="save-item-btn">Save</button>' +
                            '<button class="cancel-edit-item-btn">Cancel</button>' +
                        '</div>' +
                    '</div>' +
                '</div>';
    };

    ItemView.prototype.generateDescriptionItemHTML = function(item, cardId) {
        return '<div class="item" data-item-id="' + item.id + '" draggable="true">' +
                    '<div class="item-header">' +
                        '<span class="item-type">Description</span>' +
                        '<div>' +
                            '<button class="card-action-btn edit-item-btn">✏️</button>' +
                            '<button class="card-action-btn delete-item-btn">🗑️</button>' +
                        '</div>' +
                    '</div>' +
                    '<div class="item-content">' +
                        '<div class="item-description">' + this.escapeHTML(item.data.description) + '</div>' +
                    '</div>' +
                    '<div class="edit-item-form" style="display: none;">' +
                        '<textarea class="item-textarea" placeholder="Description">' + this.escapeHTML(item.data.description) + '</textarea>' +
                        '<div class="edit-item-buttons">' +
                            '<button class="save-item-btn">Save</button>' +
                            '<button class="cancel-edit-item-btn">Cancel</button>' +
                        '</div>' +
                    '</div>' +
                '</div>';
    };

    ItemView.prototype.generateAttachmentItemHTML = function(item, cardId) {
        var urlsHTML = '';
        if (item.data.urls && item.data.urls.length > 0) {
            urlsHTML = item.data.urls.map(function(url) {
                // var isImage = /\.(jpg|jpeg|png|gif|bmp|svg|webp)$/i.test(url);
                var imageHTML = '<img src="' + this.escapeHTML(url) + '" alt="Attachment" class="attachment-image" style="display: none" onload="this.style.display=\'block\'">'
                
                return '<div class="attachment-url">' +
                            '<a href="' + this.escapeHTML(url) + '" target="_blank" class="attachment-link">' + '<span class="attachment-icon">📎</span>' + this.escapeHTML(url) + '</a>' +
                            imageHTML +
                        '</div>';
            }.bind(this)).join('');
        }
    
        var editUrlsHTML = '';
        if (item.data.urls && item.data.urls.length > 0) {
            editUrlsHTML = item.data.urls.map(function(url, index) {
                return '<div class="checklist-item-input">' +  // Use same class as checklist
                            '<input type="text" value="' + this.escapeHTML(url) + '" placeholder="URL ' + (index + 1) + '">' +
                            '<button type="button" class="remove-checklist-item">❌</button>' +  // Use same class as checklist
                        '</div>';
            }.bind(this)).join('');
        }
    
        return '<div class="item" data-item-id="' + item.id + '" draggable="true">' +
                    '<div class="item-header">' +
                        '<span class="item-type">Attachment</span>' +
                        '<div>' +
                            '<button class="card-action-btn edit-item-btn">✏️</button>' +
                            '<button class="card-action-btn delete-item-btn">🗑️</button>' +
                        '</div>' +
                    '</div>' +
                    '<div class="item-content">' +
                        '<div class="item-text">' + this.escapeHTML(item.data.title) + '</div>' +
                        '<div class="item-attachment">' +
                            urlsHTML +
                        '</div>' +
                    '</div>' +
                    '<div class="edit-item-form" style="display: none;">' +
                        '<input type="text" class="item-input" value="' + this.escapeHTML(item.data.title) + '" placeholder="Attachment title">' +
                        '<div class="checklist-items-container">' +  // Use same class as checklist
                            editUrlsHTML +
                        '</div>' +
                        '<button type="button" class="add-checklist-item-btn">+ Add URL</button>' +  // Use same class as checklist
                        '<div class="edit-item-buttons">' +
                            '<button class="save-item-btn">Save</button>' +
                            '<button class="cancel-edit-item-btn">Cancel</button>' +
                        '</div>' +
                    '</div>' +
                '</div>';
    };

    ItemView.prototype.generateChecklistItemHTML = function(item, cardId) {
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
                            '<span class="checklist-text ' + (task.completed ? 'completed' : '') + '">' + 
                                this.escapeHTML(task.text) + 
                            '</span>' +
                        '</div>';
            }.bind(this)).join('');
        }
        
        var editTasksHTML = '';
        if (item.data.tasks) {
            editTasksHTML = item.data.tasks.map(function(task, index) {
                return '<div class="checklist-item-input">' +
                            '<input type="text" value="' + this.escapeHTML(task.text) + '" placeholder="Task ' + (index + 1) + '">' +
                            '<button type="button" class="remove-checklist-item">❌</button>' +
                        '</div>';
            }.bind(this)).join('');
        }
        
        return '<div class="item" data-item-id="' + item.id + '" draggable="true">' +
                    '<div class="item-header">' +
                        '<span class="item-type">Checklist</span>' +
                        '<div>' +
                            '<button class="card-action-btn edit-item-btn">✏️</button>' +
                            '<button class="card-action-btn delete-item-btn">🗑️</button>' +
                        '</div>' +
                    '</div>' +
                    '<div class="item-content">' +
                        '<div class="item-text">' + this.escapeHTML(item.data.title) + '</div>' +
                        '<div class="checklist">' +
                            '<div class="checklist-title">Progress: ' + completedTasks + '/' + totalTasks + ' (' + checklistProgress + '%)</div>' +
                            tasksHTML +
                        '</div>' +
                    '</div>' +
                    '<div class="edit-item-form" style="display: none;">' +
                        '<input type="text" class="item-input" value="' + this.escapeHTML(item.data.title) + '" placeholder="Checklist title">' +
                        '<div class="checklist-items-container">' +
                            editTasksHTML +
                        '</div>' +
                        '<button type="button" class="add-checklist-item-btn">+ Add Task</button>' +
                        '<div class="edit-item-buttons">' +
                            '<button class="save-item-btn">Save</button>' +
                            '<button class="cancel-edit-item-btn">Cancel</button>' +
                        '</div>' +
                    '</div>' +
                '</div>';
    };

    ItemView.prototype.escapeHTML = function(str) {
        if (!str) return '';
        return str.toString()
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    };

    return ItemView;
})();