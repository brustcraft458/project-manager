var BoardView = (function() {
    'use strict';
    
    function BoardView() {}

    BoardView.prototype.render = function(columns) {
        var boardHTML = this.generateBoardHTML(columns);
        document.getElementById('board').innerHTML = boardHTML;
    };

    BoardView.prototype.generateBoardHTML = function(columns) {
        return '<div class="column" data-column="pending">' +
                    '<div class="column-header">' +
                        '<h3 class="column-title">Pending</h3>' +
                    '</div>' +
                    '<div class="cards-container" id="pending-cards">' +
                        this.generateCardsHTML(columns.pending, 'pending') +
                    '</div>' +
                '</div>' +
                '<div class="column" data-column="ongoing">' +
                    '<div class="column-header">' +
                        '<h3 class="column-title">Ongoing</h3>' +
                    '</div>' +
                    '<div class="cards-container" id="ongoing-cards">' +
                        this.generateCardsHTML(columns.ongoing, 'ongoing') +
                    '</div>' +
                '</div>' +
                '<div class="column" data-column="finished">' +
                    '<div class="column-header">' +
                        '<h3 class="column-title">Finished</h3>' +
                    '</div>' +
                    '<div class="cards-container" id="finished-cards">' +
                        this.generateCardsHTML(columns.finished, 'finished') +
                    '</div>' +
                '</div>';
    };

    BoardView.prototype.generateCardsHTML = function(cards, columnId) {
        if (!cards || cards.length === 0) {
            return '<div class="empty-state">No cards yet</div>';
        }

        var cardView = new CardView();
        return cards.map(function(card) {
            return cardView.generateCardHTML(card, columnId);
        }).join('');
    };

    return BoardView;
})();