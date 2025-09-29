var CardView = (function() {
    'use strict';
    
    function CardView() {
        // Constructor if needed
    }

    CardView.prototype.render = function(card, columnId) {
        var columnElement = document.getElementById(columnId + '-cards');
        
        // Remove empty state if present
        var emptyState = columnElement.querySelector('.empty-state');
        if (emptyState) {
            emptyState.remove();
        }
        
        var cardElement = this.createCardElement(card, columnId);
        columnElement.appendChild(cardElement);
    };

    CardView.prototype.createCardElement = function(card, columnId) {
        var cardDiv = document.createElement('div');
        cardDiv.className = 'card';
        cardDiv.draggable = true;
        cardDiv.setAttribute('data-card-id', card.id);
        
        // Calculate progress percentage based on checklist items
        var progressPercentage = card.getProgressPercentage();
        
        cardDiv.innerHTML = this.getCardHTML(card, progressPercentage);
        
        return cardDiv;
    };

    CardView.prototype.getCardHTML = function(card, progressPercentage) {
        var progressHTML = progressPercentage > 0 ? 
            '<div class="progress-container">' +
                '<div class="progress-bar" style="width: ' + progressPercentage + '%"></div>' +
            '</div>' : '';
        
        return '<div class="card-header">' +
                    '<div class="card-title">' + card.title + '</div>' +
                    '<div class="card-actions">' +
                        '<button class="card-action-btn edit-card-btn">✏️</button>' +
                        '<button class="card-action-btn delete-card-btn">🗑️</button>' +
                    '</div>' +
                '</div>' +
                progressHTML +
                '<div class="items-container" id="items-' + card.id + '">' +
                    // Items will be rendered by ItemView
                '</div>' +
                '<div class="add-item-placeholder">+ Add an item</div>' +
                '<div class="add-item-form">' +
                    '<select class="item-type-selector">' +
                        '<option value="text">Text Field</option>' +
                        '<option value="description">Description Field</option>' +
                        '<option value="attachment">Attachment</option>' +
                        '<option value="checklist">Checklist</option>' +
                    '</select>' +
                    '<div class="item-form-fields">' +
                        // Dynamic fields will be inserted here
                    '</div>' +
                    '<div class="add-item-buttons">' +
                        '<button class="add-item-btn">Add</button>' +
                        '<button class="cancel-item-btn">Cancel</button>' +
                    '</div>' +
                '</div>';
    };

    CardView.prototype.updateCardTitle = function(cardId, title) {
        var cardElement = document.querySelector('[data-card-id="' + cardId + '"]');
        if (cardElement) {
            cardElement.querySelector('.card-title').textContent = title;
        }
    };

    return CardView;
})();