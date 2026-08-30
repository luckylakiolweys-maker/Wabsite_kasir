/**
 * LUXCODE ULTRA - Nexus Store State Engine & Application Controller
 */

// Initial Seed Products
const INITIAL_PRODUCTS = [
    {
        id: 'prod-1',
        name: 'Nexus Wireless Mechanical Keyboard RGB',
        category: 'Elektronik',
        sku: 'SKU-001',
        price: 850000,
        stock: 18,
        image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80',
        description: 'Keyboard mekanikal wireless hotswap 75% dengan switch linear presisi tinggi.'
    },
    {
        id: 'prod-2',
        name: 'Ultra-Precision Wireless Gaming Mouse',
        category: 'Elektronik',
        sku: 'SKU-002',
        price: 520000,
        stock: 4,
        image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=600&q=80',
        description: 'Sensor optik 26.000 DPI, daya tahan baterai 80 jam, dan bobot ultralight 55g.'
    },
    {
        id: 'prod-3',
        name: 'Ergonomic Desk Mat Leather Edition',
        category: 'Aksesoris',
        sku: 'SKU-003',
        price: 195000,
        stock: 25,
        image: 'https://images.unsplash.com/photo-1616401784845-180882ba9ba8?auto=format&fit=crop&w=600&q=80',
        description: 'Alas meja bahan sintetis premium waterproof anti-slip ukuran 90x40cm.'
    },
    {
        id: 'prod-4',
        name: 'Smart Ambient RGB Desk Light Bar',
        category: 'Elektronik',
        sku: 'SKU-004',
        price: 340000,
        stock: 12,
        image: 'https://images.unsplash.com/photo-1507499739999-097706ad8914?auto=format&fit=crop&w=600&q=80',
        description: 'Lampu monitor LED dengan temperatur warna yang dapat disesuaikan dan sinkronisasi suara.'
    }
];

class NexusStoreEngine {
    constructor() {
        this.products = JSON.parse(localStorage.getItem('nexus_products')) || INITIAL_PRODUCTS;
        this.sales = JSON.parse(localStorage.getItem('nexus_sales')) || [];
        this.cart = JSON.parse(localStorage.getItem('nexus_cart')) || [];
        this.adminPin = localStorage.getItem('nexus_admin_pin') || '1234';
        this.isAdminAuthenticated = sessionStorage.getItem('nexus_admin_auth') === 'true';
        this.activeCategory = 'ALL';
        this.appliedDiscount = 0;

        this.init();
    }

    init() {
        this.saveState();
        this.renderStorefront();
        this.updateCartUI();
        this.updateAdminMetrics();
        lucide.createIcons();
    }

    saveState() {
        localStorage.setItem('nexus_products', JSON.stringify(this.products));
        localStorage.setItem('nexus_sales', JSON.stringify(this.sales));
        localStorage.setItem('nexus_cart', JSON.stringify(this.cart));
    }

    showToast(message, type = 'success') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        
        const bgColor = type === 'success' ? 'bg-emerald-600' : type === 'error' ? 'bg-red-600' : 'bg-brand-600';
        
        toast.className = `${bgColor} text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 text-xs font-semibold pointer-events-auto transform transition-all duration-300 translate-y-2 opacity-0`;
        toast.innerHTML = `
            <span>${message}</span>
        `;

        container.appendChild(toast);

        setTimeout(() => {
            toast.classList.remove('translate-y-2', 'opacity-0');
        }, 10);

