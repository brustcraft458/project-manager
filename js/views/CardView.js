var CardView = (function() {
    'use strict';
    
    function CardView() {}

    CardView.prototype.generateCardHTML = function(card, columnId) {
        var progressPercentage = card.getProgressPercentage();
        var progressHTML = progressPercentage > 0 ? 
            '<div class="progress-container">' +
                '<div class="progress-bar" style="width: ' + progressPercentage + '%"></div>' +
            '</div>' : '';
    
        return '<div class="card" data-card-id="' + card.id + '" draggable="true">' +
                    '<div class="card-header">' +
                        '<div class="card-title">' + this.escapeHTML(card.title) + '</div>' +
                        '<div class="card-actions">' +
                            '<button class="card-action-btn edit-card-btn">✏️</button>' +
                            '<button class="card-action-btn delete-card-btn">🗑️</button>' +
                        '</div>' +
                    '</div>' +
                    progressHTML +
                    '<div class="items-container" id="items-' + card.id + '">' +
                        this.generateItemsHTML(card.items, card.id) +
                    '</div>' +
                    '<div class="add-item-placeholder">+ Add an item</div>' +
                    '<div class="add-item-form" style="display: none;">' +
                        '<select class="item-type-selector">' +
                            '<option value="text">Text Field</option>' +
                            '<option value="description">Description Field</option>' +
                            '<option value="attachment">Attachment</option>' +
                            '<option value="checklist">Checklist</option>' +
                        '</select>' +
                        '<div class="item-form-fields">' +
                            '<input type="text" class="item-input" placeholder="Enter text">' +
                        '</div>' +
                        '<div class="add-item-buttons">' +
                            '<button class="add-item-btn">Add</button>' +
                            '<button class="cancel-item-btn">Cancel</button>' +
                        '</div>' +
                    '</div>' +
                '</div>';
    };

    CardView.prototype.generateItemsHTML = function(items, cardId) {
        var itemView = new ItemView();
        return items.map(function(item) {
            return itemView.generateItemHTML(item, cardId);
        }).join('');
    };

    CardView.prototype.escapeHTML = function(str) {
        if (!str) return '';
        return str.toString()
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    };

    return CardView;
})();