var BoardView = (function() {
    'use strict';
    
    function BoardView() {
        // Constructor if needed
    }

    BoardView.prototype.render = function(columns) {
        // Clear all columns
        document.getElementById('pending-cards').innerHTML = '';
        document.getElementById('ongoing-cards').innerHTML = '';
        document.getElementById('finished-cards').innerHTML = '';
        
        // Render cards for each column
        this.renderColumn('pending', columns.pending);
        this.renderColumn('ongoing', columns.ongoing);
        this.renderColumn('finished', columns.finished);
    };

    BoardView.prototype.renderColumn = function(columnId, cards) {
        var columnElement = document.getElementById(columnId + '-cards');
        
        if (cards.length === 0) {
            columnElement.innerHTML = '<div class="empty-state">No cards yet</div>';
            return;
        }
        
        // Cards will be rendered by their individual CardView components
        // This method primarily handles empty state
    };

    return BoardView;
})();