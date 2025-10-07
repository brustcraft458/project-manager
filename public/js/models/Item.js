var Item = (function() {
    'use strict';
    
    function Item(id, type, data) {
        this.id = id;
        this.type = type;
        this.data = data;
    }

    Item.prototype.createText = function(text) {
        return new Item(this.generateId(), 'text', { text: text });
    };
    
    Item.prototype.createDescription = function(description) {
        return new Item(this.generateId(), 'description', { description: description });
    };
    
    Item.prototype.createAttachment = function(name, url) {
        return new Item(this.generateId(), 'attachment', { name: name, url: url });
    };
    
    Item.prototype.createChecklist = function(title, tasks) {
        var self = this;
        tasks = tasks || [];

        return new Item(self.generateId(), 'checklist', { 
            title: title, 
            tasks: tasks.map(function(text, index) {
                return {
                    id: self.generateId(),
                    text: text,
                    completed: false
                };
            })
        });
    };
    
    // Generate a proper UUID-like ID
    Item.prototype.generateId = function() {
        return 'gen-xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            var r = Math.random() * 16 | 0,
                v = c == 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    };

    return Item;
})();