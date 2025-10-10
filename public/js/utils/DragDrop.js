var DragDrop = (function() {
    'use strict';
    
    function DragDrop() {
        this.boardController = null;
        this.draggedCard = null;
        this.dragOverColumn = null;
        this.isDragging = false; // Added dragging state tracking
    }

    DragDrop.prototype.init = function(boardController) {
        this.boardController = boardController;
        this.setupCardDragAndDrop();
        this.setupColumnDropZones();
    };

    DragDrop.prototype.setupCardDragAndDrop = function() {
        var self = this;
        
        document.addEventListener('dragstart', function(e) {
            var card = e.target.closest('.card');
            if (card && !e.target.classList.contains('item')) {
                self.handleCardDragStart(e, card);
            }
        });

        document.addEventListener('dragend', function(e) {
            if (self.draggedCard) {
                self.handleCardDragEnd(e);
            }
        });
    };

    DragDrop.prototype.setupColumnDropZones = function() {
        var self = this;
        var board = document.getElementById('board');
        
        // Use event delegation for dynamic columns
        board.addEventListener('dragover', function(e) {
            var column = e.target.closest('.column');
            if (column) {
                self.handleColumnDragOver(e, column);
            }
        });
        
        board.addEventListener('dragenter', function(e) {
            var column = e.target.closest('.column');
            if (column && column !== self.dragOverColumn) {
                self.handleColumnDragEnter(e, column);
            }
        });
        
        board.addEventListener('dragleave', function(e) {
            var column = e.target.closest('.column');
            if (column && !column.contains(e.relatedTarget)) {
                self.handleColumnDragLeave(e, column);
            }
        });
        
        board.addEventListener('drop', function(e) {
            var column = e.target.closest('.column');
            if (column) {
                self.handleColumnDrop(e, column);
            }
        });
    };

    DragDrop.prototype.handleCardDragStart = function(e, card) {
        this.draggedCard = card;
        this.isDragging = true; // Set dragging state
        var cardId = card.getAttribute('data-card-id');
        var sourceColumn = card.closest('.column').getAttribute('data-column');
        
        e.dataTransfer.setData('text/plain', cardId);
        e.dataTransfer.setData('text/column', sourceColumn);
        
        card.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        
        // Add slight delay for better visual feedback
        setTimeout(() => {
            card.style.opacity = '0.4';
        }, 0);
    };

    DragDrop.prototype.handleCardDragEnd = function(e) {
        this.isDragging = false; // Clear dragging state
        
        if (this.draggedCard) {
            this.draggedCard.classList.remove('dragging');
            this.draggedCard.style.opacity = '1';
            this.draggedCard = null;
        }
        
        // Clean up all drag-over states
        document.querySelectorAll('.column.drag-over').forEach(function(col) {
            col.classList.remove('drag-over');
        });
        this.dragOverColumn = null;
    };

    DragDrop.prototype.handleColumnDragOver = function(e, column) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    };

    DragDrop.prototype.handleColumnDragEnter = function(e, column) {
        e.preventDefault();
        this.dragOverColumn = column;
        column.classList.add('drag-over');
    };

    DragDrop.prototype.handleColumnDragLeave = function(e, column) {
        if (!column.contains(e.relatedTarget)) {
            column.classList.remove('drag-over');
            this.dragOverColumn = null;
        }
    };

    DragDrop.prototype.handleColumnDrop = function(e, column) {
        e.preventDefault();
        column.classList.remove('drag-over');
        this.dragOverColumn = null;
        
        var cardId = e.dataTransfer.getData('text/plain');
        var sourceColumn = e.dataTransfer.getData('text/column');
        var targetColumn = column.getAttribute('data-column');
        
        if (cardId && sourceColumn && targetColumn && sourceColumn !== targetColumn) {
            this.boardController.moveCard(cardId, sourceColumn, targetColumn);
        }
    };

    return DragDrop;
})();