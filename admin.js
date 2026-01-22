// Admin JavaScript for Stock-App - Version Complète et Fonctionnelle

document.addEventListener('DOMContentLoaded', () => {
    // Vérification d'authentification
    checkAuthentication();
    
    // DOM Elements
    const navItems = document.querySelectorAll('.nav-item');
    const currentSection = document.getElementById('currentSection');
    const adminDate = document.getElementById('adminDate');
    const adminExchangeRate = document.getElementById('adminExchangeRate');
    const editRateBtn = document.getElementById('editRateBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    
    // Dashboard elements
    const salesToday = document.getElementById('salesToday');
    const salesTodayFC = document.getElementById('salesTodayFC');
    const salesWeek = document.getElementById('salesWeek');
    const salesWeekFC = document.getElementById('salesWeekFC');
    const salesMonth = document.getElementById('salesMonth');
    const salesMonthFC = document.getElementById('salesMonthFC');
    const totalStocks = document.getElementById('totalStocks');
    
    // Stocks management
    const addStockBtn = document.getElementById('addStockBtn');
    const stocksTableBody = document.getElementById('stocksTableBody');
    const selectAll = document.getElementById('selectAll');
    const deleteSelectedBtn = document.getElementById('deleteSelectedBtn');
    const selectedCount = document.getElementById('selectedCount');
    const searchStockAdmin = document.getElementById('searchStockAdmin');
    const categoryFilterAdmin = document.getElementById('categoryFilterAdmin');
    const qualityFilter = document.getElementById('qualityFilter');
    
    // Stock modal
    const stockModal = document.getElementById('stockModal');
    const modalStockTitle = document.getElementById('modalStockTitle');
    const stockForm = document.getElementById('stockForm');
    const stockId = document.getElementById('stockId');
    const stockName = document.getElementById('stockName');
    const stockQuantity = document.getElementById('stockQuantity');
    const stockPrice = document.getElementById('stockPrice');
    const stockCategory = document.getElementById('stockCategory');
    const stockQuality = document.getElementById('stockQuality');
    const stockDescription = document.getElementById('stockDescription');
    const stockPhoto = document.getElementById('stockPhoto');
    const photoPreview = document.getElementById('photoPreview');
    const saveStock = document.getElementById('saveStock');
    const cancelStock = document.getElementById('cancelStock');
    
    // Categories
    const addCategoryBtn = document.getElementById('addCategoryBtn');
    const categoriesGrid = document.getElementById('categoriesGrid');
    
    // Category modal
    const categoryModal = document.getElementById('categoryModal');
    const modalCategoryTitle = document.getElementById('modalCategoryTitle');
    const categoryForm = document.getElementById('categoryForm');
    const categoryId = document.getElementById('categoryId');
    const categoryName = document.getElementById('categoryName');
    const categoryDescription = document.getElementById('categoryDescription');
    const saveCategory = document.getElementById('saveCategory');
    const cancelCategory = document.getElementById('cancelCategory');
    
    // Sales
    const salesPeriodFilter = document.getElementById('salesPeriodFilter');
    const salesStatusFilter = document.getElementById('salesStatusFilter');
    const salesTableBodyAdmin = document.getElementById('salesTableBodyAdmin');
    const totalSalesAmount = document.getElementById('totalSalesAmount');
    const pendingSalesCount = document.getElementById('pendingSalesCount');
    
    // Currency
    const currentRate = document.getElementById('currentRate');
    const rateUpdated = document.getElementById('rateUpdated');
    const updateRateForm = document.getElementById('updateRateForm');
    const newRate = document.getElementById('newRate');
    const rateHistory = document.getElementById('rateHistory');
    
    // Users
    const addUserBtn = document.getElementById('addUserBtn');
    const usersTableBody = document.getElementById('usersTableBody');
    
    // User modal
    const userModal = document.getElementById('userModal');
    const modalUserTitle = document.getElementById('modalUserTitle');
    const userForm = document.getElementById('userForm');
    const userId = document.getElementById('userId');
    const userName = document.getElementById('userName');
    const userEmail = document.getElementById('userEmail');
    const userPassword = document.getElementById('userPassword');
    const userRole = document.getElementById('userRole');
    const saveUser = document.getElementById('saveUser');
    const cancelUser = document.getElementById('cancelUser');
    
    // Confirmation modal
    const confirmModal = document.getElementById('confirmModal');
    const confirmTitle = document.getElementById('confirmTitle');
    const confirmMessage = document.getElementById('confirmMessage');
    const cancelConfirm = document.getElementById('cancelConfirm');
    const confirmAction = document.getElementById('confirmAction');
    
    // Notification
    const notification = document.getElementById('notification');
    const notificationMessage = document.getElementById('notificationMessage');
    
    // State
    let currentExchangeRate = 2300;
    let categories = [];
    let stocks = [];
    let users = [];
    let sales = [];
    let rateHistoryList = [];
    let recentActivity = [];
    let selectedStocks = new Set();
    let pendingAction = null;
    let pendingData = null;
    
    // Initialize
    init();
    
    // Initialize application
    async function init() {
        updateDate();
        await loadData();
        setupEventListeners();
        loadDashboardData();
        switchSection('dashboard');
    }
    
    // Check authentication
    function checkAuthentication() {
        const authData = localStorage.getItem('stockAppAuth');
        if (!authData) {
            window.location.href = 'login.html';
            return;
        }
        
        try {
            const auth = JSON.parse(authData);
            if (!auth.loggedIn || auth.role !== 'admin') {
                window.location.href = 'login.html';
            }
        } catch (e) {
            window.location.href = 'login.html';
        }
    }
    
    // Load all data
    async function loadData() {
        await loadExchangeRate();
        await loadCategories();
        await loadStocks();
        await loadUsers();
        await loadSales();
        await loadRateHistory();
        await loadRecentActivity();
    }
    
    // Update current date
    function updateDate() {
        if (adminDate) {
            const now = new Date();
            adminDate.textContent = now.toLocaleDateString('fr-FR', {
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
            
            if (adminExchangeRate) {
                adminExchangeRate.textContent = formatNumber(currentExchangeRate);
            }
            if (currentRate) {
                currentRate.textContent = formatNumber(currentExchangeRate);
            }
            
            const lastUpdated = localStorage.getItem('stockAppExchangeRateUpdated');
            if (rateUpdated && lastUpdated) {
                rateUpdated.textContent = new Date(lastUpdated).toLocaleString('fr-FR');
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
                    { id: 1, nom: 'Électronique', description: 'Appareils électroniques et gadgets', created_at: new Date().toISOString() },
                    { id: 2, nom: 'Informatique', description: 'Ordinateurs et accessoires informatiques', created_at: new Date().toISOString() },
                    { id: 3, nom: 'Mobilier', description: 'Meubles et décoration', created_at: new Date().toISOString() },
                    { id: 4, nom: 'Alimentation', description: 'Produits alimentaires', created_at: new Date().toISOString() },
                    { id: 5, nom: 'Vêtements', description: 'Habits et accessoires vestimentaires', created_at: new Date().toISOString() }
                ];
                localStorage.setItem('stockAppCategories', JSON.stringify(categories));
            }
            
            // Populate category selects
            populateCategorySelects();
            
        } catch (error) {
            console.error('Error loading categories:', error);
            showNotification('Erreur de chargement des catégories', 'error');
        }
    }
    
    // Populate category selects
    function populateCategorySelects() {
        // Stock modal select
        if (stockCategory) {
            stockCategory.innerHTML = '<option value="">Sélectionner une catégorie</option>';
            categories.forEach(category => {
                const option = document.createElement('option');
                option.value = category.id;
                option.textContent = category.nom;
                stockCategory.appendChild(option);
            });
        }
        
        // Filter select
        if (categoryFilterAdmin) {
            categoryFilterAdmin.innerHTML = '<option value="">Toutes les catégories</option>';
            categories.forEach(category => {
                const option = document.createElement('option');
                option.value = category.id;
                option.textContent = category.nom;
                categoryFilterAdmin.appendChild(option);
            });
        }
    }
    
    // Load stocks
    async function loadStocks() {
        try {
            const savedStocks = localStorage.getItem('stockAppStocks');
            if (savedStocks) {
                stocks = JSON.parse(savedStocks);
            } else {
                // Default stocks
                stocks = [
                    
                   
                ];
                localStorage.setItem('stockAppStocks', JSON.stringify(stocks));
            }
            
        } catch (error) {
            console.error('Error loading stocks:', error);
            showNotification('Erreur de chargement des stocks', 'error');
        }
    }
    
    // Load users
    async function loadUsers() {
        try {
            const savedUsers = localStorage.getItem('stockAppUsers');
            if (savedUsers) {
                users = JSON.parse(savedUsers);
            } else {
                // Default users
                users = 
                    
                
                localStorage.setItem('stockAppUsers', JSON.stringify(users));
            }
            
        } catch (error) {
            console.error('Error loading users:', error);
            showNotification('Erreur de chargement des utilisateurs', 'error');
        }
    }
    
    // Load sales
    async function loadSales() {
        try {
            const savedSales = localStorage.getItem('stockAppSales');
            if (savedSales) {
                sales = JSON.parse(savedSales);
            } else {
                // Generate demo sales data
                sales = generateDemoSales();
                localStorage.setItem('stockAppSales', JSON.stringify(sales));
            }
            
        } catch (error) {
            console.error('Error loading sales:', error);
            showNotification('Erreur de chargement des ventes', 'error');
        }
    }
    
    // Generate demo sales data
    function generateDemoSales() {
        const demoSales = [];
        const statuses = ['en_attente', 'valide', 'annule'];
        const today = new Date();
        
        // Generate sales for the last 30 days
        for (let i = 0; i < 50; i++) {
            const saleDate = new Date(today);
            saleDate.setDate(today.getDate() - Math.floor(Math.random() * 30));
            
            const stock = stocks[Math.floor(Math.random() * stocks.length)];
            const quantity = Math.floor(Math.random() * 5) + 1;
            const total_usd = quantity * stock.prix_usd;
            const total_fc = total_usd * currentExchangeRate;
            const status = statuses[Math.floor(Math.random() * statuses.length)];
            
            demoSales.push({
                id: i + 1,
                stock_id: stock.id,
                stock_nom: stock.nom,
                utilisateur_id: Math.floor(Math.random() * 3) + 1,
                utilisateur_nom: ['Innovatech Admin', 'John Doe', 'Jane Smith'][Math.floor(Math.random() * 3)],
                quantite: quantity,
                prix_unitaire_usd: stock.prix_usd,
                montant_total_usd: total_usd,
                montant_total_fc: total_fc,
                date_vente: saleDate.toISOString().split('T')[0],
                heure_vente: `${Math.floor(Math.random() * 24).toString().padStart(2, '0')}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}:00`,
                status: status,
                created_at: saleDate.toISOString()
            });
        }
        
        return demoSales;
    }
    
    // Load rate history
    async function loadRateHistory() {
        try {
            const savedHistory = localStorage.getItem('stockAppRateHistory');
            if (savedHistory) {
                rateHistoryList = JSON.parse(savedHistory);
            } else {
                // Default history
                rateHistoryList = [
                    {
                        id: 1,
                        old_rate: 2300,
                        new_rate: 2300,
                        changed_by: 'System',
                        changed_at: new Date().toISOString()
                    }
                ];
                localStorage.setItem('stockAppRateHistory', JSON.stringify(rateHistoryList));
            }
            
        } catch (error) {
            console.error('Error loading rate history:', error);
        }
    }
    
    // Load recent activity
    async function loadRecentActivity() {
        try {
            const savedActivity = localStorage.getItem('stockAppRecentActivity');
            if (savedActivity) {
                recentActivity = JSON.parse(savedActivity);
            } else {
                // Generate recent activity from existing data
                recentActivity = generateRecentActivity();
                localStorage.setItem('stockAppRecentActivity', JSON.stringify(recentActivity));
            }
            
        } catch (error) {
            console.error('Error loading recent activity:', error);
        }
    }
    
    // Generate recent activity
    function generateRecentActivity() {
        const activity = [];
        const types = ['stock_added', 'stock_updated', 'sale_created', 'sale_validated', 'user_logged_in'];
        const today = new Date();
        
        for (let i = 0; i < 10; i++) {
            const activityDate = new Date(today);
            activityDate.setHours(today.getHours() - Math.floor(Math.random() * 24));
            activityDate.setMinutes(today.getMinutes() - Math.floor(Math.random() * 60));
            
            const type = types[Math.floor(Math.random() * types.length)];
            let message = '';
            let icon = '';
            
            switch (type) {
                case 'stock_added':
                    message = 'Nouveau stock ajouté';
                    icon = 'fas fa-box';
                    break;
                case 'stock_updated':
                    message = 'Stock mis à jour';
                    icon = 'fas fa-edit';
                    break;
                case 'sale_created':
                    message = 'Nouvelle vente enregistrée';
                    icon = 'fas fa-shopping-cart';
                    break;
                case 'sale_validated':
                    message = 'Vente validée';
                    icon = 'fas fa-check-circle';
                    break;
                case 'user_logged_in':
                    message = 'Utilisateur connecté';
                    icon = 'fas fa-user';
                    break;
            }
            
            activity.push({
                id: i + 1,
                type: type,
                message: message,
                icon: icon,
                user: 'Administrateur',
                timestamp: activityDate.toISOString()
            });
        }
        
        return activity.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    }
    
    // Load dashboard data
    function loadDashboardData() {
        calculateDashboardStats();
        renderCharts();
        renderRecentActivity();
    }
    
    // Calculate dashboard statistics
    function calculateDashboardStats() {
        const today = new Date().toISOString().split('T')[0];
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        const monthAgo = new Date();
        monthAgo.setDate(monthAgo.getDate() - 30);
        
        let todaySales = { total_usd: 0, total_fc: 0 };
        let weekSales = { total_usd: 0, total_fc: 0 };
        let monthSales = { total_usd: 0, total_fc: 0 };
        
        sales.forEach(sale => {
            const saleDate = new Date(sale.date_vente);
            const saleTotalUSD = sale.montant_total_usd;
            const saleTotalFC = sale.montant_total_fc;
            
            if (sale.status === 'valide') {
                if (sale.date_vente === today) {
                    todaySales.total_usd += saleTotalUSD;
                    todaySales.total_fc += saleTotalFC;
                }
                
                if (saleDate >= weekAgo) {
                    weekSales.total_usd += saleTotalUSD;
                    weekSales.total_fc += saleTotalFC;
                }
                
                if (saleDate >= monthAgo) {
                    monthSales.total_usd += saleTotalUSD;
                    monthSales.total_fc += saleTotalFC;
                }
            }
        });
        
        // Update dashboard stats
        if (salesToday) salesToday.textContent = `${todaySales.total_usd.toFixed(2)} $`;
        if (salesTodayFC) salesTodayFC.textContent = `${formatNumber(todaySales.total_fc)} FC`;
        if (salesWeek) salesWeek.textContent = `${weekSales.total_usd.toFixed(2)} $`;
        if (salesWeekFC) salesWeekFC.textContent = `${formatNumber(weekSales.total_fc)} FC`;
        if (salesMonth) salesMonth.textContent = `${monthSales.total_usd.toFixed(2)} $`;
        if (salesMonthFC) salesMonthFC.textContent = `${formatNumber(monthSales.total_fc)} FC`;
        if (totalStocks) totalStocks.textContent = stocks.length;
    }
    
    // Render charts
    function renderCharts() {
        renderSalesChart();
        renderCategoryChart();
    }
    
    // Render sales chart
    function renderSalesChart() {
        const ctx = document.getElementById('salesChart');
        if (!ctx) return;
        
        // Destroy existing chart
        if (ctx.chart) {
            ctx.chart.destroy();
        }
        
        // Prepare data for last 7 days
        const salesByDay = {};
        const today = new Date();
        
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            salesByDay[dateStr] = 0;
        }
        
        // Sum sales by day
        sales.forEach(sale => {
            if (sale.status === 'valide' && salesByDay.hasOwnProperty(sale.date_vente)) {
                salesByDay[sale.date_vente] += sale.montant_total_usd;
            }
        });
        
        const labels = Object.keys(salesByDay).map(date => {
            const d = new Date(date);
            return d.toLocaleDateString('fr-FR', { weekday: 'short' });
        });
        
        const data = Object.values(salesByDay);
        
        // Create chart
        ctx.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Ventes (USD)',
                    data: data,
                    borderColor: '#2563eb',
                    backgroundColor: 'rgba(37, 99, 235, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return value + ' $';
                            }
                        }
                    }
                }
            }
        });
    }
    
    // Render category chart
    function renderCategoryChart() {
        const ctx = document.getElementById('categoryChart');
        if (!ctx) return;
        
        // Destroy existing chart
        if (ctx.chart) {
            ctx.chart.destroy();
        }
        
        // Calculate category distribution
        const categoryData = {};
        categories.forEach(category => {
            categoryData[category.nom] = 0;
        });
        
        stocks.forEach(stock => {
            const category = categories.find(c => c.id === stock.categorie_id);
            if (category) {
                categoryData[category.nom] += stock.quantite;
            }
        });
        
        const labels = Object.keys(categoryData);
        const data = Object.values(categoryData);
        
        // Colors for chart
        const colors = [
            '#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
            '#ec4899', '#14b8a6', '#f97316', '#84cc16', '#06b6d4'
        ];
        
        // Create chart
        ctx.chart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: colors.slice(0, labels.length),
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'right'
                    }
                }
            }
        });
    }
    
    // Render recent activity
    function renderRecentActivity() {
        const container = document.getElementById('recentActivity');
        if (!container) return;
        
        container.innerHTML = '';
        
        recentActivity.slice(0, 5).forEach(activity => {
            const timeAgo = getTimeAgo(new Date(activity.timestamp));
            const activityItem = document.createElement('div');
            activityItem.className = 'activity-item';
            activityItem.innerHTML = `
                <div class="activity-icon">
                    <i class="${activity.icon}"></i>
                </div>
                <div class="activity-content">
                    <p class="activity-message">${activity.message}</p>
                    <span class="activity-time">${timeAgo} • ${activity.user}</span>
                </div>
            `;
            container.appendChild(activityItem);
        });
    }
    
    // Render stocks table
    function renderStocksTable() {
        if (!stocksTableBody) return;
        
        const searchTerm = searchStockAdmin?.value.toLowerCase() || '';
        const categoryId = categoryFilterAdmin?.value || '';
        const quality = qualityFilter?.value || '';
        
        const filteredStocks = stocks.filter(stock => {
            const matchesSearch = stock.nom.toLowerCase().includes(searchTerm) ||
                                 stock.description?.toLowerCase().includes(searchTerm);
            const matchesCategory = !categoryId || stock.categorie_id == categoryId;
            const matchesQuality = !quality || stock.qualite === quality;
            
            return matchesSearch && matchesCategory && matchesQuality;
        });
        
        stocksTableBody.innerHTML = '';
        
        if (filteredStocks.length === 0) {
            stocksTableBody.innerHTML = `
                <tr>
                    <td colspan="9" class="empty-table">
                        <i class="fas fa-box-open"></i>
                        <p>Aucun stock trouvé</p>
                    </td>
                </tr>
            `;
            return;
        }
        
        filteredStocks.forEach(stock => {
            const row = document.createElement('tr');
            const totalFC = stock.prix_usd * currentExchangeRate;
            const category = categories.find(c => c.id == stock.categorie_id);
            const isSelected = selectedStocks.has(stock.id);
            
            row.innerHTML = `
                <td>
                    <input type="checkbox" class="stock-checkbox" data-id="${stock.id}" ${isSelected ? 'checked' : ''}>
                </td>
                <td>
                    <div class="stock-photo-small">
                        <i class="fas fa-box"></i>
                    </div>
                </td>
                <td>${stock.nom}</td>
                <td>${category?.nom || 'Non catégorisé'}</td>
                <td>
                    <span class="quantity-badge ${stock.quantite < 5 ? 'low-stock' : ''}">
                        ${stock.quantite}
                    </span>
                </td>
                <td>${stock.prix_usd.toFixed(2)} $</td>
                <td>${formatNumber(totalFC)} FC</td>
                <td>
                    <span class="quality-badge quality-${stock.qualite}">
                        ${stock.qualite}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-action btn-edit-stock" data-id="${stock.id}" title="Modifier">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-action btn-delete-stock" data-id="${stock.id}" title="Supprimer">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            `;
            
            stocksTableBody.appendChild(row);
        });
        
        updateSelectedCount();
        updateStocksTableListeners();
    }
    
    // Render categories grid
    function renderCategories() {
        if (!categoriesGrid) return;
        
        categoriesGrid.innerHTML = '';
        
        if (categories.length === 0) {
            categoriesGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-tags"></i>
                    <h3>Aucune catégorie</h3>
                    <p>Commencez par créer vos premières catégories.</p>
                </div>
            `;
            return;
        }
        
        // Count stocks per category
        const stockCounts = {};
        stocks.forEach(stock => {
            stockCounts[stock.categorie_id] = (stockCounts[stock.categorie_id] || 0) + 1;
        });
        
        categories.forEach(category => {
            const card = document.createElement('div');
            card.className = 'category-card';
            card.innerHTML = `
                <div class="category-header">
                    <h4 class="category-name">${category.nom}</h4>
                    <span class="category-count">${stockCounts[category.id] || 0}</span>
                </div>
                <p class="category-description">${category.description || 'Aucune description'}</p>
                <div class="category-actions">
                    <button class="btn btn-outline btn-sm btn-edit-category" data-id="${category.id}">
                        <i class="fas fa-edit"></i> Modifier
                    </button>
                    <button class="btn btn-danger btn-sm btn-delete-category" data-id="${category.id}">
                        <i class="fas fa-trash"></i> Supprimer
                    </button>
                </div>
            `;
            
            categoriesGrid.appendChild(card);
        });
        
        updateCategoriesListeners();
    }
    
    // Render sales table
    function renderSalesTable() {
        if (!salesTableBodyAdmin) return;
        
        const period = salesPeriodFilter?.value || 'today';
        const status = salesStatusFilter?.value || '';
        const today = new Date().toISOString().split('T')[0];
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        const monthAgo = new Date();
        monthAgo.setDate(monthAgo.getDate() - 30);
        
        const filteredSales = sales.filter(sale => {
            const saleDate = new Date(sale.date_vente);
            let matchesPeriod = true;
            
            if (period === 'today') {
                matchesPeriod = sale.date_vente === today;
            } else if (period === 'week') {
                matchesPeriod = saleDate >= weekAgo;
            } else if (period === 'month') {
                matchesPeriod = saleDate >= monthAgo;
            }
            
            const matchesStatus = !status || sale.status === status;
            
            return matchesPeriod && matchesStatus;
        });
        
        salesTableBodyAdmin.innerHTML = '';
        
        if (filteredSales.length === 0) {
            salesTableBodyAdmin.innerHTML = `
                <tr>
                    <td colspan="9" class="empty-table">
                        <i class="fas fa-chart-bar"></i>
                        <p>Aucune vente trouvée</p>
                    </td>
                </tr>
            `;
            return;
        }
        
        let totalAmount = 0;
        let pendingCount = 0;
        
        filteredSales.forEach(sale => {
            const row = document.createElement('tr');
            const date = new Date(sale.date_vente + 'T' + sale.heure_vente);
            
            totalAmount += sale.montant_total_usd;
            if (sale.status === 'en_attente') pendingCount++;
            
            row.innerHTML = `
                <td>${sale.id}</td>
                <td>
                    ${date.toLocaleDateString('fr-FR')}<br>
                    <small>${date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</small>
                </td>
                <td>${sale.stock_nom}</td>
                <td>${sale.quantite}</td>
                <td>${sale.prix_unitaire_usd.toFixed(2)} $</td>
                <td>${sale.montant_total_usd.toFixed(2)} $</td>
                <td>${formatNumber(sale.montant_total_fc)} FC</td>
                <td>
                    <span class="status-badge status-${sale.status}">
                        ${sale.status === 'valide' ? 'Validé' : 
                          sale.status === 'en_attente' ? 'En attente' : 'Annulé'}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        ${sale.status === 'en_attente' ? `
                            <button class="btn-action btn-validate-sale" data-id="${sale.id}" title="Valider">
                                <i class="fas fa-check"></i>
                            </button>
                        ` : ''}
                        <button class="btn-action btn-cancel-sale" data-id="${sale.id}" title="Annuler">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </td>
            `;
            
            salesTableBodyAdmin.appendChild(row);
        });
        
        // Update summary
        if (totalSalesAmount) {
            totalSalesAmount.textContent = `${totalAmount.toFixed(2)} $`;
        }
        if (pendingSalesCount) {
            pendingSalesCount.textContent = pendingCount;
        }
        
        updateSalesTableListeners();
    }
    
    // Render users table
    function renderUsersTable() {
        if (!usersTableBody) return;
        
        usersTableBody.innerHTML = '';
        
        users.forEach(user => {
            const row = document.createElement('tr');
            const createdDate = new Date(user.created_at);
            const lastLogin = user.last_login ? new Date(user.last_login) : null;
            
            row.innerHTML = `
                <td>${user.id}</td>
                <td>${user.nom}</td>
                <td>${user.email}</td>
                <td>
                    <span class="role-badge ${user.role}">
                        ${user.role === 'admin' ? 'Administrateur' : 'Utilisateur'}
                    </span>
                </td>
                <td>
                    ${lastLogin ? getTimeAgo(lastLogin) : 'Jamais'}
                </td>
                <td>${createdDate.toLocaleDateString('fr-FR')}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-action btn-edit-user" data-id="${user.id}" title="Modifier">
                            <i class="fas fa-edit"></i>
                        </button>
                        ${user.id !== 1 ? `
                            <button class="btn-action btn-delete-user" data-id="${user.id}" title="Supprimer">
                                <i class="fas fa-trash"></i>
                            </button>
                        ` : ''}
                    </div>
                </td>
            `;
            
            usersTableBody.appendChild(row);
        });
        
        updateUsersTableListeners();
    }
    
    // Render rate history
    function renderRateHistory() {
        if (!rateHistory) return;
        
        rateHistory.innerHTML = '';
        
        rateHistoryList.slice(0, 5).forEach(record => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            const date = new Date(record.changed_at);
            
            historyItem.innerHTML = `
                <div class="history-rate">
                    <span class="old-rate">${formatNumber(record.old_rate)} FC</span>
                    <i class="fas fa-arrow-right"></i>
                    <span class="new-rate">${formatNumber(record.new_rate)} FC</span>
                </div>
                <div class="history-info">
                    <span class="history-user">${record.changed_by}</span>
                    <span class="history-time">${getTimeAgo(date)}</span>
                </div>
            `;
            
            rateHistory.appendChild(historyItem);
        });
    }
    
    // Show stock modal
    function showStockModal(stockId = null) {
        resetModal('stock');
        
        if (stockId) {
            // Edit mode
            const stock = stocks.find(s => s.id == stockId);
            if (!stock) return;
            
            modalStockTitle.textContent = 'Modifier le Stock';
            stockId.value = stock.id;
            stockName.value = stock.nom;
            stockQuantity.value = stock.quantite;
            stockPrice.value = stock.prix_usd;
            stockCategory.value = stock.categorie_id || '';
            stockQuality.value = stock.qualite;
            stockDescription.value = stock.description || '';
            
            if (stock.photo_url) {
                photoPreview.innerHTML = `
                    <img src="${stock.photo_url}" alt="Preview">
                    <button type="button" class="btn-remove-photo" onclick="removePhoto()">
                        <i class="fas fa-times"></i>
                    </button>
                `;
            }
        } else {
            // Add mode
            modalStockTitle.textContent = 'Ajouter un Stock';
        }
        
        stockModal.classList.add('active');
    }
    
    // Save stock
    async function saveStockHandler() {
        // Validation
        if (!stockName.value.trim()) {
            showNotification('Le nom du stock est requis', 'error');
            return;
        }
        
        if (!stockQuantity.value || stockQuantity.value < 0) {
            showNotification('La quantité doit être un nombre positif', 'error');
            return;
        }
        
        if (!stockPrice.value || stockPrice.value <= 0) {
            showNotification('Le prix doit être supérieur à 0', 'error');
            return;
        }
        
        if (!stockCategory.value) {
            showNotification('Veuillez sélectionner une catégorie', 'error');
            return;
        }
        
        const stockData = {
            nom: stockName.value.trim(),
            quantite: parseInt(stockQuantity.value),
            prix_usd: parseFloat(stockPrice.value),
            categorie_id: parseInt(stockCategory.value),
            qualite: stockQuality.value,
            description: stockDescription.value.trim(),
            photo_url: '',
            updated_at: new Date().toISOString()
        };
        
        try {
            if (stockId.value) {
                // Update existing stock
                const index = stocks.findIndex(s => s.id == stockId.value);
                if (index !== -1) {
                    stockData.created_at = stocks[index].created_at;
                    stocks[index] = { ...stocks[index], ...stockData };
                    showNotification('Stock modifié avec succès', 'success');
                    
                    // Add to recent activity
                    addRecentActivity('stock_updated', `Stock "${stockData.nom}" modifié`);
                }
            } else {
                // Create new stock
                const newId = stocks.length > 0 ? Math.max(...stocks.map(s => s.id)) + 1 : 1;
                stockData.id = newId;
                stockData.created_at = new Date().toISOString();
                stocks.push(stockData);
                showNotification('Stock ajouté avec succès', 'success');
                
                // Add to recent activity
                addRecentActivity('stock_added', `Nouveau stock "${stockData.nom}" ajouté`);
            }
            
            // Save to localStorage
            localStorage.setItem('stockAppStocks', JSON.stringify(stocks));
            
            // Update UI
            stockModal.classList.remove('active');
            renderStocksTable();
            loadDashboardData();
            
        } catch (error) {
            console.error('Error saving stock:', error);
            showNotification('Erreur lors de la sauvegarde du stock', 'error');
        }
    }
    
    // Delete stock
    async function deleteStock(stockId) {
        showConfirmModal(
            'Supprimer le stock',
            'Êtes-vous sûr de vouloir supprimer ce stock ? Cette action est irréversible.',
            () => {
                const stock = stocks.find(s => s.id == stockId);
                if (!stock) return;
                
                stocks = stocks.filter(s => s.id !== stockId);
                localStorage.setItem('stockAppStocks', JSON.stringify(stocks));
                
                // Remove from selected
                selectedStocks.delete(stockId);
                
                showNotification('Stock supprimé avec succès', 'success');
                renderStocksTable();
                loadDashboardData();
                
                // Add to recent activity
                addRecentActivity('stock_deleted', `Stock "${stock.nom}" supprimé`);
            }
        );
    }
    
    // Delete selected stocks
    async function deleteSelectedStocks() {
        if (selectedStocks.size === 0) return;
        
        showConfirmModal(
            'Supprimer les stocks sélectionnés',
            `Êtes-vous sûr de vouloir supprimer ${selectedStocks.size} stock(s) ? Cette action est irréversible.`,
            () => {
                const deletedStocks = stocks.filter(s => selectedStocks.has(s.id));
                
                stocks = stocks.filter(s => !selectedStocks.has(s.id));
                localStorage.setItem('stockAppStocks', JSON.stringify(stocks));
                
                selectedStocks.clear();
                if (selectAll) selectAll.checked = false;
                
                showNotification(`${deletedStocks.length} stock(s) supprimé(s) avec succès`, 'success');
                renderStocksTable();
                loadDashboardData();
                
                // Add to recent activity
                addRecentActivity('stocks_deleted', `${deletedStocks.length} stock(s) supprimé(s)`);
            }
        );
    }
    
    // Show category modal
    function showCategoryModal(categoryId = null) {
        resetModal('category');
        
        if (categoryId) {
            // Edit mode
            const category = categories.find(c => c.id == categoryId);
            if (!category) return;
            
            modalCategoryTitle.textContent = 'Modifier la Catégorie';
            categoryId.value = category.id;
            categoryName.value = category.nom;
            categoryDescription.value = category.description || '';
        } else {
            // Add mode
            modalCategoryTitle.textContent = 'Ajouter une Catégorie';
        }
        
        categoryModal.classList.add('active');
    }
    
    // Save category
    async function saveCategoryHandler() {
        if (!categoryName.value.trim()) {
            showNotification('Le nom de la catégorie est requis', 'error');
            return;
        }
        
        const categoryData = {
            nom: categoryName.value.trim(),
            description: categoryDescription.value.trim(),
            created_at: new Date().toISOString()
        };
        
        try {
            if (categoryId.value) {
                // Update existing category
                const index = categories.findIndex(c => c.id == categoryId.value);
                if (index !== -1) {
                    categoryData.id = categories[index].id;
                    categoryData.created_at = categories[index].created_at;
                    categories[index] = categoryData;
                    showNotification('Catégorie modifiée avec succès', 'success');
                }
            } else {
                // Create new category
                const newId = categories.length > 0 ? Math.max(...categories.map(c => c.id)) + 1 : 1;
                categoryData.id = newId;
                categories.push(categoryData);
                showNotification('Catégorie ajoutée avec succès', 'success');
            }
            
            localStorage.setItem('stockAppCategories', JSON.stringify(categories));
            categoryModal.classList.remove('active');
            populateCategorySelects();
            renderCategories();
            loadDashboardData();
            
        } catch (error) {
            console.error('Error saving category:', error);
            showNotification('Erreur lors de la sauvegarde de la catégorie', 'error');
        }
    }
    
    // Delete category
    async function deleteCategory(categoryId) {
        // Check if category is used by any stock
        const usedByStocks = stocks.filter(s => s.categorie_id == categoryId);
        
        if (usedByStocks.length > 0) {
            showConfirmModal(
                'Supprimer la catégorie',
                `Cette catégorie est utilisée par ${usedByStocks.length} stock(s). Les stocks seront marqués comme non catégorisés. Continuer ?`,
                () => {
                    performCategoryDeletion(categoryId, usedByStocks);
                }
            );
        } else {
            showConfirmModal(
                'Supprimer la catégorie',
                'Êtes-vous sûr de vouloir supprimer cette catégorie ?',
                () => {
                    performCategoryDeletion(categoryId, []);
                }
            );
        }
    }
    
    // Perform category deletion
    function performCategoryDeletion(categoryId, usedByStocks) {
        const category = categories.find(c => c.id == categoryId);
        if (!category) return;
        
        // Remove category
        categories = categories.filter(c => c.id !== categoryId);
        localStorage.setItem('stockAppCategories', JSON.stringify(categories));
        
        // Update stocks that used this category
        if (usedByStocks.length > 0) {
            stocks.forEach(stock => {
                if (stock.categorie_id == categoryId) {
                    stock.categorie_id = null;
                }
            });
            localStorage.setItem('stockAppStocks', JSON.stringify(stocks));
        }
        
        showNotification('Catégorie supprimée avec succès', 'success');
        populateCategorySelects();
        renderCategories();
        renderStocksTable();
        loadDashboardData();
    }
    
    // Validate sale
    function validateSale(saleId) {
        const saleIndex = sales.findIndex(s => s.id == saleId);
        if (saleIndex === -1) return;
        
        sales[saleIndex].status = 'valide';
        localStorage.setItem('stockAppSales', JSON.stringify(sales));
        
        showNotification('Vente validée avec succès', 'success');
        renderSalesTable();
        loadDashboardData();
        
        // Add to recent activity
        addRecentActivity('sale_validated', 'Vente validée');
    }
    
    // Cancel sale
    function cancelSale(saleId) {
        showConfirmModal(
            'Annuler la vente',
            'Êtes-vous sûr de vouloir annuler cette vente ?',
            () => {
                const saleIndex = sales.findIndex(s => s.id == saleId);
                if (saleIndex === -1) return;
                
                sales[saleIndex].status = 'annule';
                localStorage.setItem('stockAppSales', JSON.stringify(sales));
                
                showNotification('Vente annulée avec succès', 'success');
                renderSalesTable();
                loadDashboardData();
                
                // Add to recent activity
                addRecentActivity('sale_cancelled', 'Vente annulée');
            }
        );
    }
    
    // Update exchange rate
    async function updateExchangeRateHandler() {
        const rate = parseFloat(newRate.value);
        
        if (!rate || rate <= 0) {
            showNotification('Veuillez saisir un taux valide', 'error');
            return;
        }
        
        const oldRate = currentExchangeRate;
        currentExchangeRate = rate;
        
        // Save to localStorage
        localStorage.setItem('stockAppExchangeRate', rate.toString());
        localStorage.setItem('stockAppExchangeRateUpdated', new Date().toISOString());
        
        // Add to history
        const historyRecord = {
            id: rateHistoryList.length + 1,
            old_rate: oldRate,
            new_rate: rate,
            changed_by: 'Administrateur',
            changed_at: new Date().toISOString()
        };
        
        rateHistoryList.unshift(historyRecord);
        localStorage.setItem('stockAppRateHistory', JSON.stringify(rateHistoryList));
        
        // Update UI
        if (adminExchangeRate) adminExchangeRate.textContent = formatNumber(rate);
        if (currentRate) currentRate.textContent = formatNumber(rate);
        if (rateUpdated) rateUpdated.textContent = new Date().toLocaleString('fr-FR');
        
        showNotification('Taux de change mis à jour avec succès', 'success');
        newRate.value = '';
        renderRateHistory();
        
        // Update dashboard and stocks table
        loadDashboardData();
        renderStocksTable();
        
        // Add to recent activity
        addRecentActivity('rate_updated', `Taux de change mis à jour: ${formatNumber(oldRate)} → ${formatNumber(rate)} FC`);
    }
    
    // Show user modal
    function showUserModal(userId = null) {
        resetModal('user');
        
        if (userId) {
            // Edit mode
            const user = users.find(u => u.id == userId);
            if (!user) return;
            
            modalUserTitle.textContent = 'Modifier l\'Utilisateur';
            userId.value = user.id;
            userName.value = user.nom;
            userEmail.value = user.email;
            userRole.value = user.role;
            userPassword.placeholder = 'Laisser vide pour ne pas modifier';
        } else {
            // Add mode
            modalUserTitle.textContent = 'Ajouter un Utilisateur';
            userPassword.required = true;
        }
        
        userModal.classList.add('active');
    }
    
    // Save user
    async function saveUserHandler() {
        // Validation
        if (!userName.value.trim()) {
            showNotification('Le nom est requis', 'error');
            return;
        }
        
        if (!userEmail.value.trim()) {
            showNotification('L\'email est requis', 'error');
            return;
        }
        
        if (!validateEmail(userEmail.value)) {
            showNotification('Adresse email invalide', 'error');
            return;
        }
        
        const userData = {
            nom: userName.value.trim(),
            email: userEmail.value.trim(),
            role: userRole.value,
            is_active: true,
            last_login: null
        };
        
        try {
            if (userId.value) {
                // Update existing user
                const index = users.findIndex(u => u.id == userId.value);
                if (index !== -1) {
                    userData.id = users[index].id;
                    userData.created_at = users[index].created_at;
                    userData.password = userPassword.value.trim() || users[index].password;
                    users[index] = userData;
                    showNotification('Utilisateur modifié avec succès', 'success');
                }
            } else {
                // Create new user
                if (!userPassword.value.trim()) {
                    showNotification('Le mot de passe est requis', 'error');
                    return;
                }
                
                const newId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
                userData.id = newId;
                userData.password = userPassword.value.trim();
                userData.created_at = new Date().toISOString();
                users.push(userData);
                showNotification('Utilisateur ajouté avec succès', 'success');
            }
            
            localStorage.setItem('stockAppUsers', JSON.stringify(users));
            userModal.classList.remove('active');
            renderUsersTable();
            
        } catch (error) {
            console.error('Error saving user:', error);
            showNotification('Erreur lors de la sauvegarde de l\'utilisateur', 'error');
        }
    }
    
    // Delete user
    function deleteUser(userId) {
        // Prevent deleting main admin
        if (userId === 1) {
            showNotification('Impossible de supprimer l\'administrateur principal', 'error');
            return;
        }
        
        showConfirmModal(
            'Supprimer l\'utilisateur',
            'Êtes-vous sûr de vouloir supprimer cet utilisateur ? Cette action est irréversible.',
            () => {
                users = users.filter(u => u.id !== userId);
                localStorage.setItem('stockAppUsers', JSON.stringify(users));
                
                showNotification('Utilisateur supprimé avec succès', 'success');
                renderUsersTable();
            }
        );
    }
    
    // Switch section
    function switchSection(sectionId) {
        // Hide all sections
        document.querySelectorAll('.section-content').forEach(section => {
            section.style.display = 'none';
        });
        
        // Show selected section
        const targetSection = document.getElementById(sectionId + 'Section');
        if (targetSection) {
            targetSection.style.display = 'block';
            
            // Update navigation
            navItems.forEach(item => {
                item.classList.remove('active');
                if (item.dataset.section === sectionId) {
                    item.classList.add('active');
                }
            });
            
            // Update title
            if (currentSection) {
                currentSection.textContent = getSectionTitle(sectionId);
            }
            
            // Load section data if needed
            switch (sectionId) {
                case 'dashboard':
                    loadDashboardData();
                    break;
                case 'stocks':
                    renderStocksTable();
                    break;
                case 'categories':
                    renderCategories();
                    break;
                case 'sales':
                    renderSalesTable();
                    break;
                case 'currency':
                    renderRateHistory();
                    break;
                case 'users':
                    renderUsersTable();
                    break;
            }
        }
    }
    
    // Get section title
    function getSectionTitle(sectionId) {
        const titles = {
            dashboard: 'Tableau de Bord',
            stocks: 'Gestion des Stocks',
            categories: 'Catégories',
            sales: 'Gestion des Ventes',
            currency: 'Taux de Change',
           
        };
        return titles[sectionId] || 'Tableau de Bord';
    }
    
    // Update selected count
    function updateSelectedCount() {
        const count = selectedStocks.size;
        if (selectedCount) selectedCount.textContent = count;
        if (deleteSelectedBtn) deleteSelectedBtn.disabled = count === 0;
    }
    
    // Update stocks table listeners
    function updateStocksTableListeners() {
        // Stock checkboxes
        document.querySelectorAll('.stock-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const id = parseInt(checkbox.dataset.id);
                if (checkbox.checked) {
                    selectedStocks.add(id);
                } else {
                    selectedStocks.delete(id);
                    if (selectAll) selectAll.checked = false;
                }
                updateSelectedCount();
            });
        });
        
        // Edit stock buttons
        document.querySelectorAll('.btn-edit-stock').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(btn.dataset.id);
                showStockModal(id);
            });
        });
        
        // Delete stock buttons
        document.querySelectorAll('.btn-delete-stock').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(btn.dataset.id);
                deleteStock(id);
            });
        });
    }
    
    // Update categories listeners
    function updateCategoriesListeners() {
        // Edit category buttons
        document.querySelectorAll('.btn-edit-category').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(btn.dataset.id);
                showCategoryModal(id);
            });
        });
        
        // Delete category buttons
        document.querySelectorAll('.btn-delete-category').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(btn.dataset.id);
                deleteCategory(id);
            });
        });
    }
    
    // Update sales table listeners
    function updateSalesTableListeners() {
        // Validate sale buttons
        document.querySelectorAll('.btn-validate-sale').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(btn.dataset.id);
                validateSale(id);
            });
        });
        
        // Cancel sale buttons
        document.querySelectorAll('.btn-cancel-sale').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(btn.dataset.id);
                cancelSale(id);
            });
        });
    }
    
    // Update users table listeners
    function updateUsersTableListeners() {
        // Edit user buttons
        document.querySelectorAll('.btn-edit-user').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(btn.dataset.id);
                showUserModal(id);
            });
        });
        
        // Delete user buttons
        document.querySelectorAll('.btn-delete-user').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(btn.dataset.id);
                deleteUser(id);
            });
        });
    }
    
    // Show confirmation modal
    function showConfirmModal(title, message, onConfirm) {
        if (confirmTitle) confirmTitle.textContent = title;
        if (confirmMessage) confirmMessage.textContent = message;
        
        pendingAction = onConfirm;
        confirmModal.classList.add('active');
    }
    
    // Show notification
    function showNotification(message, type = 'success') {
        if (!notification || !notificationMessage) return;
        
        notificationMessage.textContent = message;
        notification.className = `notification ${type}`;
        notification.style.display = 'flex';
        
        // Set icon based on type
        const icon = notification.querySelector('i');
        if (icon) {
            icon.className = type === 'success' ? 'fas fa-check-circle' :
                            type === 'error' ? 'fas fa-exclamation-circle' :
                            type === 'warning' ? 'fas fa-exclamation-triangle' : 'fas fa-info-circle';
        }
        
        // Auto-hide
        setTimeout(() => {
            notification.style.display = 'none';
        }, 3000);
    }
    
    // Reset modal form
    function resetModal(modalType) {
        switch (modalType) {
            case 'stock':
                stockForm.reset();
                stockId.value = '';
                photoPreview.innerHTML = '';
                break;
            case 'category':
                categoryForm.reset();
                categoryId.value = '';
                break;
            case 'user':
                userForm.reset();
                userId.value = '';
                userPassword.required = true;
                userPassword.placeholder = 'Mot de passe *';
                break;
        }
    }
    
    // Add recent activity
    function addRecentActivity(type, message) {
        const activity = {
            id: recentActivity.length + 1,
            type: type,
            message: message,
            icon: getActivityIcon(type),
            user: 'Administrateur',
            timestamp: new Date().toISOString()
        };
        
        recentActivity.unshift(activity);
        if (recentActivity.length > 50) {
            recentActivity = recentActivity.slice(0, 50);
        }
        
        localStorage.setItem('stockAppRecentActivity', JSON.stringify(recentActivity));
        
        // Update dashboard if visible
        if (document.getElementById('dashboardSection').style.display === 'block') {
            renderRecentActivity();
        }
    }
    
    // Get activity icon
    function getActivityIcon(type) {
        switch (type) {
            case 'stock_added': return 'fas fa-box';
            case 'stock_updated': return 'fas fa-edit';
            case 'stock_deleted': return 'fas fa-trash';
            case 'stocks_deleted': return 'fas fa-trash';
            case 'sale_created': return 'fas fa-shopping-cart';
            case 'sale_validated': return 'fas fa-check-circle';
            case 'sale_cancelled': return 'fas fa-times-circle';
            case 'rate_updated': return 'fas fa-money-bill-wave';
            case 'user_logged_in': return 'fas fa-user';
            default: return 'fas fa-info-circle';
        }
    }
    
    // Utility functions
    function formatNumber(num) {
        return new Intl.NumberFormat('fr-FR').format(num);
    }
    
    function getTimeAgo(date) {
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);
        
        if (diffMins < 1) return 'À l\'instant';
        if (diffMins < 60) return `Il y a ${diffMins} min`;
        if (diffHours < 24) return `Il y a ${diffHours} h`;
        if (diffDays < 7) return `Il y a ${diffDays} j`;
        return date.toLocaleDateString('fr-FR');
    }
    
    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
    
    // Set up event listeners
    function setupEventListeners() {
        // Navigation
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = item.dataset.section;
                switchSection(section);
            });
        });
        
        // Edit rate button
        if (editRateBtn) {
            editRateBtn.addEventListener('click', () => {
                switchSection('currency');
            });
        }
        
        // Logout button
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                // Clear auth data
                localStorage.removeItem('stockAppAuth');
                sessionStorage.removeItem('stockAppAuth');
                window.location.href = 'login.html';
            });
        }
        
        // Stocks management
        if (addStockBtn) {
            addStockBtn.addEventListener('click', () => {
                showStockModal();
            });
        }
        
        // Stock modal
        if (saveStock) {
            saveStock.addEventListener('click', saveStockHandler);
        }
        
        if (cancelStock) {
            cancelStock.addEventListener('click', () => {
                stockModal.classList.remove('active');
            });
        }
        
        // Category modal
        if (saveCategory) {
            saveCategory.addEventListener('click', saveCategoryHandler);
        }
        
        if (cancelCategory) {
            cancelCategory.addEventListener('click', () => {
                categoryModal.classList.remove('active');
            });
        }
        
        // User modal
        if (saveUser) {
            saveUser.addEventListener('click', saveUserHandler);
        }
        
        if (cancelUser) {
            cancelUser.addEventListener('click', () => {
                userModal.classList.remove('active');
            });
        }
        
        // Confirmation modal
        if (confirmAction) {
            confirmAction.addEventListener('click', () => {
                if (pendingAction) {
                    pendingAction();
                }
                confirmModal.classList.remove('active');
                pendingAction = null;
            });
        }
        
        if (cancelConfirm) {
            cancelConfirm.addEventListener('click', () => {
                confirmModal.classList.remove('active');
                pendingAction = null;
            });
        }
        
        // Close modals when clicking outside or close button
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                }
            });
            
            const closeBtn = modal.querySelector('.modal-close');
            if (closeBtn) {
                closeBtn.addEventListener('click', () => {
                    modal.classList.remove('active');
                });
            }
        });
        
        // Select all stocks
        if (selectAll) {
            selectAll.addEventListener('change', (e) => {
                const checkboxes = document.querySelectorAll('.stock-checkbox');
                checkboxes.forEach(checkbox => {
                    checkbox.checked = e.target.checked;
                    const id = parseInt(checkbox.dataset.id);
                    if (e.target.checked) {
                        selectedStocks.add(id);
                    } else {
                        selectedStocks.delete(id);
                    }
                });
                updateSelectedCount();
            });
        }
        
        // Delete selected stocks
        if (deleteSelectedBtn) {
            deleteSelectedBtn.addEventListener('click', deleteSelectedStocks);
        }
        
        // Stock search and filters
        if (searchStockAdmin) {
            searchStockAdmin.addEventListener('input', () => {
                renderStocksTable();
            });
        }
        
        if (categoryFilterAdmin) {
            categoryFilterAdmin.addEventListener('change', () => {
                renderStocksTable();
            });
        }
        
        if (qualityFilter) {
            qualityFilter.addEventListener('change', () => {
                renderStocksTable();
            });
        }
        
        // Sales filters
        if (salesPeriodFilter) {
            salesPeriodFilter.addEventListener('change', () => {
                renderSalesTable();
            });
        }
        
        if (salesStatusFilter) {
            salesStatusFilter.addEventListener('change', () => {
                renderSalesTable();
            });
        }
        
        // Add category button
        if (addCategoryBtn) {
            addCategoryBtn.addEventListener('click', () => {
                showCategoryModal();
            });
        }
        
        // Add user button
        if (addUserBtn) {
            addUserBtn.addEventListener('click', () => {
                showUserModal();
            });
        }
        
        // Update rate form
        if (updateRateForm) {
            updateRateForm.addEventListener('submit', (e) => {
                e.preventDefault();
                updateExchangeRateHandler();
            });
        }
        
        // Photo upload preview
        if (stockPhoto) {
            stockPhoto.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file && file.type.startsWith('image/')) {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        photoPreview.innerHTML = `
                            <img src="${e.target.result}" alt="Preview">
                            <button type="button" class="btn-remove-photo" onclick="removePhoto()">
                                <i class="fas fa-times"></i>
                            </button>
                        `;
                    };
                    reader.readAsDataURL(file);
                }
            });
        }
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal.active').forEach(modal => {
                    modal.classList.remove('active');
                });
            }
            
            // Ctrl/Cmd + S to save in modals
            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                e.preventDefault();
                if (stockModal.classList.contains('active')) {
                    saveStockHandler();
                } else if (categoryModal.classList.contains('active')) {
                    saveCategoryHandler();
                } else if (userModal.classList.contains('active')) {
                    saveUserHandler();
                }
            }
        });
    }
    
    // Remove photo function for global access
    window.removePhoto = function() {
        photoPreview.innerHTML = '';
        if (stockPhoto) stockPhoto.value = '';
    };
});

// Remplacer les fonctions loadStocks() et loadSales() par :
async function loadStocks() {
    try {
        const savedStocks = localStorage.getItem('stockAppStocks');
        if (savedStocks) {
            stocks = JSON.parse(savedStocks);
        } else {
            // Stocks vides au début
            stocks = [];
            localStorage.setItem('stockAppStocks', JSON.stringify(stocks));
        }
        
        renderStocksTable();
        
    } catch (error) {
        console.error('Error loading stocks:', error);
        showNotification('Erreur de chargement des stocks', 'error');
    }
}

async function loadSales() {
    try {
        const savedSales = localStorage.getItem('stockAppSales');
        if (savedSales) {
            sales = JSON.parse(savedSales);
        } else {
            // Ventes vides au début
            sales = [];
            localStorage.setItem('stockAppSales', JSON.stringify(sales));
        }
        
    } catch (error) {
        console.error('Error loading sales:', error);
        showNotification('Erreur de chargement des ventes', 'error');
    }
}

// Ajouter une fonction pour supprimer l'historique
function addClearHistoryButton() {
    const clearHistoryBtn = document.createElement('button');
    clearHistoryBtn.className = 'btn btn-danger btn-sm';
    clearHistoryBtn.innerHTML = '<i class="fas fa-trash"></i> Vider l\'historique';
    clearHistoryBtn.addEventListener('click', clearHistory);
    
    const salesSection = document.getElementById('salesSection');
    const sectionHeader = salesSection.querySelector('.section-header');
    if (sectionHeader) {
        sectionHeader.appendChild(clearHistoryBtn);
    }
}

async function clearHistory() {
    showConfirmModal(
        'Vider l\'historique',
        'Êtes-vous sûr de vouloir supprimer tout l\'historique des ventes ? Cette action est irréversible.',
        () => {
            sales = [];
            recentActivity = [];
            localStorage.removeItem('stockAppSales');
            localStorage.removeItem('stockAppRecentActivity');
            
            showNotification('Historique vidé avec succès', 'success');
            loadDashboardData();
            renderSalesTable();
            renderRecentActivity();
        }
    );
}

// Ajouter dans la fonction init() :
addClearHistoryButton();