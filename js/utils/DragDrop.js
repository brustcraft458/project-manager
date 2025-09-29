var DragDrop = (function() {
    'use strict';
    
    function DragDrop() {
        this.boardController = null;
    }

    DragDrop.prototype.init = function(boardController) {
        this.boardController = boardController;
        this.setupCardDragAndDrop();
        this.setupColumnDropZones();
    };

    DragDrop.prototype.setupCardDragAndDrop = function() {
        var self = this;
        
        document.addEventListener('dragstart', function(e) {
            // Only handle card drag events, ignore item drag events
            if (e.target.classList.contains('card') && !e.target.classList.contains('item')) {
                self.handleCardDragStart(e);
            }
        });

        document.addEventListener('dragend', function(e) {
            // Only handle card drag events, ignore item drag events
            if (e.target.classList.contains('card') && !e.target.classList.contains('item')) {
                self.handleCardDragEnd(e);
            }
        });
    };

    DragDrop.prototype.setupColumnDropZones = function() {
        var self = this;
        var columns = document.querySelectorAll('.column');
        
        columns.forEach(function(column) {
            column.addEventListener('dragover', self.handleColumnDragOver);
            column.addEventListener('dragenter', self.handleColumnDragEnter);
            column.addEventListener('dragleave', self.handleColumnDragLeave);
            column.addEventListener('drop', function(e) {
                self.handleColumnDrop(e);
            });
        });
    };

    DragDrop.prototype.handleCardDragStart = function(e) {
        // Make sure we're only dragging cards, not items
        if (!e.target.classList.contains('card') || e.target.classList.contains('item')) {
            return;
        }
        
        e.dataTransfer.setData('text/plain', e.target.getAttribute('data-card-id'));
        e.dataTransfer.setData('text/column', e.target.closest('.column').getAttribute('data-column'));
        e.target.classList.add('dragging');
        
        // Set drag image to be the card itself
        e.dataTransfer.setDragImage(e.target, e.target.offsetWidth / 2, e.target.offsetHeight / 2);
    };

    DragDrop.prototype.handleCardDragEnd = function(e) {
        // Make sure we're only handling cards, not items
        if (!e.target.classList.contains('card') || e.target.classList.contains('item')) {
            return;
        }
        
        e.target.classList.remove('dragging');
        
        // Remove drag-over class from all columns
        document.querySelectorAll('.column').forEach(function(col) {
            col.classList.remove('drag-over');
        });
    };

    DragDrop.prototype.handleColumnDragOver = function(e) {
        e.preventDefault();
    };

    DragDrop.prototype.handleColumnDragEnter = function(e) {
        e.preventDefault();
        e.target.closest('.column').classList.add('drag-over');
    };

    DragDrop.prototype.handleColumnDragLeave = function(e) {
        // Only remove class if leaving the column (not just moving between children)
        if (!e.currentTarget.contains(e.relatedTarget)) {
            e.currentTarget.classList.remove('drag-over');
        }
    };

    DragDrop.prototype.handleColumnDrop = function(e) {
        e.preventDefault();
        var column = e.currentTarget;
        column.classList.remove('drag-over');
        
        var cardId = e.dataTransfer.getData('text/plain');
        var sourceColumn = e.dataTransfer.getData('text/column');
        var targetColumn = column.getAttribute('data-column');
        
        // Additional safety check to ensure we have valid data
        if (cardId && sourceColumn && targetColumn && sourceColumn !== targetColumn) {
            this.boardController.moveCard(cardId, sourceColumn, targetColumn);
        }
    };

    return DragDrop;
})();