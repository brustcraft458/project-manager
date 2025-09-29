var ItemDragDrop = (function() {
    'use strict';
    
    function ItemDragDrop() {
        this.cardController = null;
        this.draggedItem = null;
    }

    ItemDragDrop.prototype.init = function(cardController) {
        this.cardController = cardController;
        this.setupItemDragAndDrop();
    };

    ItemDragDrop.prototype.setupItemDragAndDrop = function() {
        var self = this;
        
        document.addEventListener('dragstart', function(e) {
            if (e.target.classList.contains('item')) {
                self.handleItemDragStart(e);
            }
        });

        document.addEventListener('dragover', function(e) {
            if (e.target.classList.contains('item') || e.target.closest('.items-container')) {
                self.handleItemDragOver(e);
            }
        });

        document.addEventListener('dragenter', function(e) {
            if (e.target.classList.contains('item')) {
                self.handleItemDragEnter(e);
            }
        });

        document.addEventListener('dragleave', function(e) {
            if (e.target.classList.contains('item')) {
                self.handleItemDragLeave(e);
            }
        });

        document.addEventListener('drop', function(e) {
            if (e.target.classList.contains('item') || e.target.closest('.items-container')) {
                self.handleItemDrop(e);
            }
        });

        document.addEventListener('dragend', function(e) {
            if (e.target.classList.contains('item')) {
                self.handleItemDragEnd(e);
            }
        });
    };

    ItemDragDrop.prototype.handleItemDragStart = function(e) {
        this.draggedItem = e.target;
        e.dataTransfer.setData('text/plain', e.target.getAttribute('data-item-id'));
        e.target.classList.add('dragging');
        
        // Set drag image to be the item itself
        e.dataTransfer.setDragImage(e.target, e.target.offsetWidth / 2, e.target.offsetHeight / 2);
    };

    ItemDragDrop.prototype.handleItemDragOver = function(e) {
        e.preventDefault();
    };

    ItemDragDrop.prototype.handleItemDragEnter = function(e) {
        e.preventDefault();
        if (e.target.classList.contains('item') && e.target !== this.draggedItem) {
            e.target.classList.add('drag-over');
        }
    };

    ItemDragDrop.prototype.handleItemDragLeave = function(e) {
        if (e.target.classList.contains('item')) {
            e.target.classList.remove('drag-over');
        }
    };

    ItemDragDrop.prototype.handleItemDrop = function(e) {
        e.preventDefault();
        
        var itemsContainer = e.target.closest('.items-container');
        var targetItem = e.target.closest('.item');
        
        if (!itemsContainer) return;
        
        var draggedItemId = e.dataTransfer.getData('text/plain');
        
        if (targetItem && targetItem !== this.draggedItem) {
            // Insert before or after based on mouse position
            var targetRect = targetItem.getBoundingClientRect();
            var targetMiddle = targetRect.top + targetRect.height / 2;
            
            if (e.clientY < targetMiddle) {
                // Insert before target item
                itemsContainer.insertBefore(this.draggedItem, targetItem);
            } else {
                // Insert after target item
                itemsContainer.insertBefore(this.draggedItem, targetItem.nextSibling);
            }
        } else if (!targetItem && itemsContainer) {
            // Drop at the end of the container
            itemsContainer.appendChild(this.draggedItem);
        }
        
        // Update the item order in the model
        this.updateItemOrder(itemsContainer);
    };

    ItemDragDrop.prototype.handleItemDragEnd = function(e) {
        // Remove drag classes
        document.querySelectorAll('.item.dragging, .item.drag-over').forEach(function(item) {
            item.classList.remove('dragging', 'drag-over');
        });
        this.draggedItem = null;
    };

    ItemDragDrop.prototype.updateItemOrder = function(itemsContainer) {
        if (!this.cardController) return;
        
        var itemElements = itemsContainer.querySelectorAll('.item');
        var newItemOrder = [];
        
        itemElements.forEach(function(itemElement) {
            var itemId = itemElement.getAttribute('data-item-id');
            newItemOrder.push(itemId);
        });
        
        // Update the card model with the new item order
        this.cardController.reorderItems(newItemOrder);
    };

    return ItemDragDrop;
})();