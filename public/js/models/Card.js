var Card = (function() {
    'use strict';
    
    function Card(id, title, items) {
        this.id = id;
        this.title = title;
        this.items = items || [];
    }

    // Keep other methods but ensure they work with plain objects
    Card.prototype.addItem = function(item) {
        this.items.push(item);
        return this;
    };

    Card.prototype.updateItem = function(itemId, updatedItem) {
        var index = this.items.findIndex(function(item) {
            return item.id === itemId;
        });
        if (index !== -1) {
            for (var key in updatedItem) {
                if (updatedItem.hasOwnProperty(key)) {
                    this.items[index][key] = updatedItem[key];
                }
            }
        }
        return this;
    };

    Card.prototype.deleteItem = function(itemId) {
        this.items = this.items.filter(function(item) {
            return item.id !== itemId;
        });
        return this;
    };

    Card.prototype.getProgressPercentage = function() {
        var totalChecklistItems = 0;
        var completedChecklistItems = 0;
        
        var items = this.items || [];
        
        items.forEach(function(item) {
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

    Card.create = function(title) {
        return new Card(Date.now().toString(), title);
    };

    return Card;
})();