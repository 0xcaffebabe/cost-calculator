// Cost Calculator JavaScript

document.addEventListener('DOMContentLoaded', function() {
    const costForm = document.getElementById('costForm');
    const resultContainer = document.getElementById('result');
    const savedItemsList = document.getElementById('savedItemsList');
    
    // Set default date to today
    const today = new Date();
    const formattedToday = today.toISOString().split('T')[0];
    document.getElementById('purchaseDate').value = formattedToday;
    
    // Load saved items when page loads
    loadSavedItems();
    
    // Handle form submission
    costForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Get form values
        const itemName = document.getElementById('itemName').value;
        const itemCost = parseFloat(document.getElementById('itemCost').value);
        const purchaseDate = new Date(document.getElementById('purchaseDate').value);
        const today = new Date();
        
        // Calculate usage duration in days
        const timeDiff = today.getTime() - purchaseDate.getTime();
        const usageDuration = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1; // Add 1 to include today
        
        // Validate inputs
        if (!itemName || isNaN(itemCost) || itemCost <= 0 || isNaN(usageDuration) || usageDuration <= 0 || isNaN(purchaseDate.getTime())) {
            alert('请输入有效的物品名称、购买价格和购买日期');
            return;
        }
        
        // Calculate daily cost
        const dailyCost = itemCost / usageDuration;
        
        // Display result
        displayResult(itemName, itemCost, dailyCost, usageDuration, purchaseDate);
        
        // Create item object
        const item = {
            id: Date.now(), // Unique ID based on timestamp
            name: itemName,
            cost: itemCost,
            duration: usageDuration,
            dailyCost: dailyCost,
            purchaseDate: purchaseDate.toISOString(),
            dateAdded: new Date().toISOString()
        };
        
        // Save to localStorage
        saveItem(item);
        
        // Update saved items list
        loadSavedItems();
        
        // Reset form
        costForm.reset();
    });
    
    // Function to display the calculation result
    function displayResult(name, cost, dailyCost, duration, purchaseDate) {
        const formattedDate = purchaseDate.toLocaleDateString('zh-CN');
        resultContainer.innerHTML = `
            <h3>${name} 的成本分析</h3>
            <p><strong>购买价格:</strong> ¥${cost.toFixed(2)}</p>
            <p><strong>购买日期:</strong> ${formattedDate}</p>
            <p><strong>已使用天数:</strong> ${duration} 天</p>
            <p><strong>每日成本:</strong> ¥${dailyCost.toFixed(2)}</p>
        `;
        resultContainer.classList.add('show');
    }
    
    // Function to save item to localStorage
    function saveItem(item) {
        let items = JSON.parse(localStorage.getItem('costCalculatorItems')) || [];
        items.push(item);
        localStorage.setItem('costCalculatorItems', JSON.stringify(items));
    }
    
    // Function to load items from localStorage
    function loadSavedItems() {
        const items = JSON.parse(localStorage.getItem('costCalculatorItems')) || [];
        displaySavedItems(items);
    }
    
    // Function to calculate days between two dates
    function calculateDaysBetweenDates(purchaseDate) {
        const today = new Date();
        // Set time to midnight for accurate day calculation
        today.setHours(0, 0, 0, 0);
        const purchaseDay = new Date(purchaseDate);
        purchaseDay.setHours(0, 0, 0, 0);
        
        const timeDiff = today.getTime() - purchaseDay.getTime();
        const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1; // Add 1 to include today
        return Math.max(1, daysDiff); // Ensure at least 1 day
    }
    
    // Function to display saved items
    function displaySavedItems(items) {
        if (items.length === 0) {
            savedItemsList.innerHTML = '<p class="no-items">暂无保存的物品</p>';
            return;
        }
        
        let html = '<ul class="saved-items-list">';
        
        items.forEach(item => {
            const purchaseDate = new Date(item.purchaseDate);
            const formattedDate = purchaseDate.toLocaleDateString('zh-CN');
            
            // Calculate the current daily cost based on actual days since purchase
            const currentDays = calculateDaysBetweenDates(purchaseDate);
            const currentDailyCost = item.cost / currentDays;
            
            html += `
                <li class="saved-item">
                    <div class="saved-item-info">
                        <div class="saved-item-name">${item.name}</div>
                        <div class="saved-item-cost">购买价格: ¥${item.cost.toFixed(2)} | 购买日期: ${formattedDate}</div>
                        <div class="saved-item-daily">每日成本: ¥${currentDailyCost.toFixed(2)} (已使用 ${currentDays} 天)</div>
                    </div>
                    <div class="saved-item-actions">
                        <button class="delete-btn" data-id="${item.id}">删除</button>
                    </div>
                </li>
            `;
        });
        
        html += '</ul>';
        savedItemsList.innerHTML = html;
        
        // Add event listeners to delete buttons
        document.querySelectorAll('.delete-btn').forEach(button => {
            button.addEventListener('click', function() {
                const id = parseInt(this.getAttribute('data-id'));
                deleteItem(id);
            });
        });
    }
    
    // Function to delete an item
    function deleteItem(id) {
        let items = JSON.parse(localStorage.getItem('costCalculatorItems')) || [];
        items = items.filter(item => item.id !== id);
        localStorage.setItem('costCalculatorItems', JSON.stringify(items));
        loadSavedItems(); // Refresh the list
    }
});