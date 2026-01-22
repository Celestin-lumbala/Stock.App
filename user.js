// User JavaScript for Stock-App - Espace Utilisateur

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const stocksGrid = document.getElementById('stocksGrid');
    const salesTableBody = document.getElementById('salesTableBody');
    const searchStock = document.getElementById('searchStock');
    const categoryFilter = document.getElementById('categoryFilter');
    const currentDate = document.getElementById('currentDate');
    const exchangeRate = document.getElementById('exchangeRate');
    const refreshBtn = document.getElementById('refreshBtn');
    const clearFiltersBtn = document.getElementById('clearFilters');
    
    // Stats elements
    const userName = document.getElementById('userName');
    const userRole = document.getElementById('userRole');
    const availableStocks = document.getElementById('availableStocks');
    const userSalesToday = document.getElementById('userSalesToday');
    const userRevenue = document.getElementById('userRevenue');
    const userRevenueFC = document.getElementById('userRevenueFC');
    const sessionTimer = document.getElementById('sessionTimer');
    
    // Sales elements
    const totalUSD = document.getElementById('totalUSD');
    const totalFC = document.getElementById('totalFC');
    const totalItems = document.getElementById('totalItems');
    const uniqueProducts = document.getElementById('uniqueProducts');
    const summaryUSD = document.getElementById('summaryUSD');
    const summaryFC = document.getElementById('summaryFC');
    const clearCartBtn = document.getElementById('clearCartBtn');
    const printReceiptBtn = document.getElementById('printReceiptBtn');
    const confirmSalesBtn = document.getElementById('confirmSalesBtn');
    
    // History elements
    const salesHistory = document.getElementById('salesHistory');
    
    // Modal elements
    const addSaleModal = document.getElementById('addSaleModal');
    const modalSaleTitle = document.getElementById('modalSaleTitle');
    const modalProductInfo = document.getElementById('modalProductInfo');
    const closeModal = document.getElementById('closeModal');
    const cancelSale = document.getElementById('cancelSale');
    const addToCart = document.getElementById('addToCart');
    const saleQuantity = document.getElementById('saleQuantity');
    const decreaseQuantity = document.getElementById('decreaseQuantity');
    const increaseQuantity = document.getElementById('increaseQuantity');
    const availableQuantity = document.getElementById('availableQuantity');
    const stockStatus = document.getElementById('stockStatus');
    const unitPrice = document.getElementById('unitPrice');
    const previewUSD = document.getElementById('previewUSD');
    const previewFC = document.getElementById('previewFC');
    
    // Quick actions modals
    const quickAddModal = document.getElementById('quickAddModal');
    const quickAddBtn = document.getElementById('quickAddBtn');
    const quickSearch = document.getElementById('quickSearch');
    const quickResults = document.getElementById('quickResults');
    const quickQuantity = document.getElementById('quickQuantity');
    const cancelQuickAdd = document.getElementById('cancelQuickAdd');
    const confirmQuickAdd = document.getElementById('confirmQuickAdd');
    
    const helpModal = document.getElementById('helpModal');
    const helpBtn = document.getElementById('helpBtn');
    const closeHelp = document.getElementById('closeHelp');
    
    const receiptModal = document.getElementById('receiptModal');
    const receiptContent = document.getElementById('receiptContent');
    const closeReceipt = document.getElementById('closeReceipt');
    const printReceiptBtnModal = document.getElementById('printReceipt');
    
    const sessionWarningModal = document.getElementById('sessionWarningModal');
    const redirectHome = document.getElementById('redirectHome');
    
    // Quick view
    const quickViewBtn = document.getElementById('quickViewBtn');
    
    // Notification
    const notification = document.getElementById('notification');
    const notificationMessage = document.getElementById('notificationMessage');
    
    // State
    let stocks = [];
    let categories = [];
    let currentSales = [];
    let salesHistoryList = [];
    let currentExchangeRate = 2300;
    let selectedStock = null;
    let sessionStartTime = null;
    let sessionTimerInterval = null;
    let currentUser = {
        id: 2,
        nom: 'Innovatech',
        role: 'user'
    };
    
    // Initialize
    init();
    
    // Initialize application
    async function init() {
        updateDate();
        loadUserInfo();
        await loadExchangeRate();
        await loadCategories();
        await loadStocks();
        loadCurrentSales();
        loadSalesHistory();
        updateStats();
        startSessionTimer();
        
        // Set up event listeners
        setupEventListeners();
        
        // Check session expiration every minute
        setInterval(checkSessionExpiration, 60000);
    }
    
    // Load user info
    function loadUserInfo() {
        // Try to load user from localStorage
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            try {
                currentUser = JSON.parse(savedUser);
            } catch (e) {
                console.error('Error loading user:', e);
            }
        }
        
        if (userName) userName.textContent = currentUser.nom;
        if (userRole) userRole.textContent = currentUser.role === 'admin' ? 'Administrateur' : 'Vendeur';
    }
    
    // Update current date
    function updateDate() {
        if (currentDate) {
            const now = new Date();
            currentDate.textContent = now.toLocaleDateString('fr-FR', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        }
    }
    
    // Load exchange rate
    async function loadExchangeRate() {
        try {
            const savedRate = localStorage.getItem('stockAppExchangeRate');
            if (savedRate) {
                currentExchangeRate = parseFloat(savedRate);
            }
            
            if (exchangeRate) {
                exchangeRate.textContent = formatNumber(currentExchangeRate);
            }
        } catch (error) {
            console.error('Error loading exchange rate:', error);
        }
    }
    
    // Load categories
    async function loadCategories() {
        try {
            const savedCategories = localStorage.getItem('stockAppCategories');
            if (savedCategories) {
                categories = JSON.parse(savedCategories);
            } else {
                // Default categories
                categories = [
                    { id: 1, nom: 'Électronique' },
                    { id: 2, nom: 'Informatique' },
                    { id: 3, nom: 'Mobilier' },
                    { id: 4, nom: 'Alimentation' },
                    { id: 5, nom: 'Vêtements' }
                ];
            }
            
            // Populate category filter
            if (categoryFilter) {
                categoryFilter.innerHTML = '<option value="">Toutes les catégories</option>';
                categories.forEach(category => {
                    const option = document.createElement('option');
                    option.value = category.id;
                    option.textContent = category.nom;
                    categoryFilter.appendChild(option);
                });
            }
            
        } catch (error) {
            console.error('Error loading categories:', error);
            showNotification('Erreur de chargement des catégories', 'error');
        }
    }
    
    // Load stocks
    async function loadStocks() {
        try {
            const savedStocks = localStorage.getItem('stockAppStocks');
            if (savedStocks) {
                stocks = JSON.parse(savedStocks);
            } else {
                // Default demo stocks
                stocks = generateDemoStocks();
                localStorage.setItem('stockAppStocks', JSON.stringify(stocks));
            }
            
            // Filter out out-of-stock items
            stocks = stocks.filter(stock => stock.quantite > 0);
            
            renderStocks();
            
        } catch (error) {
            console.error('Error loading stocks:', error);
            stocks = [];
            renderStocks();
            showNotification('Erreur de chargement des stocks', 'error');
        }
    }
    
    // Generate demo stocks
    function generateDemoStocks() {
        return [
          
        ];
    }
    
    // Render stocks
    function renderStocks() {
        if (!stocksGrid) return;
        
        const searchTerm = searchStock?.value.toLowerCase() || '';
        const categoryId = categoryFilter?.value || '';
        
        const filteredStocks = stocks.filter(stock => {
            const matchesSearch = stock.nom.toLowerCase().includes(searchTerm) ||
                                 stock.description?.toLowerCase().includes(searchTerm) ||
                                 stock.code?.toLowerCase().includes(searchTerm);
            const matchesCategory = !categoryId || stock.categorie_id == categoryId;
            
            return matchesSearch && matchesCategory;
        });
        
        stocksGrid.innerHTML = '';
        
        if (filteredStocks.length === 0) {
            stocksGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-box-open"></i>
                    <h3>Aucun stock disponible</h3>
                    <p>Aucun produit ne correspond à votre recherche.</p>
                    <button class="btn btn-primary" id="resetSearchBtn">
                        <i class="fas fa-redo"></i> Réinitialiser la recherche
                    </button>
                </div>
            `;
            
            document.getElementById('resetSearchBtn')?.addEventListener('click', () => {
                searchStock.value = '';
                categoryFilter.value = '';
                renderStocks();
            });
            
            return;
        }
        
        filteredStocks.forEach(stock => {
            const stockCard = createStockCard(stock);
            stocksGrid.appendChild(stockCard);
        });
    }
    
    // Create stock card
    function createStockCard(stock) {
        const card = document.createElement('div');
        card.className = 'stock-card';
        card.dataset.id = stock.id;
        
        const category = categories.find(c => c.id == stock.categorie_id);
        const totalFC = stock.prix_usd * currentExchangeRate;
        const isLowStock = stock.quantite < 5;
        
        card.innerHTML = `
            <div class="stock-card-header">
                <span class="stock-code">${stock.code || 'N/A'}</span>
                <span class="stock-quality ${stock.qualite}">${stock.qualite}</span>
            </div>
            <div class="stock-image placeholder">
                <i class="fas fa-${getStockIcon(stock.categorie_id)}"></i>
            </div>
            <div class="stock-info">
                <h3 class="stock-name">${stock.nom}</h3>
                <div class="stock-meta">
                    <span class="stock-category">${category?.nom || 'Non catégorisé'}</span>
                </div>
                <div class="stock-price">
                    <span class="price-usd">${stock.prix_usd.toFixed(2)} $</span>
                    <span class="price-fc">${formatNumber(totalFC)} FC</span>
                </div>
                <div class="stock-quantity ${isLowStock ? 'low-stock' : ''}">
                    <i class="fas fa-layer-group"></i>
                    <span class="quantity-badge">${stock.quantite} unités</span>
                    ${isLowStock ? '<span class="low-stock-warning"><i class="fas fa-exclamation-triangle"></i> Stock limité</span>' : ''}
                </div>
                <div class="stock-actions">
                    <button class="btn btn-primary btn-add-sale" data-stock-id="${stock.id}">
                        <i class="fas fa-cart-plus"></i> Ajouter aux ventes
                    </button>
                    <button class="btn btn-outline btn-quick-view" data-stock-id="${stock.id}">
                        <i class="fas fa-eye"></i>
                    </button>
                </div>
            </div>
        `;
        
        return card;
    }
    
    // Get stock icon based on category
    function getStockIcon(categoryId) {
        switch (parseInt(categoryId)) {
            case 1: return ''; // Électronique
            case 2: return '';     // Informatique
            case 3: return '';      // Mobilier
            case 4: return '';     // Alimentation
            case 5: return '';     // Vêtements
            default: return '';
        }
    }
    
    // Load current sales from localStorage
    function loadCurrentSales() {
        try {
            const savedSales = localStorage.getItem(`userCart_${currentUser.id}`);
            if (savedSales) {
                currentSales = JSON.parse(savedSales);
            }
        } catch (error) {
            console.error('Error loading current sales:', error);
            currentSales = [];
        }
        
        updateSalesDisplay();
    }
    
    // Save current sales to localStorage
    function saveCurrentSales() {
        try {
            localStorage.setItem(`userCart_${currentUser.id}`, JSON.stringify(currentSales));
        } catch (error) {
            console.error('Error saving current sales:', error);
        }
    }
    
    // Update sales display
    function updateSalesDisplay() {
        if (!salesTableBody) return;
        
        salesTableBody.innerHTML = '';
        
        let totalUSD = 0;
        let totalFC = 0;
        let totalItemsCount = 0;
        const uniqueProductIds = new Set();
        
        if (currentSales.length === 0) {
            salesTableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="empty-table">
                        <i class="fas fa-shopping-cart"></i>
                        <p>Votre panier est vide</p>
                        <p class="empty-cart-message">Commencez par ajouter des produits depuis la liste des stocks</p>
                    </td>
                </tr>
            `;
        } else {
            currentSales.forEach((sale, index) => {
                const stock = stocks.find(s => s.id == sale.stockId);
                if (!stock) return;
                
                const category = categories.find(c => c.id == stock.categorie_id);
                const saleTotalUSD = sale.quantity * stock.prix_usd;
                const saleTotalFC = saleTotalUSD * currentExchangeRate;
                
                totalUSD += saleTotalUSD;
                totalFC += saleTotalFC;
                totalItemsCount += sale.quantity;
                uniqueProductIds.add(stock.id);
                
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>
                        <div class="product-info-small">
                            <strong>${stock.nom}</strong>
                            <small>${stock.code || ''}</small>
                        </div>
                    </td>
                    <td>${category?.nom || 'Non catégorisé'}</td>
                    <td>${stock.prix_usd.toFixed(2)} $</td>
                    <td>
                        <div class="quantity-controls">
                            <button class="quantity-btn decrease" data-index="${index}">
                                <i class="fas fa-minus"></i>
                            </button>
                            <input type="number" class="quantity-input" value="${sale.quantity}" 
                                   min="1" max="${stock.quantite}" data-index="${index}">
                            <button class="quantity-btn increase" data-index="${index}">
                                <i class="fas fa-plus"></i>
                            </button>
                        </div>
                    </td>
                    <td>
                        <div class="subtotal">
                            <strong>${saleTotalUSD.toFixed(2)} $</strong>
                            <small>${formatNumber(saleTotalFC)} FC</small>
                        </div>
                    </td>
                    <td>
                        <button class="btn btn-danger btn-sm remove-sale" data-index="${index}">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                `;
                
                salesTableBody.appendChild(row);
            });
        }
        
        // Update totals
        if (totalUSD) {
            totalUSD.textContent = `${totalUSD.toFixed(2)} $`;
            totalFC.textContent = `${formatNumber(totalFC)} FC`;
            totalItems.textContent = totalItemsCount;
            uniqueProducts.textContent = uniqueProductIds.size;
            summaryUSD.textContent = `${totalUSD.toFixed(2)} $`;
            summaryFC.textContent = `${formatNumber(totalFC)} FC`;
        } else {
            totalUSD.textContent = '0 $';
            totalFC.textContent = '0 FC';
            totalItems.textContent = '0';
            uniqueProducts.textContent = '0';
            summaryUSD.textContent = '0 $';
            summaryFC.textContent = '0 FC';
        }
        
        // Update quantity inputs event listeners
        updateQuantityListeners();
        
        // Update stats
        updateStats();
    }
    
    // Load sales history
    function loadSalesHistory() {
        try {
            const savedHistory = localStorage.getItem(`userSalesHistory_${currentUser.id}`);
            if (savedHistory) {
                salesHistoryList = JSON.parse(savedHistory);
            }
        } catch (error) {
            console.error('Error loading sales history:', error);
            salesHistoryList = [];
        }
        
        renderSalesHistory();
    }
    
    // Render sales history
    function renderSalesHistory() {
        if (!salesHistory) return;
        
        // Get today's sales
        const today = new Date().toISOString().split('T')[0];
        const todaySales = salesHistoryList.filter(sale => sale.date === today);
        
        salesHistory.innerHTML = '';
        
        if (todaySales.length === 0) {
            salesHistory.innerHTML = `
                <div class="empty-history">
                    <i class="fas fa-history"></i>
                    <p>Aucune vente enregistrée aujourd'hui</p>
                </div>
            `;
            return;
        }
        
        // Sort by time (most recent first)
        todaySales.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        
        // Show only last 5 sales
        todaySales.slice(0, 5).forEach(sale => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            const time = new Date(sale.timestamp).toLocaleTimeString('fr-FR', { 
                hour: '2-digit', 
                minute: '2-digit' 
            });
            
            historyItem.innerHTML = `
                <div class="history-icon">
                    <i class="fas fa-receipt"></i>
                </div>
                <div class="history-content">
                    <div class="history-header">
                        <span class="history-time">${time}</span>
                        <span class="history-amount">${sale.total_usd.toFixed(2)} $</span>
                    </div>
                    <div class="history-details">
                        <span class="history-items">${sale.items_count} article(s)</span>
                        <span class="history-id">#${sale.id}</span>
                    </div>
                </div>
            `;
            
            salesHistory.appendChild(historyItem);
        });
    }
    
    // Update statistics
    function updateStats() {
        // Available stocks
        if (availableStocks) {
            availableStocks.textContent = stocks.filter(s => s.quantite > 0).length;
        }
        
        // Today's sales count
        if (userSalesToday) {
            const today = new Date().toISOString().split('T')[0];
            const todaySalesCount = salesHistoryList
                .filter(sale => sale.date === today)
                .reduce((total, sale) => total + sale.items_count, 0);
            userSalesToday.textContent = todaySalesCount;
        }
        
        // Today's revenue
        if (userRevenue && userRevenueFC) {
            const today = new Date().toISOString().split('T')[0];
            const todayRevenue = salesHistoryList
                .filter(sale => sale.date === today)
                .reduce((total, sale) => total + sale.total_usd, 0);
            
            userRevenue.textContent = `${todayRevenue.toFixed(2)} $`;
            userRevenueFC.textContent = `${formatNumber(todayRevenue * currentExchangeRate)} FC`;
        }
        
        // Cart totals
        if (summaryUSD && summaryFC) {
            const cartTotal = currentSales.reduce((total, sale) => {
                const stock = stocks.find(s => s.id === sale.stockId);
                return total + (stock ? sale.quantity * stock.prix_usd : 0);
            }, 0);
            
            summaryUSD.textContent = `${cartTotal.toFixed(2)} $`;
            summaryFC.textContent = `${formatNumber(cartTotal * currentExchangeRate)} FC`;
        }
    }
    
    // Start session timer
    function startSessionTimer() {
        sessionStartTime = new Date();
        
        if (sessionTimerInterval) {
            clearInterval(sessionTimerInterval);
        }
        
        sessionTimerInterval = setInterval(() => {
            const now = new Date();
            const diff = Math.floor((now - sessionStartTime) / 1000);
            const hours = Math.floor(diff / 3600);
            const minutes = Math.floor((diff % 3600) / 60);
            const seconds = diff % 60;
            
            if (sessionTimer) {
                sessionTimer.textContent = 
                    `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            }
        }, 1000);
    }
    
    // Check session expiration (8 hours)
    function checkSessionExpiration() {
        const sessionDuration = 8 * 60 * 60 * 1000; // 8 hours
        if (sessionStartTime && (new Date() - sessionStartTime) > sessionDuration) {
            sessionWarningModal.classList.add('active');
        }
    }
    
    // Show add sale modal
    function showAddSaleModal(stockId) {
        selectedStock = stocks.find(s => s.id == stockId);
        if (!selectedStock) return;
        
        // Update modal content
        modalProductInfo.innerHTML = `
            <div class="product-image-large">
                <i class="fas fa-${getStockIcon(selectedStock.categorie_id)}"></i>
            </div>
            <div class="product-details">
                <h4>${selectedStock.nom}</h4>
                <div class="product-meta">
                    <span class="product-code">${selectedStock.code || 'N/A'}</span>
                    <span class="product-category">${categories.find(c => c.id == selectedStock.categorie_id)?.nom || ''}</span>
                </div>
                <div class="product-price">
                    <span class="price-usd">${selectedStock.prix_usd.toFixed(2)} $</span>
                    <span class="price-fc">${formatNumber(selectedStock.prix_usd * currentExchangeRate)} FC</span>
                </div>
                <p class="product-description">${selectedStock.description || 'Aucune description'}</p>
            </div>
        `;
        
        availableQuantity.textContent = selectedStock.quantite;
        saleQuantity.max = selectedStock.quantite;
        saleQuantity.value = 1;
        unitPrice.textContent = `${selectedStock.prix_usd.toFixed(2)} $`;
        
        // Update stock status
        if (stockStatus) {
            if (selectedStock.quantite < 5) {
                stockStatus.textContent = 'Stock limité';
                stockStatus.className = 'stock-status low';
            } else if (selectedStock.quantite < 10) {
                stockStatus.textContent = 'Stock moyen';
                stockStatus.className = 'stock-status medium';
            } else {
                stockStatus.textContent = 'Stock suffisant';
                stockStatus.className = 'stock-status good';
            }
        }
        
        updatePricePreview();
        addSaleModal.classList.add('active');
    }
    
    // Update price preview
    function updatePricePreview() {
        if (!selectedStock) return;
        
        const quantity = parseInt(saleQuantity.value) || 1;
        const totalUSD = quantity * selectedStock.prix_usd;
        const totalFC = totalUSD * currentExchangeRate;
        
        previewUSD.textContent = `${totalUSD.toFixed(2)} $`;
        previewFC.textContent = `${formatNumber(totalFC)} FC`;
    }
    
    // Add sale to cart
    function addSaleToCart() {
        const quantity = parseInt(saleQuantity.value);
        
        if (!quantity || quantity < 1) {
            showNotification('Veuillez saisir une quantité valide', 'error');
            return;
        }
        
        if (quantity > selectedStock.quantite) {
            showNotification('Quantité indisponible', 'error');
            return;
        }
        
        // Check if stock already in sales
        const existingIndex = currentSales.findIndex(s => s.stockId == selectedStock.id);
        
        if (existingIndex >= 0) {
            // Update quantity
            const newQuantity = currentSales[existingIndex].quantity + quantity;
            if (newQuantity > selectedStock.quantite) {
                showNotification('Quantité totale dépasse le stock disponible', 'error');
                return;
            }
            currentSales[existingIndex].quantity = newQuantity;
        } else {
            // Add new sale
            currentSales.push({
                stockId: selectedStock.id,
                quantity: quantity,
                addedAt: new Date().toISOString(),
                price_usd: selectedStock.prix_usd,
                product_name: selectedStock.nom,
                product_code: selectedStock.code
            });
        }
        
        // Save and update display
        saveCurrentSales();
        updateSalesDisplay();
        
        // Close modal and show notification
        addSaleModal.classList.remove('active');
        showNotification('Produit ajouté au panier', 'success');
    }
    
    // Update quantity listeners
    function updateQuantityListeners() {
        // Quantity buttons in cart
        document.querySelectorAll('.quantity-btn.decrease').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(btn.dataset.index);
                updateCartQuantity(index, -1);
            });
        });
        
        document.querySelectorAll('.quantity-btn.increase').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(btn.dataset.index);
                updateCartQuantity(index, 1);
            });
        });
        
        // Quantity inputs in cart
        document.querySelectorAll('.quantity-input').forEach(input => {
            input.addEventListener('change', (e) => {
                const index = parseInt(input.dataset.index);
                const value = parseInt(input.value);
                if (!isNaN(value) && value >= 1) {
                    updateCartQuantityTo(index, value);
                }
            });
        });
        
        // Remove buttons
        document.querySelectorAll('.remove-sale').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(btn.dataset.index);
                removeFromCart(index);
            });
        });
    }
    
    // Update cart quantity
    function updateCartQuantity(index, change) {
        const sale = currentSales[index];
        if (!sale) return;
        
        const stock = stocks.find(s => s.id == sale.stockId);
        if (!stock) return;
        
        const newQuantity = sale.quantity + change;
        
        if (newQuantity < 1) {
            removeFromCart(index);
            return;
        }
        
        if (newQuantity > stock.quantite) {
            showNotification('Quantité indisponible', 'error');
            return;
        }
        
        sale.quantity = newQuantity;
        saveCurrentSales();
        updateSalesDisplay();
    }
    
    // Update cart quantity to specific value
    function updateCartQuantityTo(index, newQuantity) {
        const sale = currentSales[index];
        if (!sale) return;
        
        const stock = stocks.find(s => s.id == sale.stockId);
        if (!stock) return;
        
        if (newQuantity < 1) {
            removeFromCart(index);
            return;
        }
        
        if (newQuantity > stock.quantite) {
            showNotification('Quantité indisponible', 'error');
            // Reset to max available
            newQuantity = stock.quantite;
        }
        
        sale.quantity = newQuantity;
        saveCurrentSales();
        updateSalesDisplay();
    }
    
    // Remove from cart
    function removeFromCart(index) {
        currentSales.splice(index, 1);
        saveCurrentSales();
        updateSalesDisplay();
        showNotification('Produit retiré du panier', 'success');
    }
    
    // Clear cart
    function clearCart() {
        if (currentSales.length === 0) {
            showNotification('Le panier est déjà vide', 'info');
            return;
        }
        
        if (confirm('Êtes-vous sûr de vouloir vider tout le panier ?')) {
            currentSales = [];
            saveCurrentSales();
            updateSalesDisplay();
            showNotification('Panier vidé avec succès', 'success');
        }
    }
    
    // Confirm sales
    function confirmSales() {
        if (currentSales.length === 0) {
            showNotification('Le panier est vide', 'error');
            return;
        }
        
        // Calculate total
        const totalAmount = currentSales.reduce((total, sale) => {
            const stock = stocks.find(s => s.id === sale.stockId);
            return total + (stock ? sale.quantity * stock.prix_usd : 0);
        }, 0);
        
        if (confirm(`Confirmer la vente de ${currentSales.length} produit(s) pour un total de ${totalAmount.toFixed(2)} $ ?`)) {
            processSalesConfirmation();
        }
    }
    
    // Process sales confirmation
    async function processSalesConfirmation() {
        try {
            // Generate sale ID
            const saleId = generateSaleId();
            const timestamp = new Date().toISOString();
            const today = timestamp.split('T')[0];
            
            // Calculate totals
            let totalUSD = 0;
            let totalFC = 0;
            let itemsCount = 0;
            
            const saleItems = currentSales.map(sale => {
                const stock = stocks.find(s => s.id === sale.stockId);
                const itemTotalUSD = sale.quantity * stock.prix_usd;
                const itemTotalFC = itemTotalUSD * currentExchangeRate;
                
                totalUSD += itemTotalUSD;
                totalFC += itemTotalFC;
                itemsCount += sale.quantity;
                
                return {
                    stock_id: sale.stockId,
                    product_name: stock.nom,
                    product_code: stock.code,
                    quantity: sale.quantity,
                    unit_price: stock.prix_usd,
                    total_usd: itemTotalUSD,
                    total_fc: itemTotalFC
                };
            });
            
            // Create sale record
            const saleRecord = {
                id: saleId,
                user_id: currentUser.id,
                user_name: currentUser.nom,
                items: saleItems,
                items_count: itemsCount,
                total_usd: totalUSD,
                total_fc: totalFC,
                date: today,
                timestamp: timestamp,
                status: 'completed'
            };
            
            // Add to history
            salesHistoryList.unshift(saleRecord);
            localStorage.setItem(`userSalesHistory_${currentUser.id}`, JSON.stringify(salesHistoryList));
            
            // Update stock quantities
            currentSales.forEach(sale => {
                const stockIndex = stocks.findIndex(s => s.id === sale.stockId);
                if (stockIndex !== -1) {
                    stocks[stockIndex].quantite -= sale.quantity;
                }
            });
            
            // Save updated stocks
            localStorage.setItem('stockAppStocks', JSON.stringify(stocks));
            
            // Clear current sales
            currentSales = [];
            saveCurrentSales();
            
            // Update UI
            updateSalesDisplay();
            renderStocks();
            renderSalesHistory();
            updateStats();
            
            // Show success and receipt
            showNotification('Vente confirmée avec succès !', 'success');
            generateReceipt(saleRecord);
            
        } catch (error) {
            console.error('Error confirming sales:', error);
            showNotification('Erreur lors de la confirmation des ventes', 'error');
        }
    }
    
    // Generate sale ID
    function generateSaleId() {
        const date = new Date();
        const timestamp = date.getTime();
        const random = Math.floor(Math.random() * 1000);
        return `SALE${date.getFullYear()}${(date.getMonth() + 1).toString().padStart(2, '0')}${date.getDate().toString().padStart(2, '0')}${random.toString().padStart(3, '0')}`;
    }
    
    // Generate receipt
    function generateReceipt(saleRecord) {
        if (!receiptContent) return;
        
        const date = new Date(saleRecord.timestamp);
        const timeString = date.toLocaleTimeString('fr-FR', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        const dateString = date.toLocaleDateString('fr-FR');
        
        let itemsHtml = '';
        saleRecord.items.forEach((item, index) => {
            itemsHtml += `
                <div class="receipt-item">
                    <div class="receipt-item-name">${item.product_name}</div>
                    <div class="receipt-item-details">
                        <span>${item.quantity} x ${item.unit_price.toFixed(2)} $</span>
                        <span class="receipt-item-total">${item.total_usd.toFixed(2)} $</span>
                    </div>
                    ${item.product_code ? `<div class="receipt-item-code">Code: ${item.product_code}</div>` : ''}
                </div>
            `;
        });
        
        receiptContent.innerHTML = `
            <div class="receipt-header">
                <h4>Stock-App</h4>
                <p>Reçu de Vente</p>
            </div>
            <div class="receipt-info">
                <div class="receipt-row">
                    <span>Vendeur:</span>
                    <span>${saleRecord.user_name}</span>
                </div>
                <div class="receipt-row">
                    <span>N° Commande:</span>
                    <span>${saleRecord.id}</span>
                </div>
                <div class="receipt-row">
                    <span>Date:</span>
                    <span>${dateString} ${timeString}</span>
                </div>
            </div>
            <div class="receipt-items">
                <div class="receipt-items-header">
                    <span>Produit</span>
                    <span>Total</span>
                </div>
                ${itemsHtml}
            </div>
            <div class="receipt-totals">
                <div class="receipt-total-row">
                    <span>Sous-total:</span>
                    <span>${saleRecord.total_usd.toFixed(2)} $</span>
                </div>
                <div class="receipt-total-row">
                    <span>Total FC:</span>
                    <span>${formatNumber(saleRecord.total_fc)} FC</span>
                </div>
                <div class="receipt-total-row grand-total">
                    <span>TOTAL:</span>
                    <span>${saleRecord.total_usd.toFixed(2)} $</span>
                </div>
            </div>
            <div class="receipt-footer">
                <p>Merci pour votre achat !</p>
                <p class="receipt-thankyou">Stock-App - Gestion des stocks</p>
            </div>
        `;
        
        receiptModal.classList.add('active');
    }
    
    // Print receipt
    function printReceipt() {
        const printContent = receiptContent.innerHTML;
        const originalContent = document.body.innerHTML;
        
        document.body.innerHTML = `
            <!DOCTYPE html>
            <html lang="fr">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Reçu de Vente</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
                    .receipt { max-width: 400px; margin: 0 auto; }
                    .receipt-header { text-align: center; margin-bottom: 20px; }
                    .receipt-info { margin-bottom: 20px; }
                    .receipt-row { display: flex; justify-content: space-between; margin-bottom: 5px; }
                    .receipt-items-header { display: flex; justify-content: space-between; border-bottom: 1px solid #000; padding-bottom: 5px; margin-bottom: 10px; }
                    .receipt-item { margin-bottom: 10px; }
                    .receipt-item-details { display: flex; justify-content: space-between; }
                    .receipt-totals { border-top: 2px solid #000; padding-top: 10px; margin-top: 20px; }
                    .receipt-total-row { display: flex; justify-content: space-between; margin-bottom: 5px; }
                    .grand-total { font-weight: bold; font-size: 1.2em; }
                    .receipt-footer { text-align: center; margin-top: 30px; font-size: 0.9em; color: #666; }
                    @media print {
                        body { padding: 0; }
                        .no-print { display: none; }
                    }
                </style>
            </head>
            <body>
                <div class="receipt">${printContent}</div>
                <div class="no-print" style="text-align: center; margin-top: 20px;">
                    <button onclick="window.print()">Imprimer</button>
                    <button onclick="window.close()">Fermer</button>
                </div>
            </body>
            </html>
        `;
        
        window.print();
        document.body.innerHTML = originalContent;
        location.reload();
    }
    
    // Quick search functionality
    function performQuickSearch(searchTerm) {
        if (!searchTerm.trim()) {
            quickResults.innerHTML = '<div class="no-results">Commencez à taper pour rechercher</div>';
            return;
        }
        
        const term = searchTerm.toLowerCase();
        const results = stocks.filter(stock => 
            stock.nom.toLowerCase().includes(term) || 
            stock.code?.toLowerCase().includes(term) ||
            stock.description?.toLowerCase().includes(term)
        );
        
        quickResults.innerHTML = '';
        
        if (results.length === 0) {
            quickResults.innerHTML = '<div class="no-results">Aucun produit trouvé</div>';
            return;
        }
        
        results.slice(0, 5).forEach(stock => {
            const resultItem = document.createElement('div');
            resultItem.className = 'quick-result-item';
            resultItem.innerHTML = `
                <div class="quick-result-info">
                    <strong>${stock.nom}</strong>
                    <small>${stock.code || 'N/A'} - ${stock.quantite} disponibles</small>
                </div>
                <div class="quick-result-price">
                    ${stock.prix_usd.toFixed(2)} $
                </div>
            `;
            resultItem.addEventListener('click', () => {
                quickSearch.value = stock.nom;
                quickQuantity.focus();
                quickQuantity.select();
            });
            quickResults.appendChild(resultItem);
        });
    }
    
    // Quick add product
    function quickAddProduct() {
        const searchTerm = quickSearch.value.trim();
        const quantity = parseInt(quickQuantity.value) || 1;
        
        if (!searchTerm) {
            showNotification('Veuillez sélectionner un produit', 'error');
            return;
        }
        
        const stock = stocks.find(s => 
            s.nom.toLowerCase() === searchTerm.toLowerCase() || 
            s.code?.toLowerCase() === searchTerm.toLowerCase()
        );
        
        if (!stock) {
            showNotification('Produit non trouvé', 'error');
            return;
        }
        
        if (quantity < 1) {
            showNotification('Quantité invalide', 'error');
            return;
        }
        
        if (quantity > stock.quantite) {
            showNotification('Quantité indisponible', 'error');
            return;
        }
        
        // Add to cart
        const existingIndex = currentSales.findIndex(s => s.stockId == stock.id);
        
        if (existingIndex >= 0) {
            const newQuantity = currentSales[existingIndex].quantity + quantity;
            if (newQuantity > stock.quantite) {
                showNotification('Quantité totale dépasse le stock disponible', 'error');
                return;
            }
            currentSales[existingIndex].quantity = newQuantity;
        } else {
            currentSales.push({
                stockId: stock.id,
                quantity: quantity,
                addedAt: new Date().toISOString(),
                price_usd: stock.prix_usd,
                product_name: stock.nom,
                product_code: stock.code
            });
        }
        
        // Save and update
        saveCurrentSales();
        updateSalesDisplay();
        quickAddModal.classList.remove('active');
        quickSearch.value = '';
        quickQuantity.value = 1;
        
        showNotification('Produit ajouté au panier', 'success');
    }
    
    // Show notification
    function showNotification(message, type = 'success') {
        if (!notification || !notificationMessage) return;
        
        // Remove existing notification
        notification.style.display = 'none';
        
        // Set message and type
        notificationMessage.textContent = message;
        notification.className = 'notification';
        
        // Set icon based on type
        const icon = notification.querySelector('i');
        if (icon) {
            icon.className = type === 'success' ? 'fas fa-check-circle' :
                            type === 'error' ? 'fas fa-exclamation-circle' :
                            type === 'warning' ? 'fas fa-exclamation-triangle' : 'fas fa-info-circle';
        }
        
        // Set background color
        if (type === 'success') {
            notification.style.backgroundColor = '#10b981';
        } else if (type === 'error') {
            notification.style.backgroundColor = '#ef4444';
        } else if (type === 'warning') {
            notification.style.backgroundColor = '#f59e0b';
        } else {
            notification.style.backgroundColor = '#3b82f6';
        }
        
        // Show with animation
        notification.style.display = 'flex';
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        // Auto-hide
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                notification.style.display = 'none';
            }, 300);
        }, 3000);
    }
    
    // Format number with thousands separator
    function formatNumber(num) {
        return new Intl.NumberFormat('fr-FR').format(num);
    }
    
    // Set up event listeners
    function setupEventListeners() {
        // Refresh button
        if (refreshBtn) {
            refreshBtn.addEventListener('click', async () => {
                await loadStocks();
                updateStats();
                showNotification('Données actualisées', 'success');
            });
        }
        
        // Clear filters button
        if (clearFiltersBtn) {
            clearFiltersBtn.addEventListener('click', () => {
                searchStock.value = '';
                categoryFilter.value = '';
                renderStocks();
                showNotification('Filtres effacés', 'info');
            });
        }
        
        // Stock search
        if (searchStock) {
            searchStock.addEventListener('input', () => {
                renderStocks();
            });
        }
        
        // Category filter
        if (categoryFilter) {
            categoryFilter.addEventListener('change', () => {
                renderStocks();
            });
        }
        
        // Add sale buttons (delegated)
        if (stocksGrid) {
            stocksGrid.addEventListener('click', (e) => {
                const addBtn = e.target.closest('.btn-add-sale');
                if (addBtn) {
                    const stockId = parseInt(addBtn.dataset.stockId);
                    showAddSaleModal(stockId);
                }
                
                const quickViewBtn = e.target.closest('.btn-quick-view');
                if (quickViewBtn) {
                    const stockId = parseInt(quickViewBtn.dataset.stockId);
                    const stock = stocks.find(s => s.id === stockId);
                    if (stock) {
                        showNotification(`Stock: ${stock.quantite} unités disponibles`, 'info');
                    }
                }
            });
        }
        
        // Modal events
        if (closeModal) {
            closeModal.addEventListener('click', () => {
                addSaleModal.classList.remove('active');
            });
        }
        
        if (cancelSale) {
            cancelSale.addEventListener('click', () => {
                addSaleModal.classList.remove('active');
            });
        }
        
        // Close modal when clicking outside
        addSaleModal.addEventListener('click', (e) => {
            if (e.target === addSaleModal) {
                addSaleModal.classList.remove('active');
            }
        });
        
        // Quantity controls in modal
        if (decreaseQuantity) {
            decreaseQuantity.addEventListener('click', () => {
                const current = parseInt(saleQuantity.value) || 1;
                if (current > 1) {
                    saleQuantity.value = current - 1;
                    updatePricePreview();
                }
            });
        }
        
        if (increaseQuantity) {
            increaseQuantity.addEventListener('click', () => {
                const current = parseInt(saleQuantity.value) || 1;
                const max = parseInt(saleQuantity.max) || 999;
                if (current < max) {
                    saleQuantity.value = current + 1;
                    updatePricePreview();
                }
            });
        }
        
        // Sale quantity input
        if (saleQuantity) {
            saleQuantity.addEventListener('input', () => {
                updatePricePreview();
            });
        }
        
        // Add to cart button
        if (addToCart) {
            addToCart.addEventListener('click', addSaleToCart);
        }
        
        // Clear cart button
        if (clearCartBtn) {
            clearCartBtn.addEventListener('click', clearCart);
        }
        
        // Print receipt button
        if (printReceiptBtn) {
            printReceiptBtn.addEventListener('click', () => {
                if (currentSales.length === 0) {
                    showNotification('Le panier est vide', 'error');
                    return;
                }
                // Create temporary receipt from current cart
                const tempSale = {
                    id: generateSaleId(),
                    user_id: currentUser.id,
                    user_name: currentUser.nom,
                    items: currentSales.map(sale => {
                        const stock = stocks.find(s => s.id === sale.stockId);
                        return {
                            product_name: stock?.nom || 'Produit inconnu',
                            product_code: stock?.code,
                            quantity: sale.quantity,
                            unit_price: sale.price_usd,
                            total_usd: sale.quantity * sale.price_usd,
                            total_fc: sale.quantity * sale.price_usd * currentExchangeRate
                        };
                    }),
                    items_count: currentSales.reduce((total, sale) => total + sale.quantity, 0),
                    total_usd: currentSales.reduce((total, sale) => total + (sale.quantity * sale.price_usd), 0),
                    total_fc: currentSales.reduce((total, sale) => total + (sale.quantity * sale.price_usd * currentExchangeRate), 0),
                    date: new Date().toISOString().split('T')[0],
                    timestamp: new Date().toISOString(),
                    status: 'pending'
                };
                generateReceipt(tempSale);
            });
        }
        
        // Confirm sales button
        if (confirmSalesBtn) {
            confirmSalesBtn.addEventListener('click', confirmSales);
        }
        
        // Quick actions
        if (quickAddBtn) {
            quickAddBtn.addEventListener('click', () => {
                quickAddModal.classList.add('active');
                quickSearch.focus();
            });
        }
        
        if (helpBtn) {
            helpBtn.addEventListener('click', () => {
                helpModal.classList.add('active');
            });
        }
        
        if (quickViewBtn) {
            quickViewBtn.addEventListener('click', () => {
                const lowStockCount = stocks.filter(s => s.quantite < 5).length;
                const outOfStockCount = stocks.filter(s => s.quantite === 0).length;
                
                showNotification(
                    `Vue rapide: ${lowStockCount} produit(s) en stock limité, ${outOfStockCount} en rupture`,
                    'info'
                );
            });
        }
        
        // Quick search
        if (quickSearch) {
            quickSearch.addEventListener('input', () => {
                performQuickSearch(quickSearch.value);
            });
        }
        
        // Quick add confirm
        if (confirmQuickAdd) {
            confirmQuickAdd.addEventListener('click', quickAddProduct);
        }
        
        // Cancel quick add
        if (cancelQuickAdd) {
            cancelQuickAdd.addEventListener('click', () => {
                quickAddModal.classList.remove('active');
                quickSearch.value = '';
                quickQuantity.value = 1;
            });
        }
        
        // Close help
        if (closeHelp) {
            closeHelp.addEventListener('click', () => {
                helpModal.classList.remove('active');
            });
        }
        
        // Receipt modal
        if (closeReceipt) {
            closeReceipt.addEventListener('click', () => {
                receiptModal.classList.remove('active');
            });
        }
        
        if (printReceiptBtnModal) {
            printReceiptBtnModal.addEventListener('click', printReceipt);
        }
        
        // Session warning
        if (redirectHome) {
            redirectHome.addEventListener('click', () => {
                window.location.href = 'index.html';
            });
        }
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Escape to close modals
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal.active').forEach(modal => {
                    modal.classList.remove('active');
                });
            }
            
            // Ctrl/Cmd + F to focus search
            if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
                e.preventDefault();
                if (searchStock) {
                    searchStock.focus();
                    searchStock.select();
                }
            }
            
            // Ctrl/Cmd + K for quick add
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                quickAddModal.classList.add('active');
                quickSearch.focus();
            }
        });
    }
});