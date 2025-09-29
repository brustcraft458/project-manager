var Card = (function() {
    'use strict';
    
    function Card(id, title, items) {
        this.id = id;
        this.title = title;
        this.items = items || [];
    }

    // Add an item to the card
    Card.prototype.addItem = function(item) {
        this.items.push(item);
        return this;
    };

    // Update an item
    Card.prototype.updateItem = function(itemId, updatedItem) {
        var index = this.items.findIndex(function(item) {
            return item.id === itemId;
        });
        if (index !== -1) {
            // Merge the updated properties
            for (var key in updatedItem) {
                if (updatedItem.hasOwnProperty(key)) {
                    this.items[index][key] = updatedItem[key];
                }
            }
        }
        return this;
    };

    // Delete an item
    Card.prototype.deleteItem = function(itemId) {
        this.items = this.items.filter(function(item) {
            return item.id !== itemId;
        });
        return this;
    };

    // Calculate progress percentage based on checklist items
    Card.prototype.getProgressPercentage = function() {
        var totalChecklistItems = 0;
        var completedChecklistItems = 0;
        
        // Ensure items exists and is an array
        var items = this.items || [];
        
        items.forEach(function(item) {
            // Check if item has the expected structure
            if (item && item.type === 'checklist' && item.data && item.data.tasks) {
                totalChecklistItems += item.data.tasks.length;
                completedChecklistItems += item.data.tasks.filter(function(task) {
                    return task && task.completed;
                }).length;
            }
        });
        
        return totalChecklistItems > 0 ? 
            Math.round((completedChecklistItems / totalChecklistItems) * 100) : 0;
    };

    // Static method to create a new card
    Card.create = function(title) {
        return new Card(Date.now().toString(), title);
    };

    return Card;
})();

// Add isCard method to Card constructor (static method)
Card.isCard = function(obj) {
    return obj instanceof Card || 
           (obj && typeof obj.getProgressPercentage === 'function');
};