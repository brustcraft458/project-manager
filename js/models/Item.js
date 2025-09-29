var Item = (function() {
    'use strict';
    
    function Item(id, type, data) {
        this.id = id;
        this.type = type;
        this.data = data;
    }

    // Static methods to create different types of items
    Item.createText = function(text) {
        return new Item(Date.now().toString(), 'text', { text: text });
    };

    Item.createDescription = function(description) {
        return new Item(Date.now().toString(), 'description', { description: description });
    };

    Item.createAttachment = function(name, url) {
        return new Item(Date.now().toString(), 'attachment', { name: name, url: url });
    };

    Item.createChecklist = function(title, tasks) {
        tasks = tasks || [];
        return new Item(Date.now().toString(), 'checklist', { 
            title: title, 
            tasks: tasks.map(function(text, index) {
                return {
                    id: Date.now() + index,
                    text: text,
                    completed: false
                };
            })
        });
    };

    return Item;
})();