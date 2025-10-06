var Item = (function() {
    'use strict';
    
    function Item(id, type, data) {
        this.id = id;
        this.type = type;
        this.data = data;
    }

    Item.createText = function(text) {
        return new Item(this.generateId(), 'text', { text: text });
    };
    
    Item.createDescription = function(description) {
        return new Item(this.generateId(), 'description', { description: description });
    };
    
    Item.createAttachment = function(name, url) {
        return new Item(this.generateId(), 'attachment', { name: name, url: url });
    };
    
    Item.createChecklist = function(title, tasks) {
        tasks = tasks || [];
        return new Item(this.generateId(), 'checklist', { 
            title: title, 
            tasks: tasks.map(function(text, index) {
                return {
                    id: Item.generateId(),
                    text: text,
                    completed: false
                };
            })
        });
    };
    
    // Generate a proper UUID-like ID
    Item.generateId = function() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            var r = Math.random() * 16 | 0,
                v = c == 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    };

    return Item;
})();