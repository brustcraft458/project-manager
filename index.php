<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Himatif Project Plan</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }

        body {
            background-color: #f4f5f7;
            color: #172b4d;
            padding: 20px;
            min-height: 100vh;
        }

        .container {
            max-width: 1400px;
            margin: 0 auto;
        }

        header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
            padding-bottom: 15px;
            border-bottom: 1px solid #e0e0e0;
        }

        h1 {
            color: #172b4d;
            font-weight: 600;
        }

        .add-card-btn {
            background-color: #0079bf;
            color: white;
            border: none;
            padding: 8px 16px;
            border-radius: 3px;
            cursor: pointer;
            font-weight: 500;
            transition: background-color 0.2s;
        }

        .add-card-btn:hover {
            background-color: #026aa7;
        }

        .board {
            display: flex;
            gap: 15px;
            overflow-x: auto;
            padding-bottom: 10px;
        }

        .column {
            background-color: #ebecf0;
            border-radius: 3px;
            min-width: 300px;
            max-width: 300px;
            padding: 10px;
            display: flex;
            flex-direction: column;
            gap: 10px;
        }

        .column-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 0 8px;
            margin-bottom: 5px;
        }

        .column-title {
            font-weight: 600;
            font-size: 14px;
            color: #5e6c84;
        }

        .cards-container {
            display: flex;
            flex-direction: column;
            gap: 10px;
            min-height: 10px;
        }

        .card {
            background-color: white;
            border-radius: 3px;
            padding: 10px;
            box-shadow: 0 1px 0 rgba(9, 30, 66, 0.25);
            cursor: pointer;
            display: flex;
            flex-direction: column;
            gap: 8px;
        }

        .card-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
        }

        .card-title {
            font-weight: 600;
            font-size: 14px;
            flex-grow: 1;
            margin-right: 10px;
            word-break: break-word;
        }

        .card-actions {
            display: flex;
            gap: 5px;
        }

        .card-action-btn {
            background: none;
            border: none;
            cursor: pointer;
            color: #5e6c84;
            font-size: 14px;
            padding: 2px 4px;
            border-radius: 3px;
        }

        .card-action-btn:hover {
            background-color: rgba(9, 30, 66, 0.08);
            color: #172b4d;
        }

        .items-container {
            display: flex;
            flex-direction: column;
            gap: 10px;
            margin-top: 5px;
        }

        .item {
            border: 1px solid #dfe1e6;
            border-radius: 3px;
            padding: 8px;
            background-color: #fafbfc;
            cursor: grab;
            transition: transform 0.2s;
        }

        .item:active {
            cursor: grabbing;
        }

        .item.dragging {
            opacity: 0.5;
            transform: rotate(5deg);
        }

        .item.drag-over {
            border: 2px dashed #0079bf;
            background-color: rgba(0, 121, 191, 0.1);
        }

        .item-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 5px;
        }

        .item-type {
            font-size: 11px;
            color: #5e6c84;
            background-color: #e0e0e0;
            padding: 2px 6px;
            border-radius: 3px;
        }

        .item-content {
            margin-top: 5px;
        }

        .item-text {
            font-size: 13px;
            word-break: break-word;
        }

        .item-description {
            font-size: 12px;
            color: #5e6c84;
            margin-top: 5px;
            white-space: pre-wrap;
        }

        .item-attachment {
            margin-top: 5px;
            display: flex;
            flex-direction: column;
            gap: 5px;
        }

        .attachment-image {
            max-width: 100%;
            max-height: 200px;
            border-radius: 3px;
            margin-top: 5px;
        }

        .attachment-icon {
            color: #5e6c84;
        }

        .attachment-link {
            font-size: 12px;
            color: #0079bf;
            text-decoration: none;
        }

        .attachment-link:hover {
            text-decoration: underline;
        }

        .checklist {
            margin-top: 5px;
        }

        .checklist-title {
            font-size: 12px;
            font-weight: 600;
            margin-bottom: 5px;
        }

        .checklist-item {
            display: flex;
            align-items: center;
            gap: 5px;
            margin-bottom: 3px;
            padding: 3px;
            border-radius: 3px;
        }

        .checklist-item:hover {
            background-color: rgba(9, 30, 66, 0.04);
        }

        .checklist-checkbox {
            cursor: pointer;
        }

        .checklist-text {
            font-size: 12px;
            flex-grow: 1;
            padding: 2px;
            border: 1px solid transparent;
            border-radius: 3px;
        }

        .checklist-text.completed {
            text-decoration: line-through;
            color: #5e6c84;
        }

        .checklist-text.editing {
            border: 1px solid #0079bf;
            background-color: white;
        }

        .progress-container {
            height: 6px;
            background-color: #e0e0e0;
            border-radius: 3px;
            margin-top: 5px;
            overflow: hidden;
        }

        .progress-bar {
            height: 100%;
            background-color: #5aac44;
            border-radius: 3px;
            width: 0%;
            transition: width 0.3s ease;
        }

        .add-item-form, .edit-item-form {
            display: none;
            margin-top: 10px;
            border: 1px solid #dfe1e6;
            border-radius: 3px;
            padding: 10px;
            background-color: #fafbfc;
        }

        .item-type-selector {
            width: 100%;
            padding: 6px;
            border: 1px solid #dfe1e6;
            border-radius: 3px;
            font-size: 13px;
            margin-bottom: 8px;
        }

        .item-input {
            width: 100%;
            padding: 8px;
            border: 1px solid #dfe1e6;
            border-radius: 3px;
            font-size: 13px;
            margin-bottom: 8px;
        }

        .item-textarea {
            width: 100%;
            padding: 8px;
            border: 1px solid #dfe1e6;
            border-radius: 3px;
            font-size: 13px;
            margin-bottom: 8px;
            resize: vertical;
            min-height: 60px;
        }

        .checklist-items-container {
            margin-bottom: 8px;
        }

        .checklist-item-input {
            display: flex;
            align-items: center;
            gap: 5px;
            margin-bottom: 5px;
        }

        .checklist-item-input input {
            flex-grow: 1;
            padding: 5px;
            border: 1px solid #dfe1e6;
            border-radius: 3px;
            font-size: 12px;
        }

        .remove-checklist-item {
            background: none;
            border: none;
            color: #5e6c84;
            cursor: pointer;
            font-size: 12px;
        }

        .add-checklist-item-btn {
            background: none;
            border: none;
            color: #5e6c84;
            cursor: pointer;
            font-size: 12px;
            padding: 5px;
            border-radius: 3px;
        }

        .add-checklist-item-btn:hover {
            background-color: rgba(9, 30, 66, 0.08);
        }

        .add-item-buttons, .edit-item-buttons {
            display: flex;
            gap: 8px;
        }

        .add-item-btn, .save-item-btn {
            background-color: #0079bf;
            color: white;
            border: none;
            padding: 6px 12px;
            border-radius: 3px;
            cursor: pointer;
            font-size: 14px;
        }

        .cancel-item-btn, .cancel-edit-item-btn {
            background: none;
            border: none;
            color: #5e6c84;
            cursor: pointer;
            font-size: 14px;
            padding: 6px 12px;
        }

        .add-item-placeholder {
            color: #5e6c84;
            font-size: 14px;
            padding: 8px;
            cursor: pointer;
            border-radius: 3px;
            text-align: center;
            border: 1px dashed #dfe1e6;
        }

        .add-item-placeholder:hover {
            background-color: rgba(9, 30, 66, 0.08);
            color: #172b4d;
        }

        .dragging {
            opacity: 0.5;
            transform: rotate(5deg);
        }

        .drag-over {
            background-color: rgba(9, 30, 66, 0.04);
            border-radius: 3px;
        }

        .modal {
            display: none;
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.5);
            justify-content: center;
            align-items: center;
            z-index: 1000;
        }

        .modal-content {
            background-color: white;
            padding: 20px;
            border-radius: 3px;
            width: 90%;
            max-width: 500px;
            box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
        }

        .modal h2 {
            margin-bottom: 15px;
            color: #172b4d;
        }

        .modal-input {
            width: 100%;
            padding: 10px;
            border: 1px solid #dfe1e6;
            border-radius: 3px;
            font-size: 14px;
            margin-bottom: 15px;
        }

        .modal-buttons {
            display: flex;
            justify-content: flex-end;
            gap: 10px;
        }

        .modal-btn {
            padding: 8px 16px;
            border: none;
            border-radius: 3px;
            cursor: pointer;
            font-weight: 500;
        }

        .modal-btn-primary {
            background-color: #0079bf;
            color: white;
        }

        .modal-btn-secondary {
            background-color: rgba(9, 30, 66, 0.04);
            color: #172b4d;
        }

        .empty-state {
            text-align: center;
            padding: 20px;
            color: #5e6c84;
            font-style: italic;
        }

        @media (max-width: 768px) {
            .board {
                flex-direction: column;
                align-items: center;
            }
            
            .column {
                min-width: 100%;
                max-width: 100%;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <header>
            <h1>Himatif Project Plan</h1>
            <button class="add-card-btn" id="addCardBtn">Add Card</button>
        </header>
        
        <div class="board" id="board">
            <div class="column" data-column="pending">
                <div class="column-header">
                    <h3 class="column-title">Pending</h3>
                </div>
                <div class="cards-container" id="pending-cards">
                    <!-- Cards will be added here dynamically -->
                </div>
            </div>
            
            <div class="column" data-column="ongoing">
                <div class="column-header">
                    <h3 class="column-title">Ongoing</h3>
                </div>
                <div class="cards-container" id="ongoing-cards">
                    <!-- Cards will be added here dynamically -->
                </div>
            </div>
            
            <div class="column" data-column="finished">
                <div class="column-header">
                    <h3 class="column-title">Finished</h3>
                </div>
                <div class="cards-container" id="finished-cards">
                    <!-- Cards will be added here dynamically -->
                </div>
            </div>
        </div>
    </div>

    <!-- Modal for creating/editing cards -->
    <div class="modal" id="cardModal">
        <div class="modal-content">
            <h2 id="modalTitle">Add New Card</h2>
            <input type="text" class="modal-input" id="cardTitleInput" placeholder="Enter card title">
            <div class="modal-buttons">
                <button class="modal-btn modal-btn-secondary" id="cancelCardBtn">Cancel</button>
                <button class="modal-btn modal-btn-primary" id="saveCardBtn">Save</button>
            </div>
        </div>
    </div>

    <script>
        // Data structure to hold our board state
        let boardData = {
            pending: [],
            ongoing: [],
            finished: []
        };

        // DOM elements
        const board = document.getElementById('board');
        const addCardBtn = document.getElementById('addCardBtn');
        const cardModal = document.getElementById('cardModal');
        const modalTitle = document.getElementById('modalTitle');
        const cardTitleInput = document.getElementById('cardTitleInput');
        const cancelCardBtn = document.getElementById('cancelCardBtn');
        const saveCardBtn = document.getElementById('saveCardBtn');

        // Current card being edited (null for new cards)
        let currentCard = null;

        // Initialize the application
        function init() {
            loadFromLocalStorage();
            renderBoard();
            setupEventListeners();
        }

        // Load data from localStorage
        function loadFromLocalStorage() {
            const savedData = localStorage.getItem('kanbanBoard');
            if (savedData) {
                boardData = JSON.parse(savedData);
            }
        }

        // Save data to localStorage
        function saveToLocalStorage() {
            localStorage.setItem('kanbanBoard', JSON.stringify(boardData));
        }

        // Render the entire board based on boardData
        function renderBoard() {
            // Clear all columns
            document.getElementById('pending-cards').innerHTML = '';
            document.getElementById('ongoing-cards').innerHTML = '';
            document.getElementById('finished-cards').innerHTML = '';
            
            // Render cards for each column
            renderColumn('pending');
            renderColumn('ongoing');
            renderColumn('finished');
        }

        // Render a specific column
        function renderColumn(columnId) {
            const columnElement = document.getElementById(`${columnId}-cards`);
            const cards = boardData[columnId];
            
            if (cards.length === 0) {
                columnElement.innerHTML = '<div class="empty-state">No cards yet</div>';
                return;
            }
            
            cards.forEach(card => {
                const cardElement = createCardElement(card, columnId);
                columnElement.appendChild(cardElement);
            });
        }

        // Create a card element
        function createCardElement(card, columnId) {
            const cardDiv = document.createElement('div');
            cardDiv.className = 'card';
            cardDiv.draggable = true;
            cardDiv.dataset.cardId = card.id;
            
            // Calculate progress percentage based on checklist items
            let totalChecklistItems = 0;
            let completedChecklistItems = 0;
            
            card.items.forEach(item => {
                if (item.type === 'checklist') {
                    totalChecklistItems += item.data.tasks.length;
                    completedChecklistItems += item.data.tasks.filter(task => task.completed).length;
                }
            });
            
            const progressPercentage = totalChecklistItems > 0 ? 
                Math.round((completedChecklistItems / totalChecklistItems) * 100) : 0;
            
            cardDiv.innerHTML = `
                <div class="card-header">
                    <div class="card-title">${card.title}</div>
                    <div class="card-actions">
                        <button class="card-action-btn edit-card-btn">✏️</button>
                        <button class="card-action-btn delete-card-btn">🗑️</button>
                    </div>
                </div>
                ${progressPercentage > 0 ? `
                    <div class="progress-container">
                        <div class="progress-bar" style="width: ${progressPercentage}%"></div>
                    </div>
                ` : ''}
                <div class="items-container" id="items-${card.id}">
                    ${card.items.map(item => renderItem(item)).join('')}
                </div>
                <div class="add-item-placeholder">+ Add an item</div>
                <div class="add-item-form">
                    <select class="item-type-selector">
                        <option value="text">Text Field</option>
                        <option value="description">Description Field</option>
                        <option value="attachment">Attachment</option>
                        <option value="checklist">Checklist</option>
                    </select>
                    <div class="item-form-fields">
                        <!-- Dynamic fields will be inserted here -->
                    </div>
                    <div class="add-item-buttons">
                        <button class="add-item-btn">Add</button>
                        <button class="cancel-item-btn">Cancel</button>
                    </div>
                </div>
            `;
            
            // Add event listeners for this card
            setupCardEventListeners(cardDiv, card.id, columnId);
            
            return cardDiv;
        }

        // Render an item based on its type
        function renderItem(item) {
            switch (item.type) {
                case 'text':
                    return `
                        <div class="item" data-item-id="${item.id}" draggable="true">
                            <div class="item-header">
                                <span class="item-type">Text</span>
                                <div>
                                    <button class="card-action-btn edit-item-btn">✏️</button>
                                    <button class="card-action-btn delete-item-btn">🗑️</button>
                                </div>
                            </div>
                            <div class="item-content">
                                <div class="item-text">${item.data.text}</div>
                            </div>
                            <div class="edit-item-form">
                                <input type="text" class="item-input" value="${item.data.text}" placeholder="Enter text">
                                <div class="edit-item-buttons">
                                    <button class="save-item-btn">Save</button>
                                    <button class="cancel-edit-item-btn">Cancel</button>
                                </div>
                            </div>
                        </div>
                    `;
                case 'description':
                    return `
                        <div class="item" data-item-id="${item.id}" draggable="true">
                            <div class="item-header">
                                <span class="item-type">Description</span>
                                <div>
                                    <button class="card-action-btn edit-item-btn">✏️</button>
                                    <button class="card-action-btn delete-item-btn">🗑️</button>
                                </div>
                            </div>
                            <div class="item-content">
                                <div class="item-description">${item.data.description}</div>
                            </div>
                            <div class="edit-item-form">
                                <textarea class="item-textarea" placeholder="Description">${item.data.description}</textarea>
                                <div class="edit-item-buttons">
                                    <button class="save-item-btn">Save</button>
                                    <button class="cancel-edit-item-btn">Cancel</button>
                                </div>
                            </div>
                        </div>
                    `;
                case 'attachment':
                    const isImage = /\.(jpg|jpeg|png|gif|bmp|svg|webp)$/i.test(item.data.url);
                    return `
                        <div class="item" data-item-id="${item.id}" draggable="true">
                            <div class="item-header">
                                <span class="item-type">Attachment</span>
                                <div>
                                    <button class="card-action-btn edit-item-btn">✏️</button>
                                    <button class="card-action-btn delete-item-btn">🗑️</button>
                                </div>
                            </div>
                            <div class="item-content">
                                <div class="item-text">${item.data.name}</div>
                                <div class="item-attachment">
                                    <span class="attachment-icon">📎</span>
                                    <a href="${item.data.url}" target="_blank" class="attachment-link">${item.data.url}</a>
                                    ${isImage ? `<img src="${item.data.url}" alt="${item.data.name}" class="attachment-image">` : ''}
                                </div>
                            </div>
                            <div class="edit-item-form">
                                <input type="text" class="item-input" value="${item.data.name}" placeholder="File name">
                                <input type="text" class="item-input" value="${item.data.url}" placeholder="URL">
                                <div class="edit-item-buttons">
                                    <button class="save-item-btn">Save</button>
                                    <button class="cancel-edit-item-btn">Cancel</button>
                                </div>
                            </div>
                        </div>
                    `;
                case 'checklist':
                    const totalTasks = item.data.tasks.length;
                    const completedTasks = item.data.tasks.filter(task => task.completed).length;
                    const checklistProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
                    
                    return `
                        <div class="item" data-item-id="${item.id}" draggable="true">
                            <div class="item-header">
                                <span class="item-type">Checklist</span>
                                <div>
                                    <button class="card-action-btn edit-item-btn">✏️</button>
                                    <button class="card-action-btn delete-item-btn">🗑️</button>
                                </div>
                            </div>
                            <div class="item-content">
                                <div class="item-text">${item.data.title}</div>
                                <div class="checklist">
                                    <div class="checklist-title">Progress: ${completedTasks}/${totalTasks} (${checklistProgress}%)</div>
                                    ${item.data.tasks.map(task => `
                                        <div class="checklist-item" data-task-id="${task.id}">
                                            <input type="checkbox" class="checklist-checkbox" ${task.completed ? 'checked' : ''}>
                                            <span class="checklist-text ${task.completed ? 'completed' : ''}">${task.text}</span>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                            <div class="edit-item-form">
                                <input type="text" class="item-input" value="${item.data.title}" placeholder="Checklist title">
                                <div class="checklist-items-container">
                                    ${item.data.tasks.map((task, index) => `
                                        <div class="checklist-item-input">
                                            <input type="text" value="${task.text}" placeholder="Task ${index + 1}">
                                            <button type="button" class="remove-checklist-item">❌</button>
                                        </div>
                                    `).join('')}
                                </div>
                                <button type="button" class="add-checklist-item-btn">+ Add Task</button>
                                <div class="edit-item-buttons">
                                    <button class="save-item-btn">Save</button>
                                    <button class="cancel-edit-item-btn">Cancel</button>
                                </div>
                            </div>
                        </div>
                    `;
                default:
                    return '';
            }
        }

        // Set up event listeners for a card
        function setupCardEventListeners(cardElement, cardId, columnId) {
            // Edit card button
            const editBtn = cardElement.querySelector('.edit-card-btn');
            editBtn.addEventListener('click', () => editCard(cardId, columnId));
            
            // Delete card button
            const deleteBtn = cardElement.querySelector('.delete-card-btn');
            deleteBtn.addEventListener('click', () => deleteCard(cardId, columnId));
            
            // Add item placeholder
            const addItemPlaceholder = cardElement.querySelector('.add-item-placeholder');
            const addItemForm = cardElement.querySelector('.add-item-form');
            const itemTypeSelector = cardElement.querySelector('.item-type-selector');
            const itemFormFields = cardElement.querySelector('.item-form-fields');
            const addItemBtn = cardElement.querySelector('.add-item-btn');
            const cancelItemBtn = cardElement.querySelector('.cancel-item-btn');
            
            // Update form fields based on selected type
            function updateItemFormFields() {
                const type = itemTypeSelector.value;
                let fieldsHTML = '';
                
                switch (type) {
                    case 'text':
                        fieldsHTML = `
                            <input type="text" class="item-input" placeholder="Enter text">
                        `;
                        break;
                    case 'description':
                        fieldsHTML = `
                            <textarea class="item-textarea" placeholder="Description"></textarea>
                        `;
                        break;
                    case 'attachment':
                        fieldsHTML = `
                            <input type="text" class="item-input" placeholder="File name">
                            <input type="text" class="item-input" placeholder="URL">
                        `;
                        break;
                    case 'checklist':
                        fieldsHTML = `
                            <input type="text" class="item-input" placeholder="Checklist title">
                            <div class="checklist-items-container">
                                <div class="checklist-item-input">
                                    <input type="text" placeholder="Task 1">
                                    <button type="button" class="remove-checklist-item">❌</button>
                                </div>
                            </div>
                            <button type="button" class="add-checklist-item-btn">+ Add Task</button>
                        `;
                        break;
                }
                
                itemFormFields.innerHTML = fieldsHTML;
                
                // Add event listeners for checklist items
                if (type === 'checklist') {
                    const addChecklistItemBtn = itemFormFields.querySelector('.add-checklist-item-btn');
                    const checklistItemsContainer = itemFormFields.querySelector('.checklist-items-container');
                    
                    addChecklistItemBtn.addEventListener('click', () => {
                        const itemCount = checklistItemsContainer.children.length;
                        const newItem = document.createElement('div');
                        newItem.className = 'checklist-item-input';
                        newItem.innerHTML = `
                            <input type="text" placeholder="Task ${itemCount + 1}">
                            <button type="button" class="remove-checklist-item">❌</button>
                        `;
                        checklistItemsContainer.appendChild(newItem);
                        
                        // Add event listener to remove button
                        newItem.querySelector('.remove-checklist-item').addEventListener('click', () => {
                            newItem.remove();
                        });
                    });
                    
                    // Add event listeners to existing remove buttons
                    checklistItemsContainer.querySelectorAll('.remove-checklist-item').forEach(btn => {
                        btn.addEventListener('click', function() {
                            this.parentElement.remove();
                        });
                    });
                }
            }
            
            // Initial form fields setup
            updateItemFormFields();
            
            // Update form fields when type changes
            itemTypeSelector.addEventListener('change', updateItemFormFields);
            
            addItemPlaceholder.addEventListener('click', () => {
                addItemPlaceholder.style.display = 'none';
                addItemForm.style.display = 'block';
                itemFormFields.querySelector('input, textarea')?.focus();
            });
            
            addItemBtn.addEventListener('click', () => {
                const type = itemTypeSelector.value;
                let itemData = {};
                
                switch (type) {
                    case 'text':
                        const text = itemFormFields.querySelector('input').value.trim();
                        if (!text) return;
                        itemData = { text };
                        break;
                    case 'description':
                        const description = itemFormFields.querySelector('textarea').value.trim();
                        if (!description) return;
                        itemData = { description };
                        break;
                    case 'attachment':
                        const name = itemFormFields.querySelector('input:first-of-type').value.trim();
                        const url = itemFormFields.querySelector('input:last-of-type').value.trim();
                        if (!name || !url) return;
                        itemData = { name, url };
                        break;
                    case 'checklist':
                        const checklistTitle = itemFormFields.querySelector('input:first-of-type').value.trim();
                        if (!checklistTitle) return;
                        
                        const taskInputs = itemFormFields.querySelectorAll('.checklist-item-input input');
                        const tasks = [];
                        taskInputs.forEach((input, index) => {
                            const text = input.value.trim();
                            if (text) {
                                tasks.push({
                                    id: Date.now() + index,
                                    text: text,
                                    completed: false
                                });
                            }
                        });
                        
                        if (tasks.length === 0) return;
                        itemData = { title: checklistTitle, tasks };
                        break;
                }
                
                addItemToCard(cardId, columnId, type, itemData);
                
                // Reset form
                addItemForm.style.display = 'none';
                addItemPlaceholder.style.display = 'block';
                updateItemFormFields(); // Reset to default fields
            });
            
            cancelItemBtn.addEventListener('click', () => {
                addItemForm.style.display = 'none';
                addItemPlaceholder.style.display = 'block';
                updateItemFormFields(); // Reset to default fields
            });
            
            // Item event listeners
            setupItemEventListeners(cardElement, cardId, columnId);
            
            // Drag and drop events for card
            cardElement.addEventListener('dragstart', handleCardDragStart);
            cardElement.addEventListener('dragend', handleCardDragEnd);
            
            // Drag and drop events for items
            const itemsContainer = cardElement.querySelector('.items-container');
            setupItemDragAndDrop(itemsContainer, cardId, columnId);
        }

        // Set up event listeners for items
        function setupItemEventListeners(cardElement, cardId, columnId) {
            // Delete item buttons
            const deleteItemBtns = cardElement.querySelectorAll('.delete-item-btn');
            deleteItemBtns.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const itemElement = e.target.closest('.item');
                    const itemId = itemElement.dataset.itemId;
                    deleteItemFromCard(cardId, columnId, itemId);
                });
            });
            
            // Edit item buttons
            const editItemBtns = cardElement.querySelectorAll('.edit-item-btn');
            editItemBtns.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const itemElement = e.target.closest('.item');
                    const itemId = itemElement.dataset.itemId;
                    openEditItemForm(itemElement, cardId, columnId, itemId);
                });
            });
            
            // Save edit item buttons
            const saveItemBtns = cardElement.querySelectorAll('.save-item-btn');
            saveItemBtns.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const itemElement = e.target.closest('.item');
                    const itemId = itemElement.dataset.itemId;
                    saveItemEdit(itemElement, cardId, columnId, itemId);
                });
            });
            
            // Cancel edit item buttons
            const cancelEditItemBtns = cardElement.querySelectorAll('.cancel-edit-item-btn');
            cancelEditItemBtns.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const itemElement = e.target.closest('.item');
                    closeEditItemForm(itemElement);
                });
            });
            
            // Checklist checkboxes
            const checklistCheckboxes = cardElement.querySelectorAll('.checklist-checkbox');
            checklistCheckboxes.forEach(checkbox => {
                checkbox.addEventListener('change', (e) => {
                    const itemElement = e.target.closest('.item');
                    const itemId = itemElement.dataset.itemId;
                    const taskElement = e.target.closest('.checklist-item');
                    const taskId = taskElement.dataset.taskId;
                    toggleChecklistTask(cardId, columnId, itemId, taskId, e.target.checked);
                });
            });
        }

        // Open edit form for an item
        function openEditItemForm(itemElement, cardId, columnId, itemId) {
            // Hide the content and show the edit form
            const contentElement = itemElement.querySelector('.item-content');
            const editForm = itemElement.querySelector('.edit-item-form');
            
            contentElement.style.display = 'none';
            editForm.style.display = 'block';
            
            // Set up checklist editing if it's a checklist
            if (editForm.querySelector('.checklist-items-container')) {
                const addChecklistItemBtn = editForm.querySelector('.add-checklist-item-btn');
                const checklistItemsContainer = editForm.querySelector('.checklist-items-container');
                
                addChecklistItemBtn.addEventListener('click', () => {
                    const itemCount = checklistItemsContainer.children.length;
                    const newItem = document.createElement('div');
                    newItem.className = 'checklist-item-input';
                    newItem.innerHTML = `
                        <input type="text" placeholder="Task ${itemCount + 1}">
                        <button type="button" class="remove-checklist-item">❌</button>
                    `;
                    checklistItemsContainer.appendChild(newItem);
                    
                    // Add event listener to remove button
                    newItem.querySelector('.remove-checklist-item').addEventListener('click', () => {
                        newItem.remove();
                    });
                });
                
                // Add event listeners to existing remove buttons
                checklistItemsContainer.querySelectorAll('.remove-checklist-item').forEach(btn => {
                    btn.addEventListener('click', function() {
                        this.parentElement.remove();
                    });
                });
            }
        }

        // Close edit form for an item
        function closeEditItemForm(itemElement) {
            const contentElement = itemElement.querySelector('.item-content');
            const editForm = itemElement.querySelector('.edit-item-form');
            
            contentElement.style.display = 'block';
            editForm.style.display = 'none';
        }

        // Save item edits
        function saveItemEdit(itemElement, cardId, columnId, itemId) {
            const card = boardData[columnId].find(card => card.id === cardId);
            if (!card) return;
            
            const item = card.items.find(item => item.id === itemId);
            if (!item) return;
            
            const editForm = itemElement.querySelector('.edit-item-form');
            
            switch (item.type) {
                case 'text':
                    const textInput = editForm.querySelector('input');
                    item.data.text = textInput.value.trim();
                    break;
                case 'description':
                    const descriptionInput = editForm.querySelector('textarea');
                    item.data.description = descriptionInput.value.trim();
                    break;
                case 'attachment':
                    const nameInput = editForm.querySelector('input:first-of-type');
                    const urlInput = editForm.querySelector('input:last-of-type');
                    item.data.name = nameInput.value.trim();
                    item.data.url = urlInput.value.trim();
                    break;
                case 'checklist':
                    const titleInput = editForm.querySelector('input:first-of-type');
                    item.data.title = titleInput.value.trim();
                    
                    const taskInputs = editForm.querySelectorAll('.checklist-item-input input');
                    const tasks = [];
                    taskInputs.forEach((input, index) => {
                        const text = input.value.trim();
                        if (text) {
                            // Try to preserve task completion status
                            const existingTask = item.data.tasks[index];
                            tasks.push({
                                id: existingTask ? existingTask.id : Date.now() + index,
                                text: text,
                                completed: existingTask ? existingTask.completed : false
                            });
                        }
                    });
                    
                    item.data.tasks = tasks;
                    break;
            }
            
            saveToLocalStorage();
            renderBoard();
        }

        // Set up drag and drop for items within a card
        function setupItemDragAndDrop(itemsContainer, cardId, columnId) {
            let draggedItem = null;
            
            // Add event listeners to all items in the container
            const items = itemsContainer.querySelectorAll('.item');
            
            items.forEach(item => {
                item.addEventListener('dragstart', (e) => {
                    draggedItem = item;
                    setTimeout(() => {
                        item.classList.add('dragging');
                    }, 0);
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', item.dataset.itemId);
                });
                
                item.addEventListener('dragend', () => {
                    draggedItem = null;
                    items.forEach(item => {
                        item.classList.remove('dragging');
                        item.classList.remove('drag-over');
                    });
                });
                
                item.addEventListener('dragover', (e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                });
                
                item.addEventListener('dragenter', (e) => {
                    e.preventDefault();
                    if (item !== draggedItem) {
                        item.classList.add('drag-over');
                    }
                });
                
                item.addEventListener('dragleave', () => {
                    item.classList.remove('drag-over');
                });
                
                item.addEventListener('drop', (e) => {
                    e.preventDefault();
                    if (item !== draggedItem) {
                        const card = boardData[columnId].find(card => card.id === cardId);
                        if (!card) return;
                        
                        const draggedItemId = draggedItem.dataset.itemId;
                        const dropTargetId = item.dataset.itemId;
                        
                        const draggedIndex = card.items.findIndex(item => item.id === draggedItemId);
                        const dropIndex = card.items.findIndex(item => item.id === dropTargetId);
                        
                        if (draggedIndex !== -1 && dropIndex !== -1) {
                            // Reorder items
                            const [movedItem] = card.items.splice(draggedIndex, 1);
                            card.items.splice(dropIndex, 0, movedItem);
                            
                            saveToLocalStorage();
                            renderBoard();
                        }
                    }
                    item.classList.remove('drag-over');
                });
            });
        }

        // Card drag and drop functions
        function handleCardDragStart(e) {
            e.dataTransfer.setData('text/plain', e.target.dataset.cardId);
            e.dataTransfer.setData('text/column', e.target.closest('.column').dataset.column);
            e.target.classList.add('dragging');
            
            // Set drag image to be the card itself
            e.dataTransfer.setDragImage(e.target, e.target.offsetWidth / 2, e.target.offsetHeight / 2);
        }

        function handleCardDragEnd(e) {
            e.target.classList.remove('dragging');
            
            // Remove drag-over class from all columns
            document.querySelectorAll('.column').forEach(col => {
                col.classList.remove('drag-over');
            });
        }

        // Set up global event listeners
        function setupEventListeners() {
            // Add card button
            addCardBtn.addEventListener('click', () => openCardModal());
            
            // Card modal buttons
            cancelCardBtn.addEventListener('click', () => closeCardModal());
            saveCardBtn.addEventListener('click', () => saveCard());
            
            // Column drop zones
            const columns = document.querySelectorAll('.column');
            columns.forEach(column => {
                column.addEventListener('dragover', handleColumnDragOver);
                column.addEventListener('dragenter', handleColumnDragEnter);
                column.addEventListener('dragleave', handleColumnDragLeave);
                column.addEventListener('drop', handleColumnDrop);
            });
            
            // Close modal when clicking outside
            cardModal.addEventListener('click', (e) => {
                if (e.target === cardModal) {
                    closeCardModal();
                }
            });
        }

        // Column drag and drop functions
        function handleColumnDragOver(e) {
            e.preventDefault();
        }

        function handleColumnDragEnter(e) {
            e.preventDefault();
            e.target.closest('.column').classList.add('drag-over');
        }

        function handleColumnDragLeave(e) {
            // Only remove class if leaving the column (not just moving between children)
            if (!e.currentTarget.contains(e.relatedTarget)) {
                e.currentTarget.classList.remove('drag-over');
            }
        }

        function handleColumnDrop(e) {
            e.preventDefault();
            const column = e.currentTarget;
            column.classList.remove('drag-over');
            
            const cardId = e.dataTransfer.getData('text/plain');
            const sourceColumn = e.dataTransfer.getData('text/column');
            const targetColumn = column.dataset.column;
            
            if (sourceColumn !== targetColumn) {
                moveCard(cardId, sourceColumn, targetColumn);
            }
        }

        // Move a card between columns
        function moveCard(cardId, fromColumn, toColumn) {
            const cardIndex = boardData[fromColumn].findIndex(card => card.id === cardId);
            if (cardIndex === -1) return;
            
            const card = boardData[fromColumn][cardIndex];
            boardData[fromColumn].splice(cardIndex, 1);
            boardData[toColumn].push(card);
            
            saveToLocalStorage();
            renderBoard();
        }

        // Card management functions
        function openCardModal(card = null) {
            currentCard = card;
            
            if (card) {
                modalTitle.textContent = 'Edit Card';
                cardTitleInput.value = card.title;
            } else {
                modalTitle.textContent = 'Add New Card';
                cardTitleInput.value = '';
            }
            
            cardModal.style.display = 'flex';
            cardTitleInput.focus();
        }

        function closeCardModal() {
            cardModal.style.display = 'none';
            currentCard = null;
        }

        function saveCard() {
            const title = cardTitleInput.value.trim();
            if (!title) return;
            
            if (currentCard) {
                // Editing existing card
                currentCard.title = title;
            } else {
                // Creating new card
                const newCard = {
                    id: Date.now().toString(),
                    title: title,
                    items: []
                };
                boardData.pending.push(newCard);
            }
            
            saveToLocalStorage();
            renderBoard();
            closeCardModal();
        }

        function editCard(cardId, columnId) {
            const card = boardData[columnId].find(card => card.id === cardId);
            if (card) {
                openCardModal(card);
            }
        }

        function deleteCard(cardId, columnId) {
            if (confirm('Are you sure you want to delete this card?')) {
                boardData[columnId] = boardData[columnId].filter(card => card.id !== cardId);
                saveToLocalStorage();
                renderBoard();
            }
        }

        // Item management functions
        function addItemToCard(cardId, columnId, type, data) {
            const card = boardData[columnId].find(card => card.id === cardId);
            if (card) {
                const newItem = {
                    id: Date.now().toString(),
                    type: type,
                    data: data
                };
                card.items.push(newItem);
                saveToLocalStorage();
                renderBoard();
            }
        }

        function deleteItemFromCard(cardId, columnId, itemId) {
            const card = boardData[columnId].find(card => card.id === cardId);
            if (card) {
                card.items = card.items.filter(item => item.id !== itemId);
                saveToLocalStorage();
                renderBoard();
            }
        }

        // Checklist task management functions
        function toggleChecklistTask(cardId, columnId, itemId, taskId, completed) {
            const card = boardData[columnId].find(card => card.id === cardId);
            if (card) {
                const item = card.items.find(item => item.id === itemId);
                if (item && item.type === 'checklist') {
                    const task = item.data.tasks.find(task => task.id == taskId);
                    if (task) {
                        task.completed = completed;
                        saveToLocalStorage();
                        renderBoard();
                    }
                }
            }
        }

        // Initialize the application when the DOM is loaded
        document.addEventListener('DOMContentLoaded', init);
    </script>
</body>
</html>