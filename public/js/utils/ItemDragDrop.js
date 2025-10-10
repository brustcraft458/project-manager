var ItemDragDrop = (function() {
    'use strict';
    
    function ItemDragDrop() {
        this.boardController = null;
        this.draggedItem = null;
        this.sourceCardId = null;
        this.isDragging = false; // Added dragging state tracking
    }

    ItemDragDrop.prototype.init = function(boardController) {
        this.boardController = boardController;
        this.setupItemDragAndDrop();
    };

    ItemDragDrop.prototype.setupItemDragAndDrop = function() {
        var self = this;
        
        document.addEventListener('dragstart', function(e) {
            var item = e.target.closest('.item');
            if (item) {
                self.handleItemDragStart(e, item);
            }
        });

        document.addEventListener('dragover', function(e) {
            e.preventDefault();
            var item = e.target.closest('.item');
            var itemsContainer = e.target.closest('.items-container');
            var card = e.target.closest('.card');
            
            if (item || itemsContainer || card) {
                self.handleItemDragOver(e, item, itemsContainer, card);
            }
        });

        document.addEventListener('dragenter', function(e) {
            var item = e.target.closest('.item');
            var itemsContainer = e.target.closest('.items-container');
            var card = e.target.closest('.card');
            
            if (item) {
                self.handleItemDragEnter(e, item);
            } else if (itemsContainer || card) {
                // Highlight the drop zone for empty cards
                var container = itemsContainer || (card ? card.querySelector('.items-container') : null);
                if (container) {
                    container.classList.add('drag-over-empty');
                }
            }
        });

        document.addEventListener('dragleave', function(e) {
            var item = e.target.closest('.item');
            var itemsContainer = e.target.closest('.items-container');
            var card = e.target.closest('.card');
            
            if (item) {
                self.handleItemDragLeave(e, item);
            }
            
            // Remove highlight from empty card drop zones
            if (itemsContainer || card) {
                var container = itemsContainer || (card ? card.querySelector('.items-container') : null);
                if (container && !container.contains(e.relatedTarget)) {
                    container.classList.remove('drag-over-empty');
                }
            }
        });

        document.addEventListener('drop', function(e) {
            var item = e.target.closest('.item');
            var itemsContainer = e.target.closest('.items-container');
            var card = e.target.closest('.card');
            
            if (item || itemsContainer || card) {
                self.handleItemDrop(e, item, itemsContainer, card);
            }
        });

        document.addEventListener('dragend', function(e) {
            if (self.draggedItem) {
                self.handleItemDragEnd(e);
            }
        });
    };

    ItemDragDrop.prototype.handleItemDragStart = function(e, item) {
        this.draggedItem = item;
        this.isDragging = true; // Set dragging state
        this.sourceCardId = item.closest('.card').getAttribute('data-card-id');
        
        e.dataTransfer.setData('text/plain', item.getAttribute('data-item-id'));
        e.dataTransfer.setData('text/card', this.sourceCardId);
        
        item.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
    };

    ItemDragDrop.prototype.handleItemDragOver = function(e, item, itemsContainer, card) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        
        // Update drop indicator based on position
        if (item && item !== this.draggedItem) {
            this.updateDropIndicator(item, e.clientY);
        }
    };

    ItemDragDrop.prototype.updateDropIndicator = function(item, clientY) {
        var rect = item.getBoundingClientRect();
        var middle = rect.top + rect.height / 2;
        
        // Remove previous indicators
        item.classList.remove('drop-above', 'drop-below');
        
        if (clientY < middle) {
            item.classList.add('drop-above');
        } else {
            item.classList.add('drop-below');
        }
    };

    ItemDragDrop.prototype.handleItemDragEnter = function(e, item) {
        if (item && item !== this.draggedItem) {
            item.classList.add('drag-over');
        }
    };

    ItemDragDrop.prototype.handleItemDragLeave = function(e, item) {
        if (item) {
            item.classList.remove('drag-over', 'drop-above', 'drop-below');
        }
    };

    ItemDragDrop.prototype.handleItemDrop = function(e, targetItem, itemsContainer, card) {
        e.preventDefault();
        e.stopPropagation();
        
        var itemId = e.dataTransfer.getData('text/plain');
        var sourceCardId = e.dataTransfer.getData('text/card');
        
        // Determine target card
        var targetCardElement = card || (itemsContainer ? itemsContainer.closest('.card') : null);
        if (!targetCardElement) return;
        
        var targetCardId = targetCardElement.getAttribute('data-card-id');
        var targetItemsContainer = targetCardElement.querySelector('.items-container');
        
        if (!targetItemsContainer) return;
        
        // Remove all drag-over classes
        this.cleanupDragStates();
        
        if (sourceCardId === targetCardId) {
            // Reorder within same card
            this.handleReorder(targetItem, targetItemsContainer, itemId, targetCardId, e.clientY);
        } else {
            // Move to different card
            this.handleMoveToDifferentCard(itemId, sourceCardId, targetCardId);
        }
    };

    ItemDragDrop.prototype.handleReorder = function(targetItem, itemsContainer, itemId, cardId, clientY) {
        if (targetItem && targetItem !== this.draggedItem) {
            var targetRect = targetItem.getBoundingClientRect();
            var targetMiddle = targetRect.top + targetRect.height / 2;
            
            if (clientY < targetMiddle) {
                // Insert before target item
                itemsContainer.insertBefore(this.draggedItem, targetItem);
            } else {
                // Insert after target item
                itemsContainer.insertBefore(this.draggedItem, targetItem.nextSibling);
            }
        } else if (!targetItem && itemsContainer) {
            // Drop on empty items container - add to the end
            itemsContainer.appendChild(this.draggedItem);
        }
        
        // Update the item order in the model
        this.updateItemOrder(cardId);
    };

    ItemDragDrop.prototype.handleMoveToDifferentCard = function(itemId, sourceCardId, targetCardId) {
        this.boardController.moveItemToCard(itemId, sourceCardId, targetCardId);
    };

    ItemDragDrop.prototype.handleItemDragEnd = function(e) {
        this.isDragging = false; // Clear dragging state
        
        // Restore dragged item
        if (this.draggedItem) {
            this.draggedItem.classList.remove('dragging');
            this.draggedItem = null;
        }
        
        // Remove all drag-over classes
        this.cleanupDragStates();
        
        this.sourceCardId = null;
    };

    ItemDragDrop.prototype.cleanupDragStates = function() {
        // Remove all drag-related classes
        document.querySelectorAll('.item.drag-over, .item.drop-above, .item.drop-below, .items-container.drag-over-empty').forEach(function(element) {
            element.classList.remove('drag-over', 'drop-above', 'drop-below', 'drag-over-empty');
        });
    };

    ItemDragDrop.prototype.updateItemOrder = function(cardId) {
        if (!this.boardController) return;
        
        var itemsContainer = document.getElementById('items-' + cardId);
        if (!itemsContainer) return;
        
        var itemElements = itemsContainer.querySelectorAll('.item');
        var newItemOrder = [];
        
        itemElements.forEach(function(itemElement) {
            var itemId = itemElement.getAttribute('data-item-id');
            newItemOrder.push(itemId);
        });
        
        this.boardController.reorderItems(cardId, newItemOrder);
    };

    return ItemDragDrop;
})();