        setTimeout(() => {
            toast.classList.add('opacity-0', 'translate-y-2');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // View Switcher Router
    switchView(viewName) {
        document.getElementById('view-store').classList.add('hidden');
        document.getElementById('view-tracker').classList.add('hidden');
        document.getElementById('view-admin').classList.add('hidden');

        document.getElementById(`view-${viewName}`).classList.remove('hidden');

        if (viewName === 'admin' && this.isAdminAuthenticated) {
            this.renderAdminInventory();
            this.renderAdminSales();
            this.updateAdminMetrics();
        }

        lucide.createIcons();
    }

    // Category & Filter Engine
    renderCategories() {
        const categories = ['ALL', ...new Set(this.products.map(p => p.category))];
        const container = document.getElementById('category-filter-list');

        container.innerHTML = categories.map(cat => `
            <button onclick="app.setCategory('${cat}')" class="px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                this.activeCategory === cat 
                ? 'bg-brand-600 text-white shadow-md' 
                : 'bg-gray-100 dark:bg-gray-900 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800'
            }">
                ${cat === 'ALL' ? 'Semua Produk' : cat}
            </button>
        `).join('');
    }

    setCategory(category) {
        this.activeCategory = category;
        this.filterProducts();
    }

    filterProducts() {
        this.renderCategories();
        const searchQuery = document.getElementById('store-search-input').value.toLowerCase();
        const sortOption = document.getElementById('sort-select').value;

        let filtered = this.products.filter(p => {
            const matchesCategory = this.activeCategory === 'ALL' || p.category === this.activeCategory;
            const matchesSearch = p.name.toLowerCase().includes(searchQuery) || 
                                  p.sku.toLowerCase().includes(searchQuery) || 
                                  p.category.toLowerCase().includes(searchQuery);
            return matchesCategory && matchesSearch;
        });

        // Sorting Logic
        if (sortOption === 'price-low') filtered.sort((a, b) => a.price - b.price);
        if (sortOption === 'price-high') filtered.sort((a, b) => b.price - a.price);
        if (sortOption === 'name') filtered.sort((a, b) => a.name.localeCompare(b.name));

        this.renderProductGrid(filtered);
    }

    renderStorefront() {
        this.renderCategories();
        this.filterProducts();
    }

    renderProductGrid(productList) {
        const grid = document.getElementById('product-grid');
        
        if (productList.length === 0) {
            grid.innerHTML = `
                <div class="col-span-full py-16 text-center space-y-3">
                    <div class="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto text-gray-400">
                        <i data-lucide="package-search" class="w-6 h-6"></i>
                    </div>
                    <p class="text-sm text-gray-500">Tidak ada produk ditemukan.</p>
                </div>
            `;
            lucide.createIcons();
            return;
        }

        grid.innerHTML = productList.map(p => `
            <div class="group relative flex flex-col rounded-3xl border border-gray-200 dark:border-darkborder bg-white dark:bg-darkcard overflow-hidden shadow-sm hover:shadow-xl hover:border-brand-500/50 transition-all duration-300">
                <div class="relative aspect-square w-full bg-gray-100 dark:bg-gray-900 overflow-hidden">
                    <img src="${p.image || 'https://via.placeholder.com/400'}" alt="${p.name}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
                    <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-black/60 backdrop-blur-md text-white">
                        ${p.category}
                    </span>
                    ${p.stock < 5 ? `<span class="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/90 text-white shadow-sm">Stok sisa ${p.stock}</span>` : ''}
                </div>
                <div class="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                        <span class="text-[10px] font-mono text-gray-400 block">${p.sku}</span>
                        <h3 class="font-semibold text-sm line-clamp-2 mt-0.5 text-gray-900 dark:text-gray-100 group-hover:text-brand-500 transition-colors">${p.name}</h3>
                    </div>
                    <div class="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-800/60">
                        <div>
                            <span class="text-xs text-gray-400 block">Harga</span>
                            <span class="font-display font-bold text-base text-gray-900 dark:text-white">Rp ${p.price.toLocaleString('id-ID')}</span>
                        </div>
                        <button onclick="app.addToCart('${p.id}')" ${p.stock <= 0 ? 'disabled' : ''} class="p-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:bg-gray-400 text-white shadow-md transition-all">
                            <i data-lucide="plus" class="w-4 h-4"></i>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');

        lucide.createIcons();
    }

    // Cart Management
    addToCart(productId) {
        const product = this.products.find(p => p.id === productId);
        if (!product) return;

        const existing = this.cart.find(item => item.productId === productId);
        if (existing) {
            if (existing.quantity >= product.stock) {
                this.showToast('Stok maksimum produk telah tercapai di keranjang', 'error');
                return;
            }
            existing.quantity++;
        } else {
            this.cart.push({ productId: product.id, quantity: 1 });
        }

        this.saveState();
        this.updateCartUI();
        this.showToast(`Berhasil menambahkan ${product.name} ke keranjang`);
    }

    updateCartQuantity(productId, delta) {
        const item = this.cart.find(i => i.productId === productId);
        if (!item) return;

        const product = this.products.find(p => p.id === productId);

        item.quantity += delta;
        if (item.quantity <= 0) {
            this.cart = this.cart.filter(i => i.productId !== productId);
        } else if (product && item.quantity > product.stock) {
            item.quantity = product.stock;
            this.showToast('Stok tidak mencukupi', 'error');
        }

        this.saveState();
        this.updateCartUI();
    }

    toggleCartDrawer() {
        const overlay = document.getElementById('cart-drawer-overlay');
        const drawer = document.getElementById('cart-drawer');

        if (drawer.classList.contains('translate-x-full')) {
            overlay.classList.remove('hidden');
            setTimeout(() => overlay.classList.remove('opacity-0'), 10);
            drawer.classList.remove('translate-x-full');
        } else {
            overlay.classList.add('opacity-0');
            drawer.classList.add('translate-x-full');
            setTimeout(() => overlay.classList.add('hidden'), 300);
        }
    }

    updateCartUI() {
        const container = document.getElementById('cart-items-container');
        const badge = document.getElementById('cart-badge-count');

        const totalItemsCount = this.cart.reduce((sum, i) => sum + i.quantity, 0);
        badge.innerText = totalItemsCount;

        if (this.cart.length === 0) {
            container.innerHTML = `
                <div class="h-full flex flex-col items-center justify-center text-center text-gray-400 space-y-3">
                    <i data-lucide="shopping-cart" class="w-12 h-12 text-gray-300 dark:text-gray-700"></i>
                    <p class="text-sm">Keranjang Anda masih kosong</p>
                </div>
            `;
            this.updateCartCalculations(0);
            lucide.createIcons();
            return;
        }

        let subtotal = 0;

        container.innerHTML = this.cart.map(item => {
            const product = this.products.find(p => p.id === item.productId);
            if (!product) return '';
            const itemSubtotal = product.price * item.quantity;
            subtotal += itemSubtotal;

            return `
                <div class="flex items-center justify-between gap-3 p-3 rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
                    <img src="${product.image}" class="w-12 h-12 rounded-xl object-cover">
                    <div class="flex-1 min-w-0">
                        <h4 class="text-xs font-semibold truncate">${product.name}</h4>
                        <span class="text-xs text-brand-500 font-bold">Rp ${product.price.toLocaleString('id-ID')}</span>
                    </div>
                    <div class="flex items-center gap-1.5 bg-white dark:bg-gray-800 p-1 rounded-xl border border-gray-200 dark:border-gray-700">
                        <button onclick="app.updateCartQuantity('${product.id}', -1)" class="p-1 hover:text-brand-500"><i data-lucide="minus" class="w-3 h-3"></i></button>
                        <span class="text-xs font-bold w-5 text-center">${item.quantity}</span>
                        <button onclick="app.updateCartQuantity('${product.id}', 1)" class="p-1 hover:text-brand-500"><i data-lucide="plus" class="w-3 h-3"></i></button>
                    </div>
                </div>
            `;
        }).join('');

        this.updateCartCalculations(subtotal);
        lucide.createIcons();
    }

    applyPromoCode() {
        const code = document.getElementById('promo-code-input').value.trim().toUpperCase();
        if (code === 'NEXUS10') {
            this.appliedDiscount = 0.10; // 10% discount
            this.showToast('Voucher NEXUS10 (Diskon 10%) berhasil dipasang');
        } else if (code === 'LUXCODE20') {
            this.appliedDiscount = 0.20; // 20% discount
            this.showToast('Voucher LUXCODE20 (Diskon 20%) berhasil dipasang');
        } else {
            this.showToast('Kode promo tidak valid', 'error');
            this.appliedDiscount = 0;
        }
        this.updateCartUI();
    }

    updateCartCalculations(subtotal) {
        const discountAmount = subtotal * this.appliedDiscount;
        const taxableAmount = subtotal - discountAmount;
        const tax = taxableAmount * 0.11; // 11% PPN
        const grandTotal = taxableAmount + tax;

        document.getElementById('cart-calc-subtotal').innerText = `Rp ${subtotal.toLocaleString('id-ID')}`;
        document.getElementById('cart-calc-discount').innerText = `- Rp ${discountAmount.toLocaleString('id-ID')}`;
        document.getElementById('cart-calc-tax').innerText = `Rp ${tax.toLocaleString('id-ID')}`;
        document.getElementById('cart-calc-grandtotal').innerText = `Rp ${grandTotal.toLocaleString('id-ID')}`;
        document.getElementById('checkout-modal-grandtotal').innerText = `Rp ${grandTotal.toLocaleString('id-ID')}`;
    }

    // Checkout Flow
    openCheckoutModal() {
        if (this.cart.length === 0) {
            this.showToast('Keranjang Anda kosong', 'error');
            return;
        }
        this.toggleCartDrawer();
        document.getElementById('modal-checkout').classList.remove('hidden');
    }

    handlePaymentMethodChange() {
        const method = document.getElementById('checkout-payment-method').value;
        const qrisBox = document.getElementById('qris-display-box');
        if (method === 'qris') {
            qrisBox.classList.remove('hidden');
        } else {
            qrisBox.classList.add('hidden');
        }
    }

    processCheckout(e) {
        e.preventDefault();

        const name = document.getElementById('checkout-name').value;
        const phone = document.getElementById('checkout-phone').value;
        const paymentMethod = document.getElementById('checkout-payment-method').value;

        let subtotal = 0;
        const items = this.cart.map(item => {
            const product = this.products.find(p => p.id === item.productId);
            subtotal += product.price * item.quantity;
            
            // Deduct inventory stock
            product.stock -= item.quantity;
            return {
                productId: product.id,
                name: product.name,
                price: product.price,
                quantity: item.quantity
            };
        });

        const discount = subtotal * this.appliedDiscount;
        const tax = (subtotal - discount) * 0.11;
        const grandTotal = subtotal - discount + tax;

        const invoiceId = `NEX-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

        const transaction = {
            invoiceId,
            date: new Date().toISOString(),
            customerName: name,
            customerPhone: phone,
            paymentMethod,
            items,
            subtotal,
            discount,
            tax,
            grandTotal,
            status: 'COMPLETED'
        };

        this.sales.unshift(transaction);
        this.cart = [];
        this.appliedDiscount = 0;

        this.saveState();
        this.updateCartUI();
        this.renderStorefront();
        this.closeModal('modal-checkout');

        this.showToast(`Transaksi berhasil! Invoice: ${invoiceId}`);
        this.printInvoiceReceipt(transaction);
    }

    printInvoiceReceipt(tx) {
        const container = document.getElementById('printable-invoice-content');
        container.innerHTML = `
            <div class="text-center space-y-1 pb-3 border-b border-dashed border-gray-300 dark:border-gray-700">
                <h2 class="font-bold text-sm">NEXUS STORE ENTERPRISE</h2>
                <p>Jl. Jendral Sudirman Kav 52, Jakarta</p>
                <p>Invoice: ${tx.invoiceId}</p>
                <p>Tanggal: ${new Date(tx.date).toLocaleString('id-ID')}</p>
            </div>
            <div class="space-y-1 py-2 border-b border-dashed border-gray-300 dark:border-gray-700">
                <p>Pelanggan: ${tx.customerName} (${tx.customerPhone})</p>
                <p>Metode: ${tx.paymentMethod.toUpperCase()}</p>
            </div>
            <div class="space-y-2 py-2 border-b border-dashed border-gray-300 dark:border-gray-700">
                ${tx.items.map(i => `
                    <div class="flex justify-between">
                        <span>${i.name} x${i.quantity}</span>
                        <span>Rp ${(i.price * i.quantity).toLocaleString('id-ID')}</span>
                    </div>
                `).join('')}
            </div>
            <div class="space-y-1 pt-2">
                <div class="flex justify-between"><span>Subtotal</span><span>Rp ${tx.subtotal.toLocaleString('id-ID')}</span></div>
                <div class="flex justify-between"><span>Diskon</span><span>- Rp ${tx.discount.toLocaleString('id-ID')}</span></div>
                <div class="flex justify-between"><span>PPN (11%)</span><span>Rp ${tx.tax.toLocaleString('id-ID')}</span></div>
                <div class="flex justify-between font-bold text-sm pt-1 border-t border-gray-200"><span>Grand Total</span><span>Rp ${tx.grandTotal.toLocaleString('id-ID')}</span></div>
            </div>
            <div class="text-center pt-4 text-[10px] text-gray-500">
                Terima kasih telah berbelanja di Nexus Store!
            </div>
        `;

        document.getElementById('modal-invoice-print').classList.remove('hidden');
    }

    // Order Tracking Logic
    trackOrder() {
        const query = document.getElementById('tracker-input').value.trim().toUpperCase();
        const resultBox = document.getElementById('tracker-result');

        const found = this.sales.find(s => s.invoiceId === query);

        if (!found) {
            resultBox.classList.remove('hidden');
            resultBox.innerHTML = `
                <div class="text-center py-6 text-red-500 space-y-1">
                    <i data-lucide="alert-circle" class="w-8 h-8 mx-auto"></i>
                    <p class="font-bold text-sm">Invoice "${query}