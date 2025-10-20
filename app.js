// app.js - الملف الرئيسي للتطبيق

class WarehouseApp {
    constructor() {
        this.currentPage = 'dashboard';
        this.cart = []; // سلة المشتريات
        this.cartTotal = 0; // المجموع الكلي
        this.currentUser = null;
        this.userRoles = {
            'admin': ['dashboard', 'products', 'categories', 'suppliers', 'transactions', 'sales', 'customers', 'reports', 'inventory', 'backup', 'users'],
            'manager': ['dashboard', 'products', 'categories', 'suppliers', 'transactions', 'sales', 'customers', 'reports', 'inventory'],
            'cashier': ['dashboard', 'sales', 'products'],
            'employee': ['dashboard', 'products', 'sales', 'customers']
        };
        this.init();
    }

// دالة حفظ المنتجات في LocalStorage
saveProductsToStorage(products) {
    try {
        localStorage.setItem('warehouse_products', JSON.stringify(products));
        console.log('✅ تم حفظ المنتجات في التخزين المحلي');
        return true;
    } catch (error) {
        console.error('❌ خطأ في حفظ المنتجات:', error);
        this.showAlert('خطأ', 'فشل في حفظ البيانات المحلية', 'error');
        return false;
    }
}

// دالة جلب المنتجات من LocalStorage
getProductsFromStorage() {
    try {
        const products = localStorage.getItem('warehouse_products');
        if (products) {
            return JSON.parse(products);
        }
        return null;
    } catch (error) {
        console.error('❌ خطأ في جلب المنتجات:', error);
        return null;
    }
}

// دالة التهيئة - تحميل بيانات نموذجية إذا لا يوجد بيانات
initializeProducts() {
    let products = this.getProductsFromStorage();
    
    if (!products || products.length === 0) {
        console.log('🔄 جاري تهيئة بيانات المنتجات الأولى...');
        products = this.generateSampleProducts();
        this.saveProductsToStorage(products);
        this.showAlert('معلومة', 'تم تهيئة بيانات المنتجات الأولى', 'info');
    }
    
    return products;
}

// دالة تحديث منتج معين
updateProductInStorage(updatedProduct) {
    let products = this.getProductsFromStorage();
    if (!products) return false;
    
    const index = products.findIndex(p => p.id === updatedProduct.id);
    if (index !== -1) {
        products[index] = updatedProduct;
        return this.saveProductsToStorage(products);
    }
    return false;
}

// دالة إضافة منتج جديد
addProductToStorage(newProduct) {
    let products = this.getProductsFromStorage();
    if (!products) products = [];
    
    // توليد ID جديد
    const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
    newProduct.id = newId;
    
    products.push(newProduct);
    return this.saveProductsToStorage(products);
}

// دالة حذف منتج
deleteProductFromStorage(productId) {
    let products = this.getProductsFromStorage();
    if (!products) return false;
    
    products = products.filter(p => p.id !== productId);
    return this.saveProductsToStorage(products);
}

// دالة حفظ العملاء في LocalStorage
saveCustomersToStorage(customers) {
    try {
        localStorage.setItem('warehouse_customers', JSON.stringify(customers));
        console.log('✅ تم حفظ العملاء في التخزين المحلي');
        return true;
    } catch (error) {
        console.error('❌ خطأ في حفظ العملاء:', error);
        this.showAlert('خطأ', 'فشل في حفظ بيانات العملاء', 'error');
        return false;
    }
}

// دالة جلب العملاء من LocalStorage
getCustomersFromStorage() {
    try {
        const customers = localStorage.getItem('warehouse_customers');
        if (customers) {
            return JSON.parse(customers);
        }
        return null;
    } catch (error) {
        console.error('❌ خطأ في جلب العملاء:', error);
        return null;
    }
}

// دالة التهيئة - تحميل بيانات نموذجية إذا لا يوجد بيانات
initializeCustomers() {
    let customers = this.getCustomersFromStorage();
    
    if (!customers || customers.length === 0) {
        console.log('🔄 جاري تهيئة بيانات العملاء الأولى...');
        customers = this.generateSampleCustomers();
        this.saveCustomersToStorage(customers);
        this.showAlert('معلومة', 'تم تهيئة بيانات العملاء الأولى', 'info');
    }
    
    return customers;
}

// دالة تحديث عميل معين
updateCustomerInStorage(updatedCustomer) {
    let customers = this.getCustomersFromStorage();
    if (!customers) return false;
    
    const index = customers.findIndex(c => c.id === updatedCustomer.id);
    if (index !== -1) {
        customers[index] = updatedCustomer;
        return this.saveCustomersToStorage(customers);
    }
    return false;
}

// دالة إضافة عميل جديد
addCustomerToStorage(newCustomer) {
    let customers = this.getCustomersFromStorage();
    if (!customers) customers = [];
    
    // توليد ID جديد
    const newId = customers.length > 0 ? Math.max(...customers.map(c => c.id)) + 1 : 1;
    newCustomer.id = newId;
    
    customers.push(newCustomer);
    return this.saveCustomersToStorage(customers);
}

// دالة حذف عميل
deleteCustomerFromStorage(customerId) {
    let customers = this.getCustomersFromStorage();
    if (!customers) return false;
    
    customers = customers.filter(c => c.id !== customerId);
    return this.saveCustomersToStorage(customers);
}

// دالة حفظ عميل جديد
saveCustomer() {
    // الحصول على البيانات من النموذج
    const form = document.getElementById('customerForm');
    const formData = new FormData(form);
    
    // تجهيز بيانات العميل
    const customerData = {
        name: formData.get('name').trim(),
        email: formData.get('email').trim(),
        phone: formData.get('phone').trim(),
        type: formData.get('type'),
        status: formData.get('status') ? 'active' : 'inactive',
        address: formData.get('address').trim(),
        notes: formData.get('notes').trim(),
        totalPurchases: 0,
        lastPurchase: new Date().toISOString().split('T')[0]
    };

    // التحقق من الحقول المطلوبة
    if (!customerData.name || !customerData.email) {
        this.showAlert('خطأ', 'يرجى ملء جميع الحقول المطلوبة', 'error');
        return;
    }

    // حفظ العميل في التخزين
    if (this.addCustomerToStorage(customerData)) {
        this.showAlert('نجاح', 'تم حفظ العميل بنجاح', 'success');
        
        // إغلاق المودال
        const modal = bootstrap.Modal.getInstance(document.getElementById('customerModal'));
        if (modal) modal.hide();
        
        // إعادة تحميل البيانات
        this.loadCustomersData();
    } else {
        this.showAlert('خطأ', 'فشل في حفظ العميل', 'error');
    }
}

// دالة حفظ الموردين في LocalStorage
saveSuppliersToStorage(suppliers) {
    try {
        localStorage.setItem('warehouse_suppliers', JSON.stringify(suppliers));
        console.log('✅ تم حفظ الموردين في التخزين المحلي');
        return true;
    } catch (error) {
        console.error('❌ خطأ في حفظ الموردين:', error);
        this.showAlert('خطأ', 'فشل في حفظ بيانات الموردين', 'error');
        return false;
    }
}

// دالة جلب الموردين من LocalStorage
getSuppliersFromStorage() {
    try {
        const suppliers = localStorage.getItem('warehouse_suppliers');
        if (suppliers) {
            return JSON.parse(suppliers);
        }
        return null;
    } catch (error) {
        console.error('❌ خطأ في جلب الموردين:', error);
        return null;
    }
}

// دالة التهيئة - تحميل بيانات نموذجية إذا لا يوجد بيانات
initializeSuppliers() {
    let suppliers = this.getSuppliersFromStorage();
    
    if (!suppliers || suppliers.length === 0) {
        console.log('🔄 جاري تهيئة بيانات الموردين الأولى...');
        suppliers = this.generateSampleSuppliers();
        this.saveSuppliersToStorage(suppliers);
        this.showAlert('معلومة', 'تم تهيئة بيانات الموردين الأولى', 'info');
    }
    
    return suppliers;
}

// دالة تحديث مورد معين
updateSupplierInStorage(updatedSupplier) {
    let suppliers = this.getSuppliersFromStorage();
    if (!suppliers) return false;
    
    const index = suppliers.findIndex(s => s.id === updatedSupplier.id);
    if (index !== -1) {
        suppliers[index] = updatedSupplier;
        return this.saveSuppliersToStorage(suppliers);
    }
    return false;
}

// دالة إضافة مورد جديد
addSupplierToStorage(newSupplier) {
    let suppliers = this.getSuppliersFromStorage();
    if (!suppliers) suppliers = [];
    
    // توليد ID جديد
    const newId = suppliers.length > 0 ? Math.max(...suppliers.map(s => s.id)) + 1 : 1;
    newSupplier.id = newId;
    
    suppliers.push(newSupplier);
    return this.saveSuppliersToStorage(suppliers);
}

// دالة حذف مورد
deleteSupplierFromStorage(supplierId) {
    let suppliers = this.getSuppliersFromStorage();
    if (!suppliers) return false;
    
    suppliers = suppliers.filter(s => s.id !== supplierId);
    return this.saveSuppliersToStorage(suppliers);
}

// دالة حفظ مورد جديد
saveSupplier() {
    const form = document.getElementById('supplierForm');
    const formData = new FormData(form);
    
    // تجهيز بيانات المورد
    const supplierData = {
        name: formData.get('name').trim(),
        contactPerson: formData.get('contactPerson').trim(),
        email: formData.get('email').trim(),
        phone: formData.get('phone').trim(),
        address: formData.get('address').trim(),
        type: formData.get('type'),
        paymentTerms: formData.get('paymentTerms'),
        deliveryTime: formData.get('deliveryTime'),
        notes: formData.get('notes').trim(),
        status: formData.get('status') ? 'active' : 'inactive',
        productCount: 0,
        totalOrders: 0,
        totalPurchases: 0,
        lastOrder: new Date().toISOString().split('T')[0],
        rating: 4.0
    };

    // التحقق من الحقول المطلوبة
    if (!supplierData.name || !supplierData.email) {
        this.showAlert('خطأ', 'يرجى ملء جميع الحقول المطلوبة', 'error');
        return;
    }

    // حفظ المورد في التخزين
    if (this.addSupplierToStorage(supplierData)) {
        this.showAlert('نجاح', 'تم حفظ المورد بنجاح', 'success');
        
        // إغلاق المودال
        const modal = bootstrap.Modal.getInstance(document.getElementById('supplierModal'));
        if (modal) modal.hide();
        
        // إعادة تحميل البيانات
        this.loadSuppliersData();
    } else {
        this.showAlert('خطأ', 'فشل في حفظ المورد', 'error');
    }
}

// دالة حفظ الفئات في LocalStorage
saveCategoriesToStorage(categories) {
    try {
        localStorage.setItem('warehouse_categories', JSON.stringify(categories));
        console.log('✅ تم حفظ الفئات في التخزين المحلي');
        return true;
    } catch (error) {
        console.error('❌ خطأ في حفظ الفئات:', error);
        this.showAlert('خطأ', 'فشل في حفظ بيانات الفئات', 'error');
        return false;
    }
}

// دالة جلب الفئات من LocalStorage
getCategoriesFromStorage() {
    try {
        const categories = localStorage.getItem('warehouse_categories');
        if (categories) {
            return JSON.parse(categories);
        }
        return null;
    } catch (error) {
        console.error('❌ خطأ في جلب الفئات:', error);
        return null;
    }
}

// دالة التهيئة - تحميل بيانات نموذجية إذا لا يوجد بيانات
initializeCategories() {
    let categories = this.getCategoriesFromStorage();
    
    if (!categories || categories.length === 0) {
        console.log('🔄 جاري تهيئة بيانات الفئات الأولى...');
        categories = this.generateSampleCategories();
        this.saveCategoriesToStorage(categories);
        this.showAlert('معلومة', 'تم تهيئة بيانات الفئات الأولى', 'info');
    }
    
    return categories;
}

// دالة تحديث فئة معينة
updateCategoryInStorage(updatedCategory) {
    let categories = this.getCategoriesFromStorage();
    if (!categories) return false;
    
    const index = categories.findIndex(c => c.id === updatedCategory.id);
    if (index !== -1) {
        categories[index] = updatedCategory;
        return this.saveCategoriesToStorage(categories);
    }
    return false;
}

// دالة إضافة فئة جديدة
addCategoryToStorage(newCategory) {
    let categories = this.getCategoriesFromStorage();
    if (!categories) categories = [];
    
    // توليد ID جديد
    const newId = categories.length > 0 ? Math.max(...categories.map(c => c.id)) + 1 : 1;
    newCategory.id = newId;
    
    categories.push(newCategory);
    return this.saveCategoriesToStorage(categories);
}

// دالة حذف فئة
deleteCategoryFromStorage(categoryId) {
    let categories = this.getCategoriesFromStorage();
    if (!categories) return false;
    
    categories = categories.filter(c => c.id !== categoryId);
    return this.saveCategoriesToStorage(categories);
}

// دالة حفظ العمليات في LocalStorage
saveTransactionsToStorage(transactions) {
    try {
        localStorage.setItem('warehouse_transactions', JSON.stringify(transactions));
        console.log('✅ تم حفظ العمليات في التخزين المحلي');
        return true;
    } catch (error) {
        console.error('❌ خطأ في حفظ العمليات:', error);
        this.showAlert('خطأ', 'فشل في حفظ بيانات العمليات', 'error');
        return false;
    }
}

// دالة جلب العمليات من LocalStorage
getTransactionsFromStorage() {
    try {
        const transactions = localStorage.getItem('warehouse_transactions');
        if (transactions) {
            return JSON.parse(transactions);
        }
        return null;
    } catch (error) {
        console.error('❌ خطأ في جلب العمليات:', error);
        return null;
    }
}

// دالة التهيئة - تحميل بيانات نموذجية إذا لا يوجد بيانات
initializeTransactions() {
    let transactions = this.getTransactionsFromStorage();
    
    if (!transactions || transactions.length === 0) {
        console.log('🔄 جاري تهيئة بيانات العمليات الأولى...');
        transactions = this.generateSampleTransactions();
        this.saveTransactionsToStorage(transactions);
        this.showAlert('معلومة', 'تم تهيئة بيانات العمليات الأولى', 'info');
    }
    
    return transactions;
}

// دالة إضافة عملية جديدة
addTransactionToStorage(newTransaction) {
    let transactions = this.getTransactionsFromStorage();
    if (!transactions) transactions = [];
    
    // توليد ID جديد
    const transactionId = `TXN-${new Date().getTime()}`;
    newTransaction.id = transactionId;
    newTransaction.date = new Date().toISOString();
    
    transactions.unshift(newTransaction); // إضافة في البداية للترتيب الزمني
    return this.saveTransactionsToStorage(transactions);
}

// دالة تحديث حالة العملية
updateTransactionStatus(transactionId, newStatus) {
    let transactions = this.getTransactionsFromStorage();
    if (!transactions) return false;
    
    const index = transactions.findIndex(t => t.id === transactionId);
    if (index !== -1) {
        transactions[index].status = newStatus;
        return this.saveTransactionsToStorage(transactions);
    }
    return false;
}

// دالة حساب حالة المخزون بناء على البيانات الحقيقية
calculateInventoryStatus(products) {
    return products.map(product => {
        // حساب الأيام المتبقية بناء على معدل البيع
        const salesRate = product.salesRate || 1; // إذا لم يوجد معدل بيع، افترض 1
        const daysUntilOut = salesRate > 0 ? Math.floor(product.quantity / salesRate * 7) : 0;
        
        // تحديد مستوى المخزون
        let stockLevel = 'normal';
        if (product.quantity === 0) {
            stockLevel = 'out';
        } else if (product.quantity < product.minQuantity) {
            stockLevel = product.quantity <= 3 ? 'critical' : 'low';
        }

        // حساب الكمية المطلوبة لإعادة الطلب
        const reorderQuantity = Math.max(
            product.minQuantity * 2 - product.quantity,
            product.minQuantity
        );

        return {
            id: product.id,
            barcode: product.barcode,
            name: product.name,
            category: product.category,
            currentStock: product.quantity,
            minStock: product.minQuantity,
            maxStock: product.maxStock || product.minQuantity * 5,
            cost: product.purchasePrice,
            price: product.price,
            salesRate: salesRate,
            lastPurchase: product.lastPurchase || new Date().toISOString().split('T')[0],
            preferredSupplier: product.supplier || 'غير محدد',
            supplierPhone: '+966501234567', // يمكن جلبها من بيانات الموردين لاحقاً
            reorderQuantity: reorderQuantity,
            daysUntilOut: daysUntilOut,
            stockLevel: stockLevel,
            notes: product.notes || ''
        };
    }).filter(item => item.stockLevel !== 'normal'); // عرض فقط المنتجات المنخفضة
}

// دالة تحليل بيانات المبيعات
analyzeSalesData(transactions) {
    // تصفية المبيعات المكتملة فقط
    const salesTransactions = transactions.filter(t => 
        t.type === 'sale' && t.status === 'completed'
    );
    
    // تحليل المبيعات حسب الأيام
    const daysOfWeek = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
    const dailySales = daysOfWeek.map(day => ({
        day: day,
        amount: 0,
        percentage: 10 // الحد الأدنى للعرض
    }));
    
    // توزيع المبيعات على الأيام (محاكاة - يمكن تطويره بتحليل التواريخ الفعلية)
    salesTransactions.forEach((transaction, index) => {
        const dayIndex = index % 7;
        dailySales[dayIndex].amount += transaction.amount;
    });
    
    // حساب النسب المئوية
    const maxAmount = Math.max(...dailySales.map(d => d.amount));
    dailySales.forEach(day => {
        day.percentage = maxAmount > 0 ? Math.max(10, (day.amount / maxAmount) * 80) : 10;
    });
    
    const totalWeeklySales = dailySales.reduce((sum, day) => sum + day.amount, 0);
    
    return {
        dailySales: dailySales,
        totalWeeklySales: totalWeeklySales,
        totalTransactions: salesTransactions.length
    };
}

// دالة الحصول على أفضل يوم مبيعات
getBestSalesDay(dailySales) {
    const bestDay = dailySales.reduce((best, current) => 
        current.amount > best.amount ? current : best
    );
    return `${bestDay.day} - ${bestDay.amount.toLocaleString()} ر.س`;
}

// دالة تحليل أداء المنتجات
analyzeProductPerformance(transactions, products) {
    const productSalesMap = {};
    
    // تحليل المبيعات لكل منتج
    transactions.forEach(transaction => {
        if (transaction.type === 'sale' && transaction.status === 'completed' && transaction.items) {
            transaction.items.forEach(item => {
                if (!productSalesMap[item.name]) {
                    productSalesMap[item.name] = {
                        name: item.name,
                        salesCount: 0,
                        totalSales: 0
                    };
                }
                productSalesMap[item.name].salesCount += item.quantity;
                productSalesMap[item.name].totalSales += item.quantity * item.price;
            });
        }
    });
    
    // إذا لم توجد بيانات، استخدم بيانات افتراضية
    if (Object.keys(productSalesMap).length === 0) {
        return products.slice(0, 4).map(product => ({
            name: product.name,
            salesCount: Math.floor(Math.random() * 20) + 5,
            totalSales: Math.floor(Math.random() * 10000) + 1000
        }));
    }
    
    return Object.values(productSalesMap)
        .sort((a, b) => b.totalSales - a.totalSales)
        .slice(0, 8);
}

// دالة تحليل أداء المخزون
analyzeInventoryPerformance(products) {
    return products
        .map(product => {
            let stockLevel = 'good';
            if (product.quantity === 0) {
                stockLevel = 'out';
            } else if (product.quantity < product.minQuantity) {
                stockLevel = product.quantity <= 3 ? 'critical' : 'low';
            }
            
            return {
                ...product,
                stockLevel: stockLevel,
                turnoverRate: product.salesRate ? (product.salesRate / product.quantity) : 0
            };
        })
        .sort((a, b) => {
            // ترتيب حسب مستوى الخطورة أولاً
            const priority = { 'critical': 3, 'low': 2, 'out': 1, 'good': 0 };
            return priority[b.stockLevel] - priority[a.stockLevel] || b.turnoverRate - a.turnoverRate;
        });
}

// دالة خصم الكميات من المخزون
// دالة خصم الكميات من المخزون
deductInventoryFromCart() {
    try {
        const products = this.initializeProducts();
        
        this.cart.forEach(cartItem => {
            const product = products.find(p => p.id === cartItem.id);
            if (product) {
                if (product.quantity >= cartItem.quantity) {
                    product.quantity -= cartItem.quantity;
                    
                    // تحديث معدل البيع
                    if (!product.salesRate) product.salesRate = 0;
                    product.salesRate = (product.salesRate + cartItem.quantity) / 2;
                    
                    // تحديث آخر تاريخ بيع
                    product.lastSale = new Date().toISOString().split('T')[0];
                } else {
                    throw new Error(`الكمية غير متوفرة للمنتج: ${product.name}`);
                }
            }
        });
        
        // حفظ التغييرات في التخزين
        return this.saveProductsToStorage(products);
    } catch (error) {
        console.error('❌ خطأ في خصم المخزون:', error);
        this.showAlert('خطأ', error.message, 'error');
        return false;
    }
}

// تحديث أحدث المنتجات في لوحة التحكم
updateRecentProducts(products) {
    const recentContainer = document.getElementById('recent-products');
    if (!recentContainer) return;

    const recentProducts = products
        .sort((a, b) => new Date(b.lastSale || b.createdAt) - new Date(a.lastSale || a.createdAt))
        .slice(0, 5);

    let html = '';
    if (recentProducts.length === 0) {
        html = '<tr><td colspan="4" class="text-center text-muted">لا توجد منتجات</td></tr>';
    } else {
        recentProducts.forEach(product => {
            html += `
                <tr>
                    <td>${product.barcode}</td>
                    <td>${product.name}</td>
                    <td>${product.quantity}</td>
                    <td>${product.price.toLocaleString()} ر.س</td>
                </tr>
            `;
        });
    }
    
    recentContainer.innerHTML = html;
}

// تحديث التنبيهات السريعة في لوحة التحكم
updateQuickAlerts(products, transactions) {
    const alertsContainer = document.getElementById('quick-alerts');
    if (!alertsContainer) return;

    const lowStockProducts = products.filter(p => p.quantity < p.minQuantity);
    const outOfStockProducts = products.filter(p => p.quantity === 0);
    const today = new Date().toISOString().split('T')[0];
    const todaySales = transactions.filter(t => t.type === 'sale' && t.date.includes(today)).length;

    let alertsHTML = '';

    if (outOfStockProducts.length > 0) {
        alertsHTML += `
            <div class="alert alert-danger">
                <i class="fas fa-exclamation-triangle me-2"></i>
                <strong>${outOfStockProducts.length} منتج نفذ من المخزون</strong>
            </div>
        `;
    }

    if (lowStockProducts.length > 0) {
        alertsHTML += `
            <div class="alert alert-warning">
                <i class="fas fa-clock me-2"></i>
                <strong>${lowStockProducts.length} منتج منخفض المخزون</strong>
            </div>
        `;
    }

    if (todaySales === 0) {
        alertsHTML += `
            <div class="alert alert-info">
                <i class="fas fa-shopping-cart me-2"></i>
                <strong>لا توجد مبيعات اليوم</strong>
            </div>
        `;
    }

    if (!alertsHTML) {
        alertsHTML = `
            <div class="alert alert-success">
                <i class="fas fa-check-circle me-2"></i>
                <strong>جميع الأنظمة تعمل بشكل طبيعي</strong>
            </div>
        `;
    }

    alertsContainer.innerHTML = alertsHTML;
}

// تحسين البحث العام
setupGlobalSearch() {
    const searchInput = document.getElementById('global-search');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            if (searchTerm.length > 2) {
                this.performGlobalSearch(searchTerm);
            }
        });
    }
}

// البحث الشامل في جميع البيانات
performGlobalSearch(searchTerm) {
    const products = this.initializeProducts();
    const customers = this.initializeCustomers();
    const suppliers = this.initializeSuppliers();
    
    const results = {
        products: products.filter(p => 
            p.name.toLowerCase().includes(searchTerm) || 
            p.barcode.includes(searchTerm)
        ),
        customers: customers.filter(c =>
            c.name.toLowerCase().includes(searchTerm) ||
            c.email.toLowerCase().includes(searchTerm) ||
            c.phone.includes(searchTerm)
        ),
        suppliers: suppliers.filter(s =>
            s.name.toLowerCase().includes(searchTerm) ||
            s.contactPerson.toLowerCase().includes(searchTerm)
        )
    };
    
    // يمكن تطوير هذه الدالة لعرض نتائج البحث في واجهة مخصصة
    console.log('نتائج البحث:', results);
}

// التحقق من صحة البيانات المدخلة
validateData(data, type) {
    const errors = [];
    
    switch(type) {
        case 'product':
            if (!data.name || data.name.trim().length < 2) {
                errors.push('اسم المنتج يجب أن يكون على الأقل حرفين');
            }
            if (!data.barcode || data.barcode.trim().length < 3) {
                errors.push('الباركود مطلوب');
            }
            if (data.price <= 0) {
                errors.push('سعر البيع يجب أن يكون أكبر من الصفر');
            }
            if (data.purchasePrice <= 0) {
                errors.push('سعر الشراء يجب أن يكون أكبر من الصفر');
            }
            if (data.price < data.purchasePrice) {
                errors.push('سعر البيع يجب أن يكون أكبر من سعر الشراء');
            }
            break;
            
        case 'customer':
            if (!data.name || data.name.trim().length < 2) {
                errors.push('اسم العميل يجب أن يكون على الأقل حرفين');
            }
            if (!data.email || !this.isValidEmail(data.email)) {
                errors.push('البريد الإلكتروني غير صالح');
            }
            if (!data.phone || data.phone.trim().length < 10) {
                errors.push('رقم الهاتف يجب أن يكون على الأقل 10 أرقام');
            }
            break;
    }
    
    return errors;
}

// التحقق من صحة البريد الإلكتروني
isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// دالة تهيئة المستخدمين
// دالة تهيئة المستخدمين - محدثة
initializeUsers() {
    try {
        let users = this.getUsersFromStorage();
        
        if (!users || users.length === 0) {
            console.log('🔄 جاري إنشاء بيانات المستخدمين الأولى...');
            users = [
                {
                    id: 1,
                    username: 'admin',
                    password: '123456', // كلمة مرور بسيطة للتجربة
                    name: 'مدير النظام',
                    role: 'admin',
                    email: 'admin@warehouse.com',
                    phone: '+966500000001',
                    status: 'active',
                    lastLogin: null,
                    createdAt: new Date().toISOString()
                },
                {
                    id: 2,
                    username: 'manager',
                    password: '123456',
                    name: 'مدير المبيعات',
                    role: 'manager',
                    email: 'manager@warehouse.com',
                    phone: '+966500000002',
                    status: 'active',
                    lastLogin: null,
                    createdAt: new Date().toISOString()
                },
                {
                    id: 3,
                    username: 'cashier',
                    password: '123456', 
                    name: 'كاشير المتجر',
                    role: 'cashier',
                    email: 'cashier@warehouse.com',
                    phone: '+966500000003',
                    status: 'active',
                    lastLogin: null,
                    createdAt: new Date().toISOString()
                }
            ];
            this.saveUsersToStorage(users);
            console.log('✅ تم إنشاء بيانات المستخدمين:', users);
        }
        
        return users;
    } catch (error) {
        console.error('❌ خطأ في تهيئة المستخدمين:', error);
        return [];
    }
}

// دوال التخزين للمستخدمين
saveUsersToStorage(users) {
    try {
        localStorage.setItem('warehouse_users', JSON.stringify(users));
        return true;
    } catch (error) {
        console.error('❌ خطأ في حفظ المستخدمين:', error);
        return false;
    }
}

getUsersFromStorage() {
    try {
        const users = localStorage.getItem('warehouse_users');
        return users ? JSON.parse(users) : null;
    } catch (error) {
        console.error('❌ خطأ في جلب المستخدمين:', error);
        return null;
    }
}

// دالة تسجيل الدخول
// دالة تسجيل الدخول - محدثة
login(username, password) {
    try {
        const users = this.initializeUsers();
        const user = users.find(u => 
            u.username === username && 
            u.password === password && 
            u.status === 'active'
        );
        
        if (user) {
            console.log('✅ تم العثور على المستخدم:', user.name);
            
            // تحديث آخر تسجيل دخول
            user.lastLogin = new Date().toISOString();
            this.saveUsersToStorage(users);
            
            this.currentUser = user;
            
            // إظهار رسالة نجاح
            this.showAlert('نجاح', `مرحباً ${user.name}`, 'success');
            
            return true;
        } else {
            console.log('❌ فشل تسجيل الدخول:', username);
            return false;
        }
    } catch (error) {
        console.error('❌ خطأ في تسجيل الدخول:', error);
        return false;
    }
}

// دالة تسجيل الخروج
logout() {
    this.currentUser = null;
    this.showLoginModal();
    this.showAlert('معلومة', 'تم تسجيل الخروج بنجاح', 'info');
}

// عرض واجهة التطبيق الرئيسية
showMainApp() {
    document.getElementById('loginModal').style.display = 'none';
    document.querySelector('.navbar').style.display = 'flex';
    document.querySelector('.sidebar').style.display = 'block';
    document.querySelector('.main-content').style.display = 'block';
    this.updateUIForUserRole();
}

// عرض نافذة تسجيل الدخول
showLoginModal() {
    document.getElementById('loginModal').style.display = 'block';
    document.querySelector('.navbar').style.display = 'none';
    document.querySelector('.sidebar').style.display = 'none';
    document.querySelector('.main-content').style.display = 'none';
}

// تحديث الواجهة حسب صلاحية المستخدم
updateUIForUserRole() {
    if (!this.currentUser) return;
    
    const userRole = this.currentUser.role;
    const allowedPages = this.userRoles[userRole] || [];
    
    // إخفاء العناصر غير المسموح بها
    document.querySelectorAll('.nav-link, .list-group-item').forEach(element => {
        const href = element.getAttribute('href');
        if (href) {
            const page = href.substring(1);
            if (!allowedPages.includes(page) && page !== 'dashboard') {
                element.style.display = 'none';
            } else {
                element.style.display = 'block';
            }
        }
    });
    
    // تحديث واجهة المستخدم في الشريط
    this.updateUserInterface();
}

// إخفاء التطبيق الرئيسي
// إخفاء التطبيق الرئيسي
hideMainApp() {
    const elementsToHide = ['.navbar', '.sidebar', '.main-content'];
    elementsToHide.forEach(selector => {
        const element = document.querySelector(selector);
        if (element) {
            element.style.display = 'none';
            element.classList.add('d-none');
        }
    });
    console.log('✅ تم إخفاء التطبيق الرئيسي');
}

// إظهار نافذة التسجيل
showLoginModal() {
    const loginModal = document.getElementById('loginModal');
    if (loginModal) {
        loginModal.style.display = 'block';
        loginModal.classList.add('show');
        loginModal.style.background = 'rgba(0,0,0,0.5)';
    }
}

// إخفاء نافذة التسجيل
// إخفاء نافذة التسجيل - محدثة
hideLoginModal() {
    const loginModal = document.getElementById('loginModal');
    if (loginModal) {
        // إخفاء كامل مع إزالة classes
        loginModal.style.display = 'none';
        loginModal.classList.remove('show');
        loginModal.classList.remove('d-block');
        loginModal.style.background = 'none';
        console.log('✅ تم إخفاء نافذة التسجيل بالكامل');
    }
}

// إظهار التطبيق الرئيسي
// إظهار التطبيق الرئيسي - محدثة
showMainApp() {
    console.log('🔄 جاري عرض التطبيق الرئيسي...');
    
    // 1. إخفاء نافذة التسجيل
    const loginModal = document.getElementById('loginModal');
    if (loginModal) {
        loginModal.style.display = 'none';
        console.log('✅ تم إخفاء نافذة التسجيل');
    }
    
    // 2. إظهار العناصر الرئيسية
    const navbar = document.querySelector('.navbar');
    const sidebar = document.querySelector('.sidebar');
    const mainContent = document.querySelector('.main-content');
    
    if (navbar) {
        navbar.style.display = 'flex';
        navbar.classList.remove('d-none');
        console.log('✅ تم إظهار الشريط العلوي');
    }
    
    if (sidebar) {
        sidebar.style.display = 'block';
        sidebar.classList.remove('d-none');
        console.log('✅ تم إظهار الشريط الجانبي');
    }
    
    if (mainContent) {
        mainContent.style.display = 'block';
        mainContent.classList.remove('d-none');
        console.log('✅ تم إظهار منطقة المحتوى');
    }
    
    // 3. تحميل لوحة التحكم
    setTimeout(() => {
        this.loadDashboard();
        console.log('✅ تم تحميل لوحة التحكم');
    }, 100);
    
    // 4. تحديث الواجهة حسب صلاحية المستخدم
    this.updateUserInterface();
    
    console.log('🎉 التطبيق الرئيسي معروض بالكامل');
}

// هز نموذج التسجيل عند الخطأ
shakeLoginForm() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.classList.add('shake-animation');
        setTimeout(() => {
            loginForm.classList.remove('shake-animation');
        }, 500);
    }
}

 init() {
    console.log('🚀 تهيئة التطبيق...');
    
    // إخفاء التطبيق الرئيسي أولاً
    this.hideMainApp();
    
    // إظهار نافذة التسجيل
    this.showLoginModal();
    
    // إعداد مستمعي الأحداث
    this.setupEventListeners();
    
    // التحقق إذا كان هناك مستخدم مسجل مسبقاً
    const savedUser = localStorage.getItem('current_user');
    if (savedUser) {
        try {
            this.currentUser = JSON.parse(savedUser);
            console.log('👤 تم تحميل المستخدم المسجل:', this.currentUser.name);
            this.showMainApp();
        } catch (error) {
            console.error('❌ خطأ في تحميل بيانات المستخدم:', error);
            localStorage.removeItem('current_user');
        }
    } else {
        console.log('🔐 لا يوجد مستخدم مسجل - عرض نافذة التسجيل');
    }
}

  setupEventListeners() {
   // مستمع لنموذج تسجيل الدخول - محدث
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        console.log('🔄 محاولة تسجيل الدخول...');
        
        const formData = new FormData(e.target);
        const username = formData.get('username').trim();
        const password = formData.get('password').trim();
        
        console.log('📧 بيانات الدخول:', { username, password });
        
        if (this.login(username, password)) {
            console.log('✅ تسجيل الدخول ناجح - جاري التوجيه...');
            localStorage.setItem('current_user', JSON.stringify(this.currentUser));
            
            // إخفاء نافذة التسجيل وإظهار التطبيق
            this.hideLoginModal();
            this.showMainApp();
            
        } else {
            console.log('❌ فشل تسجيل الدخول');
            this.showAlert('خطأ', 'اسم المستخدم أو كلمة المرور غير صحيحة', 'error');
            
            // هز الحقول للإشارة إلى الخطأ
            this.shakeLoginForm();
        }
    });
}

    // 2. التنقل بين الصفحات - محدث بفحص الصلاحيات
    document.querySelectorAll('.sidebar a, .navbar-nav a').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            if (!this.currentUser) {
                this.showAlert('خطأ', 'يجب تسجيل الدخول أولاً', 'error');
                this.showLoginModal();
                return;
            }
            
            const page = e.target.getAttribute('href').substring(1);
            const allowedPages = this.userRoles[this.currentUser.role] || [];
            
            if (!allowedPages.includes(page) && page !== 'dashboard') {
                this.showAlert('خطأ', 'غير مصرح لك بالوصول إلى هذه الصفحة', 'error');
                return;
            }
            
            this.navigateTo(page);
        });
    });

    // 3. إضافة زر تسجيل الخروج
    this.addLogoutButton();

    // 4. البحث في المنتجات
    const searchProducts = document.getElementById('search-products');
    if (searchProducts) {
        searchProducts.addEventListener('input', (e) => {
            clearTimeout(this.searchTimeout);
            this.searchTimeout = setTimeout(() => {
                this.searchProducts();
            }, 500);
        });
    }

    // 5. البحث في العملاء
    const searchCustomers = document.getElementById('search-customers');
    if (searchCustomers) {
        searchCustomers.addEventListener('input', (e) => {
            clearTimeout(this.customersSearchTimeout);
            this.customersSearchTimeout = setTimeout(() => {
                this.searchCustomers();
            }, 500);
        });
    }

    // 6. البحث في الموردين
    const searchSuppliers = document.getElementById('search-suppliers');
    if (searchSuppliers) {
        searchSuppliers.addEventListener('input', (e) => {
            clearTimeout(this.suppliersSearchTimeout);
            this.suppliersSearchTimeout = setTimeout(() => {
                this.searchSuppliers();
            }, 500);
        });
    }

    // 7. البحث في الفئات
    const searchCategories = document.getElementById('search-categories');
    if (searchCategories) {
        searchCategories.addEventListener('input', (e) => {
            clearTimeout(this.categoriesSearchTimeout);
            this.categoriesSearchTimeout = setTimeout(() => {
                this.searchCategories();
            }, 500);
        });
    }

    // 8. البحث في العمليات
    const searchTransactions = document.getElementById('search-transactions');
    if (searchTransactions) {
        searchTransactions.addEventListener('input', (e) => {
            clearTimeout(this.transactionsSearchTimeout);
            this.transactionsSearchTimeout = setTimeout(() => {
                this.searchTransactions();
            }, 500);
        });
    }

    // 9. البحث في المخزون
    const searchInventory = document.getElementById('search-inventory');
    if (searchInventory) {
        searchInventory.addEventListener('input', (e) => {
            clearTimeout(this.inventorySearchTimeout);
            this.inventorySearchTimeout = setTimeout(() => {
                this.searchInventory();
            }, 500);
        });
    }

    // 10. البحث في نقطة البيع
    const posSearch = document.getElementById('pos-search');
    if (posSearch) {
        posSearch.addEventListener('input', (e) => {
            clearTimeout(this.posSearchTimeout);
            this.posSearchTimeout = setTimeout(() => {
                this.searchProductsForSale();
            }, 300);
        });
    }

    // 11. مسح الباركود بالإنتر
    const barcodeInput = document.getElementById('barcode-scanner');
    if (barcodeInput) {
        barcodeInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.scanBarcode();
            }
        });
    }

    // 12. تحديث الخصم في نقطة البيع
    const discountInput = document.getElementById('discount-input');
    if (discountInput) {
        discountInput.addEventListener('input', (e) => {
            this.updateDiscount();
        });
    }

    // 13. إغلاق التنبيهات تلقائياً
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('btn-close')) {
            const alert = e.target.closest('.alert');
            if (alert) {
                alert.remove();
            }
        }
    });

    // 14. منع إرسال النماذج بالخطأ
    document.querySelectorAll('form').forEach(form => {
        form.addEventListener('submit', (e) => {
            // السماح فقط لنموذج تسجيل الدخول
            if (e.target.id !== 'loginForm') {
                e.preventDefault();
            }
        });
    });

    // 15. التحكم في إدخال الأرقام فقط
    document.querySelectorAll('input[type="number"]').forEach(input => {
        input.addEventListener('keypress', (e) => {
            const charCode = e.which ? e.which : e.keyCode;
            if (charCode > 31 && (charCode < 48 || charCode > 57) && charCode !== 46) {
                e.preventDefault();
            }
        });
    });

    // 16. تحديث الواجهة عند تغيير حجم النافذة
    window.addEventListener('resize', () => {
        this.handleResize();
    });

    // 17. منع الخروج بدون حفظ (تحذير) - محدث
    window.addEventListener('beforeunload', (e) => {
        if (this.cart.length > 0 && this.currentUser) {
            e.preventDefault();
            e.returnValue = 'لديك عناصر في سلة المشتريات. هل تريد المغادرة دون حفظ؟';
        }
    });

    // 18. التعامل مع أخطاء التحميل
    window.addEventListener('error', (e) => {
        console.error('خطأ في تحميل المورد:', e);
    });

    console.log('✅ تم تحميل جميع مستمعي الأحداث');
}

// دالة إضافة زر تسجيل الخروج - محدثة
addLogoutButton() {
    // التحقق إذا كان الزر موجوداً بالفعل
    if (document.getElementById('logout-btn')) return;

    const navbarNav = document.querySelector('.navbar-nav');
    if (navbarNav) {
        const logoutItem = document.createElement('li');
        logoutItem.className = 'nav-item';
        logoutItem.innerHTML = `
            <a class="nav-link text-danger" href="#" id="logout-btn">
                <i class="fas fa-sign-out-alt me-1"></i>تسجيل الخروج
            </a>
        `;
        navbarNav.appendChild(logoutItem);

        // إضافة مستمع الحدث
        document.getElementById('logout-btn').addEventListener('click', (e) => {
            e.preventDefault();
            this.logout();
        });
    }
}

// دالة التعامل مع تغيير حجم النافذة - محدثة
handleResize() {
    if (window.innerWidth < 768) {
        document.body.classList.add('mobile-view');
        // إخفاء الشريط الجانبي تلقائياً في الجوال
        const sidebar = document.querySelector('.sidebar');
        if (sidebar) {
            sidebar.classList.add('d-none');
        }
    } else {
        document.body.classList.remove('mobile-view');
        // إظهار الشريط الجانبي في الشاشات الكبيرة
        const sidebar = document.querySelector('.sidebar');
        if (sidebar) {
            sidebar.classList.remove('d-none');
        }
    }
}

// دالة تحديث واجهة المستخدم - محدثة
updateUserInterface() {
    if (!this.currentUser) {
        this.showLoginModal();
        return;
    }

    // تحديث معلومات المستخدم في الشريط
    const userInfoElement = document.getElementById('user-info');
    if (!userInfoElement) {
        this.addUserInfoToNavbar();
    } else {
        userInfoElement.innerHTML = this.getUserInfoHTML();
    }

    // تحديث زر تسجيل الخروج
    this.addLogoutButton();

    // تحديث الصلاحيات في القوائم
    this.updateMenuPermissions();
}

// دالة تحديث صلاحيات القوائم - جديدة
updateMenuPermissions() {
    if (!this.currentUser) return;

    const userRole = this.currentUser.role;
    const allowedPages = this.userRoles[userRole] || [];

    // تحديث القائمة الجانبية
    document.querySelectorAll('.sidebar .list-group-item').forEach(item => {
        const href = item.getAttribute('href');
        if (href) {
            const page = href.substring(1);
            if (!allowedPages.includes(page) && page !== 'dashboard') {
                item.style.display = 'none';
            } else {
                item.style.display = 'block';
            }
        }
    });

    // تحديث شريط التنقل العلوي
    document.querySelectorAll('.navbar-nav .nav-link').forEach(item => {
        const href = item.getAttribute('href');
        if (href) {
            const page = href.substring(1);
            if (!allowedPages.includes(page) && page !== 'dashboard') {
                item.style.display = 'none';
            } else {
                item.style.display = 'block';
            }
        }
    });
}

// دالة إضافة معلومات المستخدم للشريط - محدثة
addUserInfoToNavbar() {
    const navbarNav = document.querySelector('.navbar-nav');
    if (navbarNav) {
        const userInfoItem = document.createElement('li');
        userInfoItem.className = 'nav-item';
        userInfoItem.id = 'user-info';
        userInfoItem.innerHTML = this.getUserInfoHTML();
        
        // إضافة قبل زر تسجيل الخروج إذا موجود، وإلا في البداية
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            navbarNav.insertBefore(userInfoItem, logoutBtn.parentNode);
        } else {
            navbarNav.appendChild(userInfoItem);
        }
    }
}

// دالة إنشاء HTML لمعلومات المستخدم - محدثة
getUserInfoHTML() {
    if (!this.currentUser) return '';
    
    const roleNames = {
        'admin': 'مدير النظام',
        'manager': 'مدير',
        'cashier': 'كاشير',
        'employee': 'موظف'
    };

    return `
        <div class="nav-link">
            <div class="d-flex align-items-center">
                <div class="user-avatar bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-2" 
                     style="width: 32px; height: 32px; font-size: 0.8rem;">
                    ${this.currentUser.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div class="user-info">
                    <div class="fw-bold" style="font-size: 0.9rem;">${this.currentUser.name}</div>
                    <div class="text-muted" style="font-size: 0.7rem;">${roleNames[this.currentUser.role]}</div>
                </div>
            </div>
        </div>
    `;
}

// دالة إضافة زر تسجيل الخروج
addLogoutButton() {
    // التحقق إذا كان الزر موجوداً بالفعل
    if (document.getElementById('logout-btn')) return;

    const navbarNav = document.querySelector('.navbar-nav');
    if (navbarNav) {
        const logoutItem = document.createElement('li');
        logoutItem.className = 'nav-item';
        logoutItem.innerHTML = `
            <a class="nav-link text-danger" href="#" id="logout-btn">
                <i class="fas fa-sign-out-alt me-1"></i>تسجيل الخروج
            </a>
        `;
        navbarNav.appendChild(logoutItem);

        // إضافة مستحدث الحدث
        document.getElementById('logout-btn').addEventListener('click', (e) => {
            e.preventDefault();
            this.logout();
        });
    }
}

// دالة التعامل مع تغيير حجم النافذة
handleResize() {
    if (window.innerWidth < 768) {
        document.body.classList.add('mobile-view');
    } else {
        document.body.classList.remove('mobile-view');
    }
}

// دالة تحديث واجهة المستخدم
updateUserInterface() {
    if (!this.currentUser) return;

    // تحديث معلومات المستخدم في الشريط
    const userInfoElement = document.getElementById('user-info');
    if (!userInfoElement) {
        this.addUserInfoToNavbar();
    } else {
        userInfoElement.innerHTML = this.getUserInfoHTML();
    }

    // تحديث زر تسجيل الخروج
    this.addLogoutButton();
}

// دالة إضافة معلومات المستخدم للشريط
addUserInfoToNavbar() {
    const navbarNav = document.querySelector('.navbar-nav');
    if (navbarNav) {
        const userInfoItem = document.createElement('li');
        userInfoItem.className = 'nav-item';
        userInfoItem.id = 'user-info';
        userInfoItem.innerHTML = this.getUserInfoHTML();
        navbarNav.insertBefore(userInfoItem, navbarNav.firstChild);
    }
}

// دالة إنشاء HTML لمعلومات المستخدم
getUserInfoHTML() {
    if (!this.currentUser) return '';
    
    const roleNames = {
        'admin': 'مدير النظام',
        'manager': 'مدير',
        'cashier': 'كاشير',
        'employee': 'موظف'
    };

    return `
        <div class="nav-link">
            <div class="d-flex align-items-center">
                <div class="user-avatar bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-2" 
                     style="width: 32px; height: 32px; font-size: 0.8rem;">
                    ${this.currentUser.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div class="user-info">
                    <div class="fw-bold" style="font-size: 0.9rem;">${this.currentUser.name}</div>
                    <div class="text-muted" style="font-size: 0.7rem;">${roleNames[this.currentUser.role]}</div>
                </div>
            </div>
        </div>
    `;
}

    navigateTo(page) {
        this.currentPage = page;
        this.updateActiveLink();

        switch (page) {
            case 'dashboard':
                this.loadDashboard();
                break;
            case 'products':
                this.loadProducts();
                break;
            case 'categories':
                this.loadCategories();
                break;
            case 'sales':
                this.loadSales();
                break;
            case 'customers':
                this.loadCustomers();
                break;
            case 'suppliers':
                this.loadSuppliers();
                break;
            case 'transactions':
                this.loadTransactions();
                break;
            case 'reports':
                this.loadReports();
                break;
            case 'inventory':
                this.loadInventory();
                break;
            case 'backup':
                this.loadBackup();
                break;
            default:
                this.loadDashboard();
        }
    }

    updateActiveLink() {
        // تحديث الروابط النشطة
        document.querySelectorAll('.sidebar a, .navbar-nav a').forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${this.currentPage}`) {
                link.classList.add('active');
            }
        });
    }

    loadDashboard() {
        const content = `
            <div class="fade-in">
                <div class="row mb-4">
                    <div class="col-12">
                        <h2 class="mb-4">لوحة التحكم الرئيسية</h2>
                    </div>
                </div>

                <div class="row">
                    <!-- بطاقات الإحصائيات -->
                    <div class="col-xl-3 col-md-6 mb-4">
                        <div class="stat-card">
                            <i class="fas fa-boxes fa-3x text-primary mb-3"></i>
                            <span class="stat-number" id="products-count">0</span>
                            <div class="stat-label">المنتجات</div>
                        </div>
                    </div>

                    <div class="col-xl-3 col-md-6 mb-4">
                        <div class="stat-card">
                            <i class="fas fa-shopping-cart fa-3x text-success mb-3"></i>
                            <span class="stat-number" id="sales-count">0</span>
                            <div class="stat-label">المبيعات اليوم</div>
                        </div>
                    </div>

                    <div class="col-xl-3 col-md-6 mb-4">
                        <div class="stat-card">
                            <i class="fas fa-users fa-3x text-warning mb-3"></i>
                            <span class="stat-number" id="customers-count">0</span>
                            <div class="stat-label">العملاء</div>
                        </div>
                    </div>

                    <div class="col-xl-3 col-md-6 mb-4">
                        <div class="stat-card">
                            <i class="fas fa-exclamation-triangle fa-3x text-danger mb-3"></i>
                            <span class="stat-number" id="low-stock-count">0</span>
                            <div class="stat-label">منتجات ناقصة</div>
                        </div>
                    </div>
                </div>

                <div class="row mt-4">
                    <div class="col-md-8">
                        <div class="card">
                            <div class="card-header">
                                <h5 class="card-title mb-0">أحدث المنتجات</h5>
                            </div>
                            <div class="card-body">
                                <div class="table-responsive">
                                    <table class="table table-hover">
                                        <thead>
                                            <tr>
                                                <th>الباركود</th>
                                                <th>اسم المنتج</th>
                                                <th>الكمية</th>
                                                <th>السعر</th>
                                            </tr>
                                        </thead>
                                        <tbody id="recent-products">
                                            <tr>
                                                <td colspan="4" class="text-center">جاري التحميل...</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="col-md-4">
                        <div class="card">
                            <div class="card-header">
                                <h5 class="card-title mb-0">تنبيهات سريعة</h5>
                            </div>
                            <div class="card-body">
                                <div id="quick-alerts">
                                    <div class="alert alert-warning">
                                        <i class="fas fa-exclamation-circle me-2"></i>
                                        لا توجد تنبيهات حالياً
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('app-content').innerHTML = content;
        this.loadDashboardData();
    }

   loadDashboardData() {
    // استخدام البيانات الحقيقية من جميع الأنظمة
    const products = this.initializeProducts();
    const customers = this.initializeCustomers();
    const transactions = this.initializeTransactions();
    const suppliers = this.initializeSuppliers();
    
    // تحديث الإحصائيات بالبيانات الحقيقية
    document.getElementById('products-count').textContent = products.length;
    
    const todaySales = transactions
        .filter(t => t.type === 'sale' && t.status === 'completed' && 
                t.date.includes(new Date().toISOString().split('T')[0]))
        .reduce((sum, t) => sum + t.amount, 0);
    document.getElementById('sales-count').textContent = todaySales.toLocaleString() + ' ر.س';
    
    document.getElementById('customers-count').textContent = customers.length;
    
    const lowStockCount = products.filter(p => p.quantity < p.minQuantity).length;
    document.getElementById('low-stock-count').textContent = lowStockCount;
    
    // تحديث أحدث المنتجات
    this.updateRecentProducts(products);
    
    // تحديث التنبيهات السريعة
    this.updateQuickAlerts(products, transactions);
}
    // js/app.js - تحديث الدوال المتعلقة بالمنتجات

    loadProducts() {
        document.getElementById('app-content').innerHTML = `
            <div class="fade-in">
                <div class="d-flex justify-content-between align-items-center mb-4">
                    <h2>📦 إدارة المنتجات</h2>
                    <div>
                        <button class="btn btn-success me-2" onclick="app.exportProducts()">
                            <i class="fas fa-file-export me-2"></i>تصدير
                        </button>
                        <button class="btn btn-primary" onclick="app.showAddProductForm()">
                            <i class="fas fa-plus me-2"></i>إضافة منتج جديد
                        </button>
                    </div>
                </div>

                <!-- شريط البحث والتصفية -->
                <div class="card mb-4">
                    <div class="card-body">
                        <div class="row">
                            <div class="col-md-4">
                                <div class="input-group">
                                    <input type="text" class="form-control" id="search-products" 
                                           placeholder="ابحث بالاسم أو الباركود...">
                                    <button class="btn btn-outline-primary" onclick="app.searchProducts()">
                                        <i class="fas fa-search"></i>
                                    </button>
                                </div>
                            </div>
                            <div class="col-md-3">
                                <select class="form-select" id="stock-filter" onchange="app.filterProducts()">
                                    <option value="all">جميع المنتجات</option>
                                    <option value="in-stock">متوفر في المخزون</option>
                                    <option value="out-of-stock">نفذ من المخزون</option>
                                    <option value="low-stock">مخزون منخفض</option>
                                </select>
                            </div>
                            <div class="col-md-3">
                                <select class="form-select" id="category-filter" onchange="app.filterProducts()">
                                    <option value="all">جميع الفئات</option>
                                    <option value="electronics">إلكترونيات</option>
                                    <option value="office">أدوات مكتبية</option>
                                    <option value="furniture">أثاث</option>
                                </select>
                            </div>
                            <div class="col-md-2">
                                <button class="btn btn-outline-secondary w-100" onclick="app.resetFilters()">
                                    <i class="fas fa-redo"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- جدول المنتجات -->
                <div class="card">
                    <div class="card-header d-flex justify-content-between align-items-center">
                        <h5 class="card-title mb-0">قائمة المنتجات</h5>
                        <span class="badge bg-primary" id="products-count-badge">0 منتج</span>
                    </div>
                    <div class="card-body">
                        <div class="table-responsive">
                            <table class="table table-hover">
                                <thead>
                                    <tr>
                                        <th width="120">الباركود</th>
                                        <th>اسم المنتج</th>
                                        <th width="100">الكمية</th>
                                        <th width="120">سعر البيع</th>
                                        <th width="120">سعر الشراء</th>
                                        <th width="120">الربح</th>
                                        <th width="100">الحالة</th>
                                        <th width="150">الإجراءات</th>
                                    </tr>
                                </thead>
                                <tbody id="products-table">
                                    <tr>
                                        <td colspan="8" class="text-center py-4">
                                            <div class="loading mx-auto mb-2"></div>
                                            جاري تحميل البيانات...
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <!-- التصفح بين الصفحات -->
                        <nav aria-label="Page navigation" class="mt-4">
                            <ul class="pagination justify-content-center" id="products-pagination">
                                <!-- سيتم إضافة أزرار التصفح هنا -->
                            </ul>
                        </nav>
                    </div>
                </div>
            </div>
        `;

        this.loadProductsData();
        this.setupProductsSearch();
    }

    loadSales() {
        document.getElementById('app-content').innerHTML = `
        <div class="fade-in">
            <div class="row">
                <!-- قسم المنتجات -->
                <div class="col-lg-8">
                    <div class="card mb-4">
                        <div class="card-header">
                            <h5 class="card-title mb-0">🛒 نقطة البيع - إدارة المبيعات</h5>
                        </div>
                        <div class="card-body">
                            <!-- شريط البحث السريع -->
                            <div class="row mb-4">
                                <div class="col-md-6">
                                    <div class="input-group">
                                        <input type="text" class="form-control" id="pos-search" 
                                               placeholder="ابحث بالاسم أو الباركود...">
                                        <button class="btn btn-primary" onclick="app.searchProductsForSale()">
                                            <i class="fas fa-search"></i>
                                        </button>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="input-group">
                                        <input type="text" class="form-control" id="barcode-scanner" 
                                               placeholder="امسح الباركود أو أدخله يدوياً">
                                        <button class="btn btn-success" onclick="app.scanBarcode()">
                                            <i class="fas fa-barcode"></i>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <!-- قائمة المنتجات للبيع -->
                            <div class="row" id="products-for-sale">
                                <div class="col-12 text-center py-4">
                                    <div class="loading mx-auto mb-2"></div>
                                    <p>جاري تحميل المنتجات...</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- سلة المشتريات -->
                <div class="col-lg-4">
                    <div class="card sticky-top" style="top: 20px;">
                        <div class="card-header bg-success text-white">
                            <h5 class="card-title mb-0">
                                <i class="fas fa-shopping-cart me-2"></i>
                                سلة المشتريات
                                <span class="badge bg-light text-dark ms-2" id="cart-count">0</span>
                            </h5>
                        </div>
                        <div class="card-body">
                            <!-- تفاصيل السلة -->
                            <div class="table-responsive mb-3" style="max-height: 300px;">
                                <table class="table table-sm">
                                    <thead>
                                        <tr>
                                            <th>المنتج</th>
                                            <th width="60">الكمية</th>
                                            <th width="80">السعر</th>
                                            <th width="60"></th>
                                        </tr>
                                    </thead>
                                    <tbody id="cart-items">
                                        <tr>
                                            <td colspan="4" class="text-center text-muted py-3">
                                                السلة فارغة
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>

                            <!-- المجموع والخصم -->
                            <div class="border-top pt-3">
                                <div class="row mb-2">
                                    <div class="col-6">المجموع الفرعي:</div>
                                    <div class="col-6 text-end" id="subtotal">0.00 ر.س</div>
                                </div>
                                <div class="row mb-2">
                                    <div class="col-6">
                                        <input type="number" class="form-control form-control-sm" 
                                               id="discount-input" placeholder="الخصم" min="0" 
                                               onchange="app.updateDiscount()">
                                    </div>
                                    <div class="col-6 text-end" id="discount-amount">0.00 ر.س</div>
                                </div>
                                <div class="row mb-3 fw-bold fs-5">
                                    <div class="col-6">المجموع الكلي:</div>
                                    <div class="col-6 text-end text-success" id="total-amount">0.00 ر.س</div>
                                </div>

                                <!-- أزرار التحكم -->
                                <div class="d-grid gap-2">
                                    <button class="btn btn-success btn-lg" onclick="app.completeSale()" 
                                            id="complete-sale-btn" disabled>
                                        <i class="fas fa-check me-2"></i>
                                        إتمام البيع
                                    </button>
                                    <button class="btn btn-outline-danger" onclick="app.clearCart()">
                                        <i class="fas fa-trash me-2"></i>
                                        تفريغ السلة
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- المنتجات الأكثر مبيعاً -->
            <div class="card mt-4">
                <div class="card-header">
                    <h6 class="card-title mb-0">
                        <i class="fas fa-fire text-danger me-2"></i>
                        المنتجات الأكثر مبيعاً
                    </h6>
                </div>
                <div class="card-body">
                    <div class="row" id="best-sellers">
                        <!-- سيتم تحميلها تلقائياً -->
                    </div>
                </div>
            </div>
        </div>
    `;

        this.loadProductsForSale();
        this.loadBestSellers();
        this.setupPOSListeners();
    }

    loadCustomers() {
        document.getElementById('app-content').innerHTML = `
        <div class="fade-in">
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2>👥 إدارة العملاء</h2>
                <div>
                    <button class="btn btn-success me-2" onclick="app.exportCustomers()">
                        <i class="fas fa-file-export me-2"></i>تصدير
                    </button>
                    <button class="btn btn-primary" onclick="app.showAddCustomerForm()">
                        <i class="fas fa-user-plus me-2"></i>إضافة عميل جديد
                    </button>
                </div>
            </div>

            <!-- شريط البحث والتصفية -->
            <div class="card mb-4">
                <div class="card-body">
                    <div class="row">
                        <div class="col-md-6">
                            <div class="input-group">
                                <input type="text" class="form-control" id="search-customers" 
                                       placeholder="ابحث بالاسم أو البريد أو الهاتف...">
                                <button class="btn btn-outline-primary" onclick="app.searchCustomers()">
                                    <i class="fas fa-search"></i>
                                </button>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <select class="form-select" id="customer-type-filter" onchange="app.filterCustomers()">
                                <option value="all">جميع العملاء</option>
                                <option value="regular">عملاء عاديون</option>
                                <option value="vip">عملاء متميزون</option>
                                <option value="corporate">عملاء شركات</option>
                            </select>
                        </div>
                        <div class="col-md-3">
                            <select class="form-select" id="customer-status-filter" onchange="app.filterCustomers()">
                                <option value="all">جميع الحالات</option>
                                <option value="active">نشط</option>
                                <option value="inactive">غير نشط</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- جدول العملاء -->
            <div class="card">
                <div class="card-header d-flex justify-content-between align-items-center">
                    <h5 class="card-title mb-0">قاعدة بيانات العملاء</h5>
                    <span class="badge bg-primary" id="customers-count-badge">0 عميل</span>
                </div>
                <div class="card-body">
                    <div class="table-responsive">
                        <table class="table table-hover">
                            <thead>
                                <tr>
                                    <th width="80">ID</th>
                                    <th>العميل</th>
                                    <th width="150">معلومات الاتصال</th>
                                    <th width="120">نوع العميل</th>
                                    <th width="100">إجمالي المشتريات</th>
                                    <th width="100">آخر شراء</th>
                                    <th width="100">الحالة</th>
                                    <th width="150">الإجراءات</th>
                                </tr>
                            </thead>
                            <tbody id="customers-table">
                                <tr>
                                    <td colspan="8" class="text-center py-4">
                                        <div class="loading mx-auto mb-2"></div>
                                        جاري تحميل بيانات العملاء...
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- إحصائيات سريعة -->
            <div class="row mt-4">
                <div class="col-xl-3 col-md-6 mb-4">
                    <div class="stat-card">
                        <i class="fas fa-users fa-3x text-primary mb-3"></i>
                        <span class="stat-number" id="total-customers">0</span>
                        <div class="stat-label">إجمالي العملاء</div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6 mb-4">
                    <div class="stat-card">
                        <i class="fas fa-crown fa-3x text-warning mb-3"></i>
                        <span class="stat-number" id="vip-customers">0</span>
                        <div class="stat-label">عملاء متميزون</div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6 mb-4">
                    <div class="stat-card">
                        <i class="fas fa-shopping-cart fa-3x text-success mb-3"></i>
                        <span class="stat-number" id="active-customers">0</span>
                        <div class="stat-label">عملاء نشطون</div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6 mb-4">
                    <div class="stat-card">
                        <i class="fas fa-chart-line fa-3x text-info mb-3"></i>
                        <span class="stat-number" id="total-purchases">0 ر.س</span>
                        <div class="stat-label">إجمالي المبيعات</div>
                    </div>
                </div>
            </div>
        </div>
    `;

        this.loadCustomersData();
        this.setupCustomersSearch();
    }

    loadCategories() {
        document.getElementById('app-content').innerHTML = `
        <div class="fade-in">
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2>🏷️ إدارة الفئات</h2>
                <button class="btn btn-primary" onclick="app.showAddCategoryForm()">
                    <i class="fas fa-plus me-2"></i>إضافة فئة جديدة
                </button>
            </div>

            <!-- إحصائيات سريعة -->
            <div class="row mb-4">
                <div class="col-xl-3 col-md-6 mb-4">
                    <div class="stat-card">
                        <i class="fas fa-tags fa-3x text-primary mb-3"></i>
                        <span class="stat-number" id="total-categories">0</span>
                        <div class="stat-label">إجمالي الفئات</div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6 mb-4">
                    <div class="stat-card">
                        <i class="fas fa-boxes fa-3x text-success mb-3"></i>
                        <span class="stat-number" id="total-products-in-categories">0</span>
                        <div class="stat-label">المنتجات في الفئات</div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6 mb-4">
                    <div class="stat-card">
                        <i class="fas fa-shopping-cart fa-3x text-warning mb-3"></i>
                        <span class="stat-number" id="active-categories">0</span>
                        <div class="stat-label">فئات نشطة</div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6 mb-4">
                    <div class="stat-card">
                        <i class="fas fa-chart-pie fa-3x text-info mb-3"></i>
                        <span class="stat-number" id="top-category">-</span>
                        <div class="stat-label">أكثر فئة مبيعاً</div>
                    </div>
                </div>
            </div>

            <!-- شريط البحث -->
            <div class="card mb-4">
                <div class="card-body">
                    <div class="row">
                        <div class="col-md-6">
                            <div class="input-group">
                                <input type="text" class="form-control" id="search-categories" 
                                       placeholder="ابحث باسم الفئة...">
                                <button class="btn btn-outline-primary" onclick="app.searchCategories()">
                                    <i class="fas fa-search"></i>
                                </button>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <select class="form-select" id="status-filter" onchange="app.filterCategories()">
                                <option value="all">جميع الحالات</option>
                                <option value="active">نشط</option>
                                <option value="inactive">غير نشط</option>
                            </select>
                        </div>
                        <div class="col-md-3">
                            <button class="btn btn-outline-secondary w-100" onclick="app.resetCategoryFilters()">
                                <i class="fas fa-redo"></i> إعادة التعيين
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- جدول الفئات -->
            <div class="card">
                <div class="card-header d-flex justify-content-between align-items-center">
                    <h5 class="card-title mb-0">قائمة الفئات</h5>
                    <span class="badge bg-primary" id="categories-count-badge">0 فئة</span>
                </div>
                <div class="card-body">
                    <div class="table-responsive">
                        <table class="table table-hover">
                            <thead>
                                <tr>
                                    <th width="80">#</th>
                                    <th>اسم الفئة</th>
                                    <th width="120">المنتجات</th>
                                    <th width="150">المبيعات</th>
                                    <th width="120">الحالة</th>
                                    <th width="100">لون الفئة</th>
                                    <th width="200">الإجراءات</th>
                                </tr>
                            </thead>
                            <tbody id="categories-table">
                                <tr>
                                    <td colspan="7" class="text-center py-4">
                                        <div class="loading mx-auto mb-2"></div>
                                        جاري تحميل الفئات...
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    `;

        this.loadCategoriesData();
        this.setupCategoriesSearch();
    }

    loadSuppliers() {
        document.getElementById('app-content').innerHTML = `
        <div class="fade-in">
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2>🚚 إدارة الموردين</h2>
                <div>
                    <button class="btn btn-success me-2" onclick="app.exportSuppliers()">
                        <i class="fas fa-file-export me-2"></i>تصدير
                    </button>
                    <button class="btn btn-primary" onclick="app.showAddSupplierForm()">
                        <i class="fas fa-truck-loading me-2"></i>إضافة مورد جديد
                    </button>
                </div>
            </div>

            <!-- إحصائيات سريعة -->
            <div class="row mb-4">
                <div class="col-xl-3 col-md-6 mb-4">
                    <div class="stat-card">
                        <i class="fas fa-truck fa-3x text-primary mb-3"></i>
                        <span class="stat-number" id="total-suppliers">0</span>
                        <div class="stat-label">إجمالي الموردين</div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6 mb-4">
                    <div class="stat-card">
                        <i class="fas fa-boxes fa-3x text-success mb-3"></i>
                        <span class="stat-number" id="active-suppliers">0</span>
                        <div class="stat-label">موردين نشطين</div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6 mb-4">
                    <div class="stat-card">
                        <i class="fas fa-handshake fa-3x text-warning mb-3"></i>
                        <span class="stat-number" id="total-orders">0</span>
                        <div class="stat-label">إجمالي الطلبات</div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6 mb-4">
                    <div class="stat-card">
                        <i class="fas fa-money-bill-wave fa-3x text-info mb-3"></i>
                        <span class="stat-number" id="total-purchases">0 ر.س</span>
                        <div class="stat-label">إجمالي المشتريات</div>
                    </div>
                </div>
            </div>

            <!-- شريط البحث والتصفية -->
            <div class="card mb-4">
                <div class="card-body">
                    <div class="row">
                        <div class="col-md-4">
                            <div class="input-group">
                                <input type="text" class="form-control" id="search-suppliers" 
                                       placeholder="ابحث باسم المورد أو البريد...">
                                <button class="btn btn-outline-primary" onclick="app.searchSuppliers()">
                                    <i class="fas fa-search"></i>
                                </button>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <select class="form-select" id="supplier-type-filter" onchange="app.filterSuppliers()">
                                <option value="all">جميع الأنواع</option>
                                <option value="local">محلي</option>
                                <option value="international">دولي</option>
                                <option value="wholesale">جملة</option>
                            </select>
                        </div>
                        <div class="col-md-3">
                            <select class="form-select" id="supplier-status-filter" onchange="app.filterSuppliers()">
                                <option value="all">جميع الحالات</option>
                                <option value="active">نشط</option>
                                <option value="inactive">غير نشط</option>
                                <option value="suspended">موقوف</option>
                            </select>
                        </div>
                        <div class="col-md-2">
                            <button class="btn btn-outline-secondary w-100" onclick="app.resetSupplierFilters()">
                                <i class="fas fa-redo"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- جدول الموردين -->
            <div class="card">
                <div class="card-header d-flex justify-content-between align-items-center">
                    <h5 class="card-title mb-0">قاعدة بيانات الموردين</h5>
                    <span class="badge bg-primary" id="suppliers-count-badge">0 مورد</span>
                </div>
                <div class="card-body">
                    <div class="table-responsive">
                        <table class="table table-hover">
                            <thead>
                                <tr>
                                    <th width="80">#</th>
                                    <th>المورد</th>
                                    <th width="150">معلومات الاتصال</th>
                                    <th width="120">نوع المورد</th>
                                    <th width="100">المنتجات</th>
                                    <th width="120">إجمالي الطلبات</th>
                                    <th width="120">آخر طلب</th>
                                    <th width="100">التقييم</th>
                                    <th width="100">الحالة</th>
                                    <th width="180">الإجراءات</th>
                                </tr>
                            </thead>
                            <tbody id="suppliers-table">
                                <tr>
                                    <td colspan="10" class="text-center py-4">
                                        <div class="loading mx-auto mb-2"></div>
                                        جاري تحميل بيانات الموردين...
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <!-- التصفح بين الصفحات -->
                    <nav aria-label="Page navigation" class="mt-4">
                        <ul class="pagination justify-content-center" id="suppliers-pagination">
                            <!-- سيتم إضافة أزرار التصفح هنا -->
                        </ul>
                    </nav>
                </div>
            </div>

            <!-- الموردين المميزين -->
            <div class="row mt-4">
                <div class="col-12">
                    <div class="card">
                        <div class="card-header">
                            <h6 class="card-title mb-0">
                                <i class="fas fa-crown text-warning me-2"></i>
                                الموردين المميزين
                            </h6>
                        </div>
                        <div class="card-body">
                            <div class="row" id="featured-suppliers">
                                <!-- سيتم تحميلها تلقائياً -->
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

        this.loadSuppliersData();
        this.setupSuppliersSearch();
    }

    loadTransactions() {
        document.getElementById('app-content').innerHTML = `
        <div class="fade-in">
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2>📋 سجل العمليات</h2>
                <div>
                    <button class="btn btn-success me-2" onclick="app.exportTransactions()">
                        <i class="fas fa-file-export me-2"></i>تصدير
                    </button>
                    <button class="btn btn-primary" onclick="app.showTransactionFilters()">
                        <i class="fas fa-filter me-2"></i>تصفية متقدمة
                    </button>
                </div>
            </div>

            <!-- إحصائيات سريعة -->
            <div class="row mb-4">
                <div class="col-xl-2 col-md-4 mb-3">
                    <div class="stat-card">
                        <i class="fas fa-shopping-cart fa-2x text-primary mb-2"></i>
                        <span class="stat-number" id="total-transactions">0</span>
                        <div class="stat-label">إجمالي العمليات</div>
                    </div>
                </div>
                <div class="col-xl-2 col-md-4 mb-3">
                    <div class="stat-card">
                        <i class="fas fa-money-bill-wave fa-2x text-success mb-2"></i>
                        <span class="stat-number" id="total-sales">0 ر.س</span>
                        <div class="stat-label">إجمالي المبيعات</div>
                    </div>
                </div>
                <div class="col-xl-2 col-md-4 mb-3">
                    <div class="stat-card">
                        <i class="fas fa-truck-loading fa-2x text-info mb-2"></i>
                        <span class="stat-number" id="total-purchases">0 ر.س</span>
                        <div class="stat-label">إجمالي المشتريات</div>
                    </div>
                </div>
                <div class="col-xl-2 col-md-4 mb-3">
                    <div class="stat-card">
                        <i class="fas fa-exchange-alt fa-2x text-warning mb-2"></i>
                        <span class="stat-number" id="total-returns">0 ر.س</span>
                        <div class="stat-label">إجمالي المرتجعات</div>
                    </div>
                </div>
                <div class="col-xl-2 col-md-4 mb-3">
                    <div class="stat-card">
                        <i class="fas fa-chart-line fa-2x text-danger mb-2"></i>
                        <span class="stat-number" id="net-income">0 ر.س</span>
                        <div class="stat-label">صافي الدخل</div>
                    </div>
                </div>
                <div class="col-xl-2 col-md-4 mb-3">
                    <div class="stat-card">
                        <i class="fas fa-calendar-day fa-2x text-secondary mb-2"></i>
                        <span class="stat-number" id="today-transactions">0</span>
                        <div class="stat-label">عمليات اليوم</div>
                    </div>
                </div>
            </div>

            <!-- شريط البحث والتصفية السريعة -->
            <div class="card mb-4">
                <div class="card-body">
                    <div class="row g-3">
                        <div class="col-md-3">
                            <div class="input-group">
                                <input type="text" class="form-control" id="search-transactions" 
                                       placeholder="ابحث برقم العملية أو العميل...">
                                <button class="btn btn-outline-primary" onclick="app.searchTransactions()">
                                    <i class="fas fa-search"></i>
                                </button>
                            </div>
                        </div>
                        <div class="col-md-2">
                            <select class="form-select" id="type-filter" onchange="app.filterTransactions()">
                                <option value="all">جميع الأنواع</option>
                                <option value="sale">مبيعات</option>
                                <option value="purchase">مشتريات</option>
                                <option value="return">مرتجعات</option>
                                <option value="adjustment">تعديل مخزون</option>
                            </select>
                        </div>
                        <div class="col-md-2">
                            <select class="form-select" id="status-filter" onchange="app.filterTransactions()">
                                <option value="all">جميع الحالات</option>
                                <option value="completed">مكتمل</option>
                                <option value="pending">قيد الانتظار</option>
                                <option value="cancelled">ملغي</option>
                            </select>
                        </div>
                        <div class="col-md-2">
                            <input type="date" class="form-control" id="date-from" onchange="app.filterTransactions()" 
                                   placeholder="من تاريخ">
                        </div>
                        <div class="col-md-2">
                            <input type="date" class="form-control" id="date-to" onchange="app.filterTransactions()" 
                                   placeholder="إلى تاريخ">
                        </div>
                        <div class="col-md-1">
                            <button class="btn btn-outline-secondary w-100" onclick="app.resetTransactionFilters()">
                                <i class="fas fa-redo"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- جدول العمليات -->
            <div class="card">
                <div class="card-header d-flex justify-content-between align-items-center">
                    <h5 class="card-title mb-0">سجل جميع العمليات</h5>
                    <div>
                        <span class="badge bg-primary me-2" id="transactions-count-badge">0 عملية</span>
                        <span class="badge bg-success" id="transactions-total-badge">0 ر.س</span>
                    </div>
                </div>
                <div class="card-body">
                    <div class="table-responsive">
                        <table class="table table-hover">
                            <thead>
                                <tr>
                                    <th width="120">رقم العملية</th>
                                    <th width="120">التاريخ</th>
                                    <th width="150">نوع العملية</th>
                                    <th>الطرف</th>
                                    <th width="120">المبلغ</th>
                                    <th width="100">الكمية</th>
                                    <th width="120">طريقة الدفع</th>
                                    <th width="100">الحالة</th>
                                    <th width="120">المستخدم</th>
                                    <th width="150">الإجراءات</th>
                                </tr>
                            </thead>
                            <tbody id="transactions-table">
                                <tr>
                                    <td colspan="10" class="text-center py-4">
                                        <div class="loading mx-auto mb-2"></div>
                                        جاري تحميل سجل العمليات...
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <!-- التصفح بين الصفحات -->
                    <nav aria-label="Page navigation" class="mt-4">
                        <ul class="pagination justify-content-center" id="transactions-pagination">
                            <!-- سيتم إضافة أزرار التصفح هنا -->
                        </ul>
                    </nav>
                </div>
            </div>

            <!-- ملخص سريع -->
            <div class="row mt-4">
                <div class="col-md-6">
                    <div class="card">
                        <div class="card-header">
                            <h6 class="card-title mb-0">
                                <i class="fas fa-chart-pie me-2"></i>
                                توزيع العمليات حسب النوع
                            </h6>
                        </div>
                        <div class="card-body">
                            <div id="transactions-type-chart">
                                <!-- سيتم تحميل الرسم البياني هنا -->
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="card">
                        <div class="card-header">
                            <h6 class="card-title mb-0">
                                <i class="fas fa-clock me-2"></i>
                                آخر العمليات
                            </h6>
                        </div>
                        <div class="card-body">
                            <div id="recent-transactions-list">
                                <!-- سيتم تحميل آخر العمليات هنا -->
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

        this.loadTransactionsData();
        this.setupTransactionsSearch();
    }

    loadReports() {
        document.getElementById('app-content').innerHTML = `
        <div class="fade-in">
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2>📊 التقارير والتحليلات</h2>
                <div>
                    <button class="btn btn-success me-2" onclick="app.generateCustomReport()">
                        <i class="fas fa-plus me-2"></i>تقرير مخصص
                    </button>
                    <button class="btn btn-primary" onclick="app.exportAllReports()">
                        <i class="fas fa-file-export me-2"></i>تصدير جميع التقارير
                    </button>
                </div>
            </div>

            <!-- بطاقات التقارير السريعة -->
            <div class="row mb-4">
                <div class="col-xl-2 col-md-4 mb-3">
                    <div class="card report-quick-card" onclick="app.showSalesReport()">
                        <div class="card-body text-center">
                            <i class="fas fa-chart-line fa-2x text-primary mb-2"></i>
                            <h6>تقرير المبيعات</h6>
                            <small class="text-muted">تحليل أداء المبيعات</small>
                        </div>
                    </div>
                </div>
                <div class="col-xl-2 col-md-4 mb-3">
                    <div class="card report-quick-card" onclick="app.showInventoryReport()">
                        <div class="card-body text-center">
                            <i class="fas fa-boxes fa-2x text-success mb-2"></i>
                            <h6>تقرير المخزون</h6>
                            <small class="text-muted">حركة وتداول المخزون</small>
                        </div>
                    </div>
                </div>
                <div class="col-xl-2 col-md-4 mb-3">
                    <div class="card report-quick-card" onclick="app.showFinancialReport()">
                        <div class="card-body text-center">
                            <i class="fas fa-money-bill-wave fa-2x text-warning mb-2"></i>
                            <h6>تقرير مالي</h6>
                            <small class="text-muted">الأرباح والمصروفات</small>
                        </div>
                    </div>
                </div>
                <div class="col-xl-2 col-md-4 mb-3">
                    <div class="card report-quick-card" onclick="app.showCustomersReport()">
                        <div class="card-body text-center">
                            <i class="fas fa-users fa-2x text-info mb-2"></i>
                            <h6>تقرير العملاء</h6>
                            <small class="text-muted">تحليل سلوك العملاء</small>
                        </div>
                    </div>
                </div>
                <div class="col-xl-2 col-md-4 mb-3">
                    <div class="card report-quick-card" onclick="app.showProductsReport()">
                        <div class="card-body text-center">
                            <i class="fas fa-cube fa-2x text-danger mb-2"></i>
                            <h6>تقرير المنتجات</h6>
                            <small class="text-muted">أداء المنتجات</small>
                        </div>
                    </div>
                </div>
                <div class="col-xl-2 col-md-4 mb-3">
                    <div class="card report-quick-card" onclick="app.showSuppliersReport()">
                        <div class="card-body text-center">
                            <i class="fas fa-truck fa-2x text-secondary mb-2"></i>
                            <h6>تقرير الموردين</h6>
                            <small class="text-muted">أداء الموردين</small>
                        </div>
                    </div>
                </div>
            </div>

            <!-- الفلاتر والتحكم بالتاريخ -->
            <div class="card mb-4">
                <div class="card-body">
                    <div class="row g-3">
                        <div class="col-md-3">
                            <label class="form-label">نوع التقرير</label>
                            <select class="form-select" id="report-type" onchange="app.changeReportType()">
                                <option value="sales">تقرير المبيعات</option>
                                <option value="inventory">تقرير المخزون</option>
                                <option value="financial">تقرير مالي</option>
                                <option value="customers">تقرير العملاء</option>
                                <option value="products">تقرير المنتجات</option>
                            </select>
                        </div>
                        <div class="col-md-2">
                            <label class="form-label">الفترة</label>
                            <select class="form-select" id="report-period" onchange="app.changeReportPeriod()">
                                <option value="today">اليوم</option>
                                <option value="yesterday">أمس</option>
                                <option value="week">هذا الأسبوع</option>
                                <option value="month">هذا الشهر</option>
                                <option value="quarter">هذا الربع</option>
                                <option value="year">هذه السنة</option>
                                <option value="custom">مخصص</option>
                            </select>
                        </div>
                        <div class="col-md-2">
                            <label class="form-label">من تاريخ</label>
                            <input type="date" class="form-control" id="date-from" value="${this.getTodayDate()}">
                        </div>
                        <div class="col-md-2">
                            <label class="form-label">إلى تاريخ</label>
                            <input type="date" class="form-control" id="date-to" value="${this.getTodayDate()}">
                        </div>
                        <div class="col-md-3">
                            <label class="form-label">&nbsp;</label>
                            <div class="d-grid gap-2">
                                <button class="btn btn-primary" onclick="app.generateReport()">
                                    <i class="fas fa-play me-2"></i>تشغيل التقرير
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- الإحصائيات الرئيسية -->
            <div class="row mb-4" id="report-summary">
                <!-- سيتم تحميل الإحصائيات هنا -->
            </div>

            <!-- الرسوم البيانية -->
            <div class="row mb-4">
                <div class="col-md-8">
                    <div class="card">
                        <div class="card-header d-flex justify-content-between align-items-center">
                            <h5 class="card-title mb-0" id="chart-title">رسم بياني للمبيعات</h5>
                            <div class="btn-group btn-group-sm">
                                <button class="btn btn-outline-secondary active" data-chart-type="line">خطي</button>
                                <button class="btn btn-outline-secondary" data-chart-type="bar">أعمدة</button>
                                <button class="btn btn-outline-secondary" data-chart-type="pie">دائري</button>
                            </div>
                        </div>
                        <div class="card-body">
                            <div id="main-chart" style="height: 400px;">
                                <div class="text-center py-5">
                                    <div class="loading mx-auto mb-2"></div>
                                    <p>جاري تحميل الرسم البياني...</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="card">
                        <div class="card-header">
                            <h5 class="card-title mb-0">ملخص سريع</h5>
                        </div>
                        <div class="card-body">
                            <div id="quick-summary">
                                <!-- سيتم تحميل الملخص هنا -->
                            </div>
                        </div>
                    </div>

                    <div class="card mt-3">
                        <div class="card-header">
                            <h5 class="card-title mb-0">أفضل الأداء</h5>
                        </div>
                        <div class="card-body">
                            <div id="top-performers">
                                <!-- سيتم تحميل أفضل الأداء هنا -->
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- جدول البيانات التفصيلي -->
            <div class="card">
                <div class="card-header d-flex justify-content-between align-items-center">
                    <h5 class="card-title mb-0" id="table-title">البيانات التفصيلية</h5>
                    <button class="btn btn-sm btn-outline-success" onclick="app.exportReportData()">
                        <i class="fas fa-download me-1"></i>تصدير البيانات
                    </button>
                </div>
                <div class="card-body">
                    <div class="table-responsive">
                        <table class="table table-hover" id="report-data-table">
                            <thead>
                                <tr id="report-table-headers">
                                    <!-- سيتم تحميل العناوين ديناميكياً -->
                                </tr>
                            </thead>
                            <tbody id="report-table-body">
                                <tr>
                                    <td colspan="6" class="text-center py-4">
                                        <div class="loading mx-auto mb-2"></div>
                                        جاري تحميل البيانات...
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- التقارير المحفوظة -->
            <div class="card mt-4">
                <div class="card-header">
                    <h5 class="card-title mb-0">
                        <i class="fas fa-history me-2"></i>
                        التقارير المحفوظة
                    </h5>
                </div>
                <div class="card-body">
                    <div class="row" id="saved-reports">
                        <div class="col-md-4 mb-3">
                            <div class="card saved-report-card">
                                <div class="card-body">
                                    <h6>تقرير المبيعات الشهري</h6>
                                    <small class="text-muted">تم الإنشاء: 2024-01-15</small>
                                    <div class="mt-2">
                                        <button class="btn btn-sm btn-outline-primary me-1">فتح</button>
                                        <button class="btn btn-sm btn-outline-success me-1">تصدير</button>
                                        <button class="btn btn-sm btn-outline-danger">حذف</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-4 mb-3">
                            <div class="card saved-report-card">
                                <div class="card-body">
                                    <h6>تقرير المخزون الناقص</h6>
                                    <small class="text-muted">تم الإنشاء: 2024-01-14</small>
                                    <div class="mt-2">
                                        <button class="btn btn-sm btn-outline-primary me-1">فتح</button>
                                        <button class="btn btn-sm btn-outline-success me-1">تصدير</button>
                                        <button class="btn btn-sm btn-outline-danger">حذف</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

        this.loadDefaultReport();
        this.setupChartControls();
    }

    loadInventory() {
        document.getElementById('app-content').innerHTML = `
        <div class="fade-in">
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2>📦 إدارة المخزون الناقص</h2>
                <div>
                    <button class="btn btn-success me-2" onclick="app.exportLowStockReport()">
                        <i class="fas fa-file-export me-2"></i>تصدير التقرير
                    </button>
                    <button class="btn btn-warning me-2" onclick="app.generatePurchaseOrders()">
                        <i class="fas fa-clipboard-list me-2"></i>إنشاء أوامر شراء
                    </button>
                    <button class="btn btn-primary" onclick="app.showInventorySettings()">
                        <i class="fas fa-cog me-2"></i>إعدادات المخزون
                    </button>
                </div>
            </div>

            <!-- إحصائيات سريعة -->
            <div class="row mb-4">
                <div class="col-xl-2 col-md-4 mb-3">
                    <div class="stat-card alert-card">
                        <i class="fas fa-exclamation-triangle fa-2x text-danger mb-2"></i>
                        <span class="stat-number" id="critical-items">0</span>
                        <div class="stat-label">منتجات حرجة</div>
                    </div>
                </div>
                <div class="col-xl-2 col-md-4 mb-3">
                    <div class="stat-card warning-card">
                        <i class="fas fa-clock fa-2x text-warning mb-2"></i>
                        <span class="stat-number" id="low-stock-items">0</span>
                        <div class="stat-label">منتجات منخفضة</div>
                    </div>
                </div>
                <div class="col-xl-2 col-md-4 mb-3">
                    <div class="stat-card">
                        <i class="fas fa-box fa-2x text-info mb-2"></i>
                        <span class="stat-number" id="out-of-stock">0</span>
                        <div class="stat-label">منتجات نفذت</div>
                    </div>
                </div>
                <div class="col-xl-2 col-md-4 mb-3">
                    <div class="stat-card">
                        <i class="fas fa-money-bill-wave fa-2x text-success mb-2"></i>
                        <span class="stat-number" id="reorder-value">0 ر.س</span>
                        <div class="stat-label">قيمة إعادة الطلب</div>
                    </div>
                </div>
                <div class="col-xl-2 col-md-4 mb-3">
                    <div class="stat-card">
                        <i class="fas fa-truck fa-2x text-primary mb-2"></i>
                        <span class="stat-number" id="pending-orders">0</span>
                    <div class="stat-label">طلبات شراء معلقة</div>
                    </div>
                </div>
                <div class="col-xl-2 col-md-4 mb-3">
                    <div class="stat-card">
                        <i class="fas fa-chart-line fa-2x text-secondary mb-2"></i>
                        <span class="stat-number" id="avg-restock-time">0</span>
                        <div class="stat-label">متوسط إعادة التخزين (أيام)</div>
                    </div>
                </div>
            </div>

            <!-- تنبيهات عاجلة -->
            <div class="alert alert-danger d-flex align-items-center mb-4" id="urgent-alerts">
                <i class="fas fa-bell fa-2x me-3"></i>
                <div>
                    <h6 class="alert-heading mb-1">تنبيهات عاجلة</h6>
                    <span id="urgent-alerts-text">يوجد <strong>5 منتجات</strong> على وشك النفاد وتحتاج إلى إعادة طلب فورية</span>
                </div>
            </div>

            <!-- شريط البحث والتصفية -->
            <div class="card mb-4">
                <div class="card-body">
                    <div class="row g-3">
                        <div class="col-md-3">
                            <div class="input-group">
                                <input type="text" class="form-control" id="search-inventory" 
                                       placeholder="ابحث باسم المنتج أو الباركود...">
                                <button class="btn btn-outline-primary" onclick="app.searchInventory()">
                                    <i class="fas fa-search"></i>
                                </button>
                            </div>
                        </div>
                        <div class="col-md-2">
                            <select class="form-select" id="stock-level-filter" onchange="app.filterInventory()">
                                <option value="all">جميع المستويات</option>
                                <option value="critical">حرج</option>
                                <option value="low">منخفض</option>
                                <option value="out">نفذ</option>
                            </select>
                        </div>
                        <div class="col-md-2">
                            <select class="form-select" id="category-filter-inventory" onchange="app.filterInventory()">
                                <option value="all">جميع الفئات</option>
                                <option value="electronics">إلكترونيات</option>
                                <option value="office">أدوات مكتبية</option>
                                <option value="furniture">أثاث</option>
                            </select>
                        </div>
                        <div class="col-md-2">
                            <select class="form-select" id="supplier-filter" onchange="app.filterInventory()">
                                <option value="all">جميع الموردين</option>
                                <option value="tech">شركة التقنية</option>
                                <option value="stationery">شركة القرطاسية</option>
                                <option value="furniture">شركة الأثاث</option>
                            </select>
                        </div>
                        <div class="col-md-3">
                            <div class="d-grid gap-2 d-md-flex">
                                <button class="btn btn-outline-success me-2" onclick="app.quickReorder()">
                                    <i class="fas fa-bolt me-1"></i>إعادة طلب سريع
                                </button>
                                <button class="btn btn-outline-secondary" onclick="app.resetInventoryFilters()">
                                    <i class="fas fa-redo"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- جدول المخزون الناقص -->
            <div class="card">
                <div class="card-header d-flex justify-content-between align-items-center">
                    <h5 class="card-title mb-0">
                        <i class="fas fa-exclamation-triangle text-danger me-2"></i>
                        قائمة المنتجات المنخفضة والمحتاجة لإعادة طلب
                    </h5>
                    <div>
                        <span class="badge bg-danger me-2" id="critical-count">0 حرج</span>
                        <span class="badge bg-warning" id="low-count">0 منخفض</span>
                    </div>
                </div>
                <div class="card-body">
                    <div class="table-responsive">
                        <table class="table table-hover">
                            <thead>
                                <tr>
                                    <th width="50"></th>
                                    <th width="120">الباركود</th>
                                    <th>اسم المنتج</th>
                                    <th width="100">المخزون الحالي</th>
                                    <th width="100">الحد الأدنى</th>
                                    <th width="100">المستوى</th>
                                    <th width="120">معدل البيع (أسبوع)</th>
                                    <th width="100">الأيام المتبقية</th>
                                    <th width="120">آخر شراء</th>
                                    <th width="150">المورد المفضل</th>
                                    <th width="200">الإجراءات</th>
                                </tr>
                            </thead>
                            <tbody id="inventory-table">
                                <tr>
                                    <td colspan="11" class="text-center py-4">
                                        <div class="loading mx-auto mb-2"></div>
                                        جاري تحميل بيانات المخزون...
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- المنتجات الحرجة -->
            <div class="card mt-4 border-danger">
                <div class="card-header bg-danger text-white">
                    <h5 class="card-title mb-0">
                        <i class="fas fa-fire me-2"></i>
                        المنتجات الحرجة - تحتاج إلى عمل فوري
                    </h5>
                </div>
                <div class="card-body">
                    <div class="row" id="critical-products">
                        <!-- سيتم تحميل المنتجات الحرجة هنا -->
                    </div>
                </div>
            </div>

            <!-- اقتراحات إعادة الطلب -->
            <div class="card mt-4">
                <div class="card-header">
                    <h5 class="card-title mb-0">
                        <i class="fas fa-lightbulb me-2 text-warning"></i>
                        اقتراحات ذكية لإعادة الطلب
                    </h5>
                </div>
                <div class="card-body">
                    <div class="row" id="reorder-suggestions">
                        <!-- سيتم تحميل الاقتراحات هنا -->
                    </div>
                </div>
            </div>

            <!-- سجل إعادة الطلب -->
            <div class="card mt-4">
                <div class="card-header">
                    <h5 class="card-title mb-0">
                        <i class="fas fa-history me-2"></i>
                        سجل إعادة الطلب الحديث
                    </h5>
                </div>
                <div class="card-body">
                    <div class="table-responsive">
                        <table class="table table-sm">
                            <thead>
                                <tr>
                                    <th>التاريخ</th>
                                    <th>المنتج</th>
                                    <th>الكمية المطلوبة</th>
                                    <th>المورد</th>
                                    <th>الحالة</th>
                                    <th>التكلفة المتوقعة</th>
                                </tr>
                            </thead>
                            <tbody id="reorder-history">
                                <tr>
                                    <td colspan="6" class="text-center text-muted py-3">
                                        لا توجد عمليات إعادة طلب حديثة
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    `;

        this.loadInventoryData();
        this.setupInventorySearch();
    }

    loadBackup() {
        document.getElementById('app-content').innerHTML = `
        <div class="fade-in">
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2>💾 نظام النسخ الاحتياطي</h2>
                <div>
                    <button class="btn btn-success me-2" onclick="app.createManualBackup()">
                        <i class="fas fa-plus me-2"></i>نسخ احتياطي يدوي
                    </button>
                    <button class="btn btn-primary" onclick="app.showBackupSettings()">
                        <i class="fas fa-cog me-2"></i>إعدادات النسخ
                    </button>
                </div>
            </div>

            <!-- حالة النظام -->
            <div class="row mb-4">
                <div class="col-xl-3 col-md-6 mb-4">
                    <div class="stat-card">
                        <i class="fas fa-database fa-3x text-primary mb-3"></i>
                        <span class="stat-number" id="total-backups">0</span>
                        <div class="stat-label">إجمالي النسخ</div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6 mb-4">
                    <div class="stat-card">
                        <i class="fas fa-hdd fa-3x text-success mb-3"></i>
                        <span class="stat-number" id="backup-size">0 MB</span>
                        <div class="stat-label">حجم النسخ</div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6 mb-4">
                    <div class="stat-card">
                        <i class="fas fa-clock fa-3x text-warning mb-3"></i>
                        <span class="stat-number" id="last-backup">-</span>
                        <div class="stat-label">آخر نسخ احتياطي</div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6 mb-4">
                    <div class="stat-card">
                        <i class="fas fa-shield-alt fa-3x text-info mb-3"></i>
                        <span class="stat-number" id="backup-health">100%</span>
                        <div class="stat-label">صحة النظام</div>
                    </div>
                </div>
            </div>

            <!-- تنبيهات النظام -->
            <div class="row mb-4">
                <div class="col-12">
                    <div class="alert alert-info d-flex align-items-center">
                        <i class="fas fa-info-circle fa-2x me-3"></i>
                        <div class="flex-grow-1">
                            <h6 class="alert-heading mb-1">حالة النظام: <span class="text-success">مستقر</span></h6>
                            <span id="system-status-text">جميع خدمات النسخ الاحتياطي تعمل بشكل طبيعي</span>
                        </div>
                        <button class="btn btn-sm btn-outline-primary" onclick="app.runSystemCheck()">
                            <i class="fas fa-sync me-1"></i>فحص النظام
                        </button>
                    </div>
                </div>
            </div>

            <!-- إجراءات سريعة -->
            <div class="card mb-4">
                <div class="card-header">
                    <h5 class="card-title mb-0">⚡ إجراءات سريعة</h5>
                </div>
                <div class="card-body">
                    <div class="row g-3">
                        <div class="col-md-3">
                            <button class="btn btn-outline-primary w-100 h-100" onclick="app.createManualBackup()">
                                <i class="fas fa-save fa-2x mb-2"></i>
                                <div>نسخ يدوي</div>
                                <small class="text-muted">إنشاء نسخة احتياطية فورية</small>
                            </button>
                        </div>
                        <div class="col-md-3">
                            <button class="btn btn-outline-success w-100 h-100" onclick="app.scheduleBackup()">
                                <i class="fas fa-calendar-alt fa-2x mb-2"></i>
                                <div>جدولة نسخ</div>
                                <small class="text-muted">برمجة نسخ تلقائية</small>
                            </button>
                        </div>
                        <div class="col-md-3">
                            <button class="btn btn-outline-warning w-100 h-100" onclick="app.restoreBackup()">
                                <i class="fas fa-undo fa-2x mb-2"></i>
                                <div>استعادة</div>
                                <small class="text-muted">استعادة بيانات من نسخة</small>
                            </button>
                        </div>
                        <div class="col-md-3">
                            <button class="btn btn-outline-info w-100 h-100" onclick="app.exportBackupReport()">
                                <i class="fas fa-file-export fa-2x mb-2"></i>
                                <div>تصدير تقرير</div>
                                <small class="text-muted">تقرير مفصل عن النسخ</small>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- قائمة النسخ الاحتياطية -->
            <div class="card">
                <div class="card-header d-flex justify-content-between align-items-center">
                    <h5 class="card-title mb-0">📁 النسخ الاحتياطية المخزنة</h5>
                    <div>
                        <span class="badge bg-primary me-2" id="backups-count">0 نسخة</span>
                        <span class="badge bg-success" id="total-storage">0 MB</span>
                    </div>
                </div>
                <div class="card-body">
                    <div class="table-responsive">
                        <table class="table table-hover">
                            <thead>
                                <tr>
                                    <th width="60"></th>
                                    <th width="150">اسم النسخة</th>
                                    <th width="120">التاريخ والوقت</th>
                                    <th width="100">الحجم</th>
                                    <th width="120">النوع</th>
                                    <th width="100">الحالة</th>
                                    <th>الملاحظات</th>
                                    <th width="200">الإجراءات</th>
                                </tr>
                            </thead>
                            <tbody id="backups-table">
                                <tr>
                                    <td colspan="8" class="text-center py-4">
                                        <div class="loading mx-auto mb-2"></div>
                                        جاري تحميل قائمة النسخ الاحتياطية...
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- إحصائيات التخزين -->
            <div class="row mt-4">
                <div class="col-md-6">
                    <div class="card">
                        <div class="card-header">
                            <h6 class="card-title mb-0">
                                <i class="fas fa-chart-pie me-2"></i>
                                توزيع مساحة التخزين
                            </h6>
                        </div>
                        <div class="card-body">
                            <div id="storage-chart">
                                <!-- سيتم تحميل الرسم البياني هنا -->
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="card">
                        <div class="card-header">
                            <h6 class="card-title mb-0">
                                <i class="fas fa-history me-2"></i>
                                سجل النشاطات الحديثة
                            </h6>
                        </div>
                        <div class="card-body">
                            <div id="recent-activities">
                                <!-- سيتم تحميل النشاطات هنا -->
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- إعدادات النسخ التلقائي -->
            <div class="card mt-4">
                <div class="card-header">
                    <h5 class="card-title mb-0">
                        <i class="fas fa-robot me-2"></i>
                        إعدادات النسخ التلقائي
                    </h5>
                </div>
                <div class="card-body">
                    <div class="row">
                        <div class="col-md-4">
                            <div class="form-check form-switch mb-3">
                                <input class="form-check-input" type="checkbox" id="auto-backup-enabled" checked>
                                <label class="form-check-label" for="auto-backup-enabled">
                                    <strong>النسخ التلقائي مفعل</strong>
                                </label>
                            </div>
                        </div>
                        <div class="col-md-4">
                            <div class="mb-3">
                                <label class="form-label">التكرار</label>
                                <select class="form-select" id="backup-frequency">
                                    <option value="daily">يومي</option>
                                    <option value="weekly" selected>أسبوعي</option>
                                    <option value="monthly">شهري</option>
                                </select>
                            </div>
                        </div>
                        <div class="col-md-4">
                            <div class="mb-3">
                                <label class="form-label">الوقت</label>
                                <input type="time" class="form-control" id="backup-time" value="02:00">
                            </div>
                        </div>
                    </div>
                    <div class="row">
                        <div class="col-md-6">
                            <div class="mb-3">
                                <label class="form-label">الحد الأقصى للنسخ المحفوظة</label>
                                <input type="number" class="form-control" id="max-backups" value="30" min="5" max="100">
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="mb-3">
                                <label class="form-label">التنبيه قبل الحذف (أيام)</label>
                                <input type="number" class="form-control" id="delete-alert-days" value="7" min="1" max="30">
                            </div>
                        </div>
                    </div>
                    <div class="d-grid">
                        <button class="btn btn-primary" onclick="app.saveBackupSettings()">
                            <i class="fas fa-save me-2"></i>حفظ الإعدادات
                        </button>
                    </div>
                </div>
            </div>

            <!-- مواقع التخزين -->
            <div class="card mt-4">
                <div class="card-header">
                    <h5 class="card-title mb-0">
                        <i class="fas fa-cloud me-2"></i>
                        مواقع التخزين
                    </h5>
                </div>
                <div class="card-body">
                    <div class="row" id="storage-locations">
                        <div class="col-md-4 mb-3">
                            <div class="card storage-location active">
                                <div class="card-body">
                                    <div class="d-flex justify-content-between align-items-start mb-3">
                                        <i class="fas fa-server fa-2x text-primary"></i>
                                        <span class="badge bg-success">نشط</span>
                                    </div>
                                    <h6>الخادم المحلي</h6>
                                    <small class="text-muted d-block">/var/backups/warehouse</small>
                                    <div class="mt-3">
                                        <small class="text-muted">المساحة المستخدمة:</small>
                                        <div class="progress mb-2">
                                            <div class="progress-bar bg-success" style="width: 65%">65%</div>
                                        </div>
                                    </div>
                                    <button class="btn btn-sm btn-outline-primary w-100 mt-2">إدارة</button>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-4 mb-3">
                            <div class="card storage-location">
                                <div class="card-body">
                                    <div class="d-flex justify-content-between align-items-start mb-3">
                                        <i class="fas fa-cloud fa-2x text-info"></i>
                                        <span class="badge bg-warning">غير متصل</span>
                                    </div>
                                    <h6>سحابة Google Drive</h6>
                                    <small class="text-muted d-block">drive.google.com/backups</small>
                                    <div class="mt-3">
                                        <small class="text-muted">المساحة المستخدمة:</small>
                                        <div class="progress mb-2">
                                            <div class="progress-bar bg-warning" style="width: 45%">45%</div>
                                        </div>
                                    </div>
                                    <button class="btn btn-sm btn-outline-info w-100 mt-2">اتصال</button>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-4 mb-3">
                            <div class="card storage-location">
                                <div class="card-body">
                                    <div class="d-flex justify-content-between align-items-start mb-3">
                                        <i class="fas fa-database fa-2x text-success"></i>
                                        <span class="badge bg-secondary">إضافي</span>
                                    </div>
                                    <h6>خادم احتياطي</h6>
                                    <small class="text-muted d-block">backup.server.com</small>
                                    <div class="mt-3">
                                        <small class="text-muted">المساحة المتاحة:</small>
                                        <div class="progress mb-2">
                                            <div class="progress-bar bg-info" style="width: 25%">25%</div>
                                        </div>
                                    </div>
                                    <button class="btn btn-sm btn-outline-success w-100 mt-2">إضافة</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

        this.loadBackupData();
        this.setupBackupListeners();
    }

    // دالة تحميل بيانات النسخ الاحتياطي
    loadBackupData() {
        setTimeout(() => {
            const backups = this.generateSampleBackups();
            this.displayBackups(backups);
            this.updateBackupStatistics(backups);
            this.loadStorageChart();
            this.loadRecentActivities();
        }, 1000);
    }

    // إنشاء بيانات نموذجية للنسخ الاحتياطية
    generateSampleBackups() {
        return [
            {
                id: 1,
                name: 'backup_20240115_0200',
                date: '2024-01-15 02:00:00',
                size: 245,
                type: 'كامل',
                status: 'مكتمل',
                notes: 'نسخة ليلية تلقائية',
                location: 'محلي',
                integrity: 'سليم'
            },
            {
                id: 2,
                name: 'backup_20240114_0200',
                date: '2024-01-14 02:00:00',
                size: 242,
                type: 'كامل',
                status: 'مكتمل',
                notes: 'نسخة ليلية تلقائية',
                location: 'محلي + سحابة',
                integrity: 'سليم'
            },
            {
                id: 3,
                name: 'manual_backup_20240113_1530',
                date: '2024-01-13 15:30:00',
                size: 238,
                type: 'كامل',
                status: 'مكتمل',
                notes: 'نسخة يدوية قبل تحديث النظام',
                location: 'محلي',
                integrity: 'سليم'
            },
            {
                id: 4,
                name: 'backup_20240112_0200',
                date: '2024-01-12 02:00:00',
                size: 235,
                type: 'كامل',
                status: 'مكتمل',
                notes: 'نسخة ليلية تلقائية',
                location: 'محلي',
                integrity: 'سليم'
            },
            {
                id: 5,
                name: 'incremental_20240111_1400',
                date: '2024-01-11 14:00:00',
                size: 15,
                type: 'تزايدي',
                status: 'مكتمل',
                notes: 'نسخة تزايدية للمبيعات',
                location: 'محلي',
                integrity: 'سليم'
            },
            {
                id: 6,
                name: 'backup_20240110_0200',
                date: '2024-01-10 02:00:00',
                size: 230,
                type: 'كامل',
                status: 'مكتمل',
                notes: 'نسخة ليلية تلقائية',
                location: 'محلي + سحابة',
                integrity: 'سليم'
            },
            {
                id: 7,
                name: 'emergency_backup_20240109_0930',
                date: '2024-01-09 09:30:00',
                size: 228,
                type: 'كامل',
                status: 'مكتمل',
                notes: 'نسخة طارئة بعد انقطاع التيار',
                location: 'محلي',
                integrity: 'سليم'
            },
            {
                id: 8,
                name: 'backup_20240108_0200',
                date: '2024-01-08 02:00:00',
                size: 225,
                type: 'كامل',
                status: 'فشل',
                notes: 'فشل في النسخ إلى السحابة',
                location: 'محلي',
                integrity: 'سليم'
            }
        ];
    }

    // عرض النسخ الاحتياطية في الجدول
    displayBackups(backups) {
        const tbody = document.getElementById('backups-table');

        if (backups.length === 0) {
            tbody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center py-4">
                    <i class="fas fa-database fa-3x text-muted mb-3"></i>
                    <p class="text-muted">لا توجد نسخ احتياطية</p>
                    <button class="btn btn-primary mt-2" onclick="app.createManualBackup()">
                        <i class="fas fa-plus me-2"></i>إنشاء أول نسخة احتياطية
                    </button>
                </td>
            </tr>
        `;
            return;
        }

        let html = '';
        backups.forEach(backup => {
            const statusBadge = this.getBackupStatusBadge(backup.status);
            const typeBadge = this.getBackupTypeBadge(backup.type);
            const locationBadge = this.getLocationBadge(backup.location);

            html += `
            <tr>
                <td>
                    <i class="fas fa-database text-primary"></i>
                </td>
                <td>
                    <strong>${backup.name}</strong>
                </td>
                <td>
                    <small class="text-muted">${this.formatDateTime(backup.date)}</small>
                </td>
                <td>
                    <span class="fw-bold">${backup.size} MB</span>
                </td>
                <td>${typeBadge}</td>
                <td>${statusBadge}</td>
                <td>
                    <small class="text-muted">${backup.notes}</small>
                    <br>
                    <small>${locationBadge}</small>
                </td>
                <td>
                    <div class="btn-group btn-group-sm">
                        <button class="btn btn-outline-primary" onclick="app.downloadBackup(${backup.id})" 
                                title="تحميل" ${backup.status !== 'مكتمل' ? 'disabled' : ''}>
                            <i class="fas fa-download"></i>
                        </button>
                        <button class="btn btn-outline-success" onclick="app.restoreFromBackup(${backup.id})" 
                                title="استعادة" ${backup.status !== 'مكتمل' ? 'disabled' : ''}>
                            <i class="fas fa-undo"></i>
                        </button>
                        <button class="btn btn-outline-info" onclick="app.verifyBackup(${backup.id})" 
                                title="فحص">
                            <i class="fas fa-check-circle"></i>
                        </button>
                        <button class="btn btn-outline-warning" onclick="app.renameBackup(${backup.id})" 
                                title="إعادة تسمية">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-outline-danger" onclick="app.deleteBackup(${backup.id})" 
                                title="حذف">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
        });

        tbody.innerHTML = html;
    }

    // بادجة حالة النسخة
    getBackupStatusBadge(status) {
        const statuses = {
            'مكتمل': { class: 'bg-success', text: 'مكتمل', icon: 'fas fa-check' },
            'جاري': { class: 'bg-warning', text: 'جاري', icon: 'fas fa-sync' },
            'فشل': { class: 'bg-danger', text: 'فشل', icon: 'fas fa-times' },
            'معلق': { class: 'bg-secondary', text: 'معلق', icon: 'fas fa-pause' }
        };

        const statusInfo = statuses[status] || statuses['معلق'];
        return `<span class="badge ${statusInfo.class}"><i class="${statusInfo.icon} me-1"></i>${statusInfo.text}</span>`;
    }

    // بادجة نوع النسخة
    getBackupTypeBadge(type) {
        const types = {
            'كامل': { class: 'bg-primary', text: 'كامل', icon: 'fas fa-database' },
            'تزايدي': { class: 'bg-info', text: 'تزايدي', icon: 'fas fa-layer-group' },
            'تفاضلي': { class: 'bg-warning', text: 'تفاضلي', icon: 'fas fa-code-branch' }
        };

        const typeInfo = types[type] || types['كامل'];
        return `<span class="badge ${typeInfo.class}"><i class="${typeInfo.icon} me-1"></i>${typeInfo.text}</span>`;
    }

    // بادجة الموقع
    getLocationBadge(location) {
        const locations = {
            'محلي': { class: 'bg-secondary', text: 'محلي', icon: 'fas fa-server' },
            'محلي + سحابة': { class: 'bg-info', text: 'متعدد', icon: 'fas fa-cloud' },
            'سحابة': { class: 'bg-primary', text: 'سحابة', icon: 'fas fa-cloud' }
        };

        const locationInfo = locations[location] || locations['محلي'];
        return `<span class="badge ${locationInfo.class}"><i class="${locationInfo.icon} me-1"></i>${locationInfo.text}</span>`;
    }

    // تحديث إحصائيات النسخ
    updateBackupStatistics(backups) {
        const totalBackups = backups.length;
        const totalSize = backups.reduce((sum, backup) => sum + backup.size, 0);
        const lastBackup = backups.length > 0 ? this.formatDateTime(backups[0].date) : '-';
        const completedBackups = backups.filter(b => b.status === 'مكتمل').length;
        const healthPercentage = totalBackups > 0 ? Math.round((completedBackups / totalBackups) * 100) : 100;

        document.getElementById('total-backups').textContent = totalBackups;
        document.getElementById('backup-size').textContent = totalSize + ' MB';
        document.getElementById('last-backup').textContent = lastBackup;
        document.getElementById('backup-health').textContent = healthPercentage + '%';

        document.getElementById('backups-count').textContent = `${totalBackups} نسخة`;
        document.getElementById('total-storage').textContent = totalSize + ' MB';
    }

    // تحميل مخطط التخزين
    loadStorageChart() {
        const chartContainer = document.getElementById('storage-chart');
        if (!chartContainer) return;

        chartContainer.innerHTML = `
        <div class="text-center">
            <div class="storage-pie mb-4">
                <div class="pie-chart" style="background: conic-gradient(
                    #4361ee 0% 65%,
                    #4cc9f0 65% 80%,
                    #7209b7 80% 90%,
                    #f8f9fa 90% 100%
                );"></div>
            </div>
            <div class="row">
                <div class="col-6">
                    <div class="d-flex align-items-center mb-2">
                        <span class="legend-color me-2" style="background-color: #4361ee"></span>
                        <small>النسخ الكاملة (65%)</small>
                    </div>
                    <div class="d-flex align-items-center mb-2">
                        <span class="legend-color me-2" style="background-color: #4cc9f0"></span>
                        <small>النسخ التزايدية (15%)</small>
                    </div>
                </div>
                <div class="col-6">
                    <div class="d-flex align-items-center mb-2">
                        <span class="legend-color me-2" style="background-color: #7209b7"></span>
                        <small>السجلات (10%)</small>
                    </div>
                    <div class="d-flex align-items-center mb-2">
                        <span class="legend-color me-2" style="background-color: #f8f9fa"></span>
                        <small>مساحة فارغة (10%)</small>
                    </div>
                </div>
            </div>
        </div>
    `;
    }

    // تحميل النشاطات الحديثة
    loadRecentActivities() {
        const activitiesContainer = document.getElementById('recent-activities');
        if (!activitiesContainer) return;

        const activities = [
            { time: 'منذ 5 دقائق', action: 'فحص صحة النسخ', status: 'نجح', user: 'النظام' },
            { time: 'منذ ساعة', action: 'تنظيف النسخ القديمة', status: 'نجح', user: 'النظام' },
            { time: 'منذ 3 ساعات', action: 'نسخ إلى السحابة', status: 'فشل', user: 'النظام' },
            { time: 'منذ 6 ساعات', action: 'نسخة تزايدية', status: 'نجح', user: 'النظام' },
            { time: 'أمس', action: 'نسخة ليلية كاملة', status: 'نجح', user: 'النظام' }
        ];

        let html = '';
        activities.forEach(activity => {
            const statusClass = activity.status === 'نجح' ? 'text-success' : 'text-danger';

            html += `
            <div class="d-flex justify-content-between align-items-center border-bottom pb-2 mb-2">
                <div>
                    <small class="fw-bold">${activity.action}</small>
                    <br>
                    <small class="text-muted">بواسطة ${activity.user}</small>
                </div>
                <div class="text-end">
                    <small class="${statusClass}">${activity.status}</small>
                    <br>
                    <small class="text-muted">${activity.time}</small>
                </div>
            </div>
        `;
        });

        activitiesContainer.innerHTML = html;
    }

    // إعداد مستمعي الأحداث
    setupBackupListeners() {
        // إضافة أي مستمعين إضافيين هنا
    }

    // وظائف النسخ الاحتياطي
    createManualBackup() {
        this.showBackupProgress('جاري إنشاء نسخة احتياطية يدوية...');

        // محاكاة عملية النسخ
        setTimeout(() => {
            this.showAlert('نجاح', 'تم إنشاء النسخة الاحتياطية بنجاح', 'success');
            this.loadBackupData();
        }, 3000);
    }

    showBackupProgress(message) {
        const progressHTML = `
        <div class="modal fade" id="backupProgressModal" tabindex="-1" data-bs-backdrop="static">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">جاري النسخ الاحتياطي</h5>
                    </div>
                    <div class="modal-body">
                        <div class="text-center">
                            <div class="loading mx-auto mb-3"></div>
                            <p>${message}</p>
                            <div class="progress">
                                <div class="progress-bar progress-bar-striped progress-bar-animated" style="width: 100%"></div>
                            </div>
                            <small class="text-muted">قد تستغرق العملية عدة دقائق...</small>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

        if (!document.getElementById('backupProgressModal')) {
            document.body.insertAdjacentHTML('beforeend', progressHTML);
        }

        const modal = new bootstrap.Modal(document.getElementById('backupProgressModal'));
        modal.show();
    }

    scheduleBackup() {
        this.showAlert('معلومة', 'سيتم فتح نافذة جدولة النسخ التلقائي', 'info');
    }

    restoreBackup() {
        this.showAlert('معلومة', 'سيتم فتح نافذة استعادة البيانات', 'info');
    }

    exportBackupReport() {
        this.showAlert('نجاح', 'تم تصدير تقرير النسخ الاحتياطي إلى ملف PDF', 'success');
    }

    // وظائف إدارة النسخ
    downloadBackup(backupId) {
        this.showAlert('معلومة', `جاري تحميل النسخة ${backupId}`, 'info');
    }

    restoreFromBackup(backupId) {
        if (confirm('هل أنت متأكد من استعادة البيانات من هذه النسخة؟ هذه العملية لا يمكن التراجع عنها.')) {
            this.showBackupProgress('جاري استعادة البيانات...');
            setTimeout(() => {
                this.showAlert('نجاح', 'تم استعادة البيانات بنجاح', 'success');
            }, 2000);
        }
    }

    verifyBackup(backupId) {
        this.showAlert('معلومة', `جاري فحص صحة النسخة ${backupId}`, 'info');
        setTimeout(() => {
            this.showAlert('نجاح', 'النسخة سليمة وجاهزة للاستخدام', 'success');
        }, 1500);
    }

    renameBackup(backupId) {
        const newName = prompt('أدخل الاسم الجديد للنسخة:');
        if (newName) {
            this.showAlert('نجاح', 'تم إعادة تسمية النسخة بنجاح', 'success');
        }
    }

    deleteBackup(backupId) {
        if (confirm('هل أنت متأكد من حذف هذه النسخة الاحتياطية؟ لا يمكن استعادتها.')) {
            this.showAlert('نجاح', 'تم حذف النسخة الاحتياطية بنجاح', 'success');
            this.loadBackupData();
        }
    }

    // وظائف النظام
    runSystemCheck() {
        this.showBackupProgress('جاري فحص حالة النظام...');
        setTimeout(() => {
            this.showAlert('نجاح', 'جميع خدمات النظام تعمل بشكل طبيعي', 'success');
        }, 2000);
    }

    saveBackupSettings() {
        this.showAlert('نجاح', 'تم حفظ إعدادات النسخ الاحتياطي بنجاح', 'success');
    }

    showBackupSettings() {
        this.showAlert('معلومة', 'سيتم فتح الإعدادات المتقدمة للنسخ الاحتياطي', 'info');
    }

    // دالة تحميل بيانات المخزون
  loadInventoryData() {
    // استخدام البيانات الحقيقية من التخزين
    const products = this.initializeProducts();
    const inventoryItems = this.calculateInventoryStatus(products);
    
    this.displayInventoryItems(inventoryItems);
    this.updateInventoryStatistics(inventoryItems);
    this.loadCriticalProducts(inventoryItems);
    this.loadReorderSuggestions(inventoryItems);
    this.loadReorderHistory();
}

    // إنشاء بيانات نموذجية للمخزون
    generateSampleInventory() {
        return [
            {
                id: 1,
                barcode: '8801234567890',
                name: 'هاتف سامسونج جالكسي',
                category: 'electronics',
                currentStock: 2,
                minStock: 10,
                maxStock: 50,
                cost: 1200,
                price: 1800,
                salesRate: 8,
                lastPurchase: '2024-01-10',
                preferredSupplier: 'شركة التقنية المتقدمة',
                supplierPhone: '+966501234567',
                reorderQuantity: 25,
                daysUntilOut: 2,
                stockLevel: 'critical',
                notes: 'منتج سريع البيع - يحتاج طلب عاجل'
            },
            {
                id: 2,
                barcode: '8809876543210',
                name: 'لابتوب ديل',
                category: 'electronics',
                currentStock: 5,
                minStock: 8,
                maxStock: 30,
                cost: 2000,
                price: 2500,
                salesRate: 3,
                lastPurchase: '2024-01-12',
                preferredSupplier: 'شركة الأجهزة العالمية',
                supplierPhone: '+966112345678',
                reorderQuantity: 15,
                daysUntilOut: 12,
                stockLevel: 'low',
                notes: ''
            },
            {
                id: 3,
                barcode: '8804567891230',
                name: 'أقلام حبر جاف - 12 قطعة',
                category: 'office',
                currentStock: 0,
                minStock: 20,
                maxStock: 100,
                cost: 8,
                price: 15,
                salesRate: 15,
                lastPurchase: '2024-01-05',
                preferredSupplier: 'شركة القرطاسية المتحدة',
                supplierPhone: '+966114567890',
                reorderQuantity: 50,
                daysUntilOut: 0,
                stockLevel: 'out',
                notes: 'نفذ من المخزون - طلب عملاء متكرر'
            },
            {
                id: 4,
                barcode: '8803216549870',
                name: 'طابعة ليزر HP',
                category: 'electronics',
                currentStock: 3,
                minStock: 5,
                maxStock: 20,
                cost: 700,
                price: 900,
                salesRate: 2,
                lastPurchase: '2024-01-08',
                preferredSupplier: 'شركة المعدات المكتبية',
                supplierPhone: '+966553456789',
                reorderQuantity: 10,
                daysUntilOut: 10,
                stockLevel: 'critical',
                notes: 'آخر 3 وحدات'
            },
            {
                id: 5,
                barcode: '8806549873210',
                name: 'دفاتر ملاحظات - 5 قطع',
                category: 'office',
                currentStock: 8,
                minStock: 15,
                maxStock: 80,
                cost: 15,
                price: 25,
                salesRate: 12,
                lastPurchase: '2024-01-09',
                preferredSupplier: 'شركة القرطاسية المتحدة',
                supplierPhone: '+966114567890',
                reorderQuantity: 40,
                daysUntilOut: 5,
                stockLevel: 'low',
                notes: ''
            },
            {
                id: 6,
                barcode: '8807891234560',
                name: 'شاشة كمبيوتر 24 بوصة',
                category: 'electronics',
                currentStock: 1,
                minStock: 3,
                maxStock: 15,
                cost: 650,
                price: 800,
                salesRate: 4,
                lastPurchase: '2024-01-11',
                preferredSupplier: 'شركة التقنية المتقدمة',
                supplierPhone: '+966501234567',
                reorderQuantity: 8,
                daysUntilOut: 2,
                stockLevel: 'critical',
                notes: 'آخر وحدة - طلب عاجل'
            },
            {
                id: 7,
                barcode: '8801597534862',
                name: 'كراسي مكتب',
                category: 'furniture',
                currentStock: 4,
                minStock: 10,
                maxStock: 40,
                cost: 250,
                price: 350,
                salesRate: 6,
                lastPurchase: '2024-01-07',
                preferredSupplier: 'مصنع الأثاث الحديث',
                supplierPhone: '+966553456789',
                reorderQuantity: 20,
                daysUntilOut: 5,
                stockLevel: 'low',
                notes: ''
            },
            {
                id: 8,
                barcode: '8803579514682',
                name: 'سماعات رأس',
                category: 'electronics',
                currentStock: 0,
                minStock: 5,
                maxStock: 25,
                cost: 150,
                price: 250,
                salesRate: 10,
                lastPurchase: '2024-01-04',
                preferredSupplier: 'شركة الأجهزة العالمية',
                supplierPhone: '+966112345678',
                reorderQuantity: 15,
                daysUntilOut: 0,
                stockLevel: 'out',
                notes: 'مطلوب بشدة - عملاء ينتظرون'
            }
        ];
    }

    // عرض عناصر المخزون في الجدول
    displayInventoryItems(items) {
        const tbody = document.getElementById('inventory-table');

        if (items.length === 0) {
            tbody.innerHTML = `
            <tr>
                <td colspan="11" class="text-center py-4">
                    <i class="fas fa-boxes fa-3x text-muted mb-3"></i>
                    <p class="text-muted">لا توجد منتجات منخفضة في المخزون</p>
                    <p class="text-success">🎉 جميع المنتجات في مستويات جيدة</p>
                </td>
            </tr>
        `;
            return;
        }

        let html = '';
        items.forEach(item => {
            const stockLevelBadge = this.getStockLevelBadge(item.stockLevel);
            const daysClass = item.daysUntilOut <= 3 ? 'text-danger fw-bold' :
                item.daysUntilOut <= 7 ? 'text-warning' : 'text-muted';

            html += `
            <tr class="${item.stockLevel === 'critical' ? 'table-danger' : item.stockLevel === 'low' ? 'table-warning' : ''}">
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" value="${item.id}" 
                               ${item.stockLevel === 'critical' ? 'checked' : ''}>
                    </div>
                </td>
                <td>
                    <span class="badge bg-light text-dark">${item.barcode}</span>
                </td>
                <td>
                    <strong>${item.name}</strong>
                    ${item.notes ? `<br><small class="text-muted">${item.notes}</small>` : ''}
                </td>
                <td>
                    <span class="fw-bold ${item.currentStock === 0 ? 'text-danger' : item.currentStock <= 3 ? 'text-warning' : 'text-success'}">
                        ${item.currentStock}
                    </span>
                </td>
                <td>
                    <span class="text-muted">${item.minStock}</span>
                </td>
                <td>${stockLevelBadge}</td>
                <td>
                    <span class="fw-bold">${item.salesRate}</span>
                    <br>
                    <small class="text-muted">/أسبوع</small>
                </td>
                <td>
                    <span class="${daysClass}">
                        ${item.daysUntilOut === 0 ? 'نفذ' : `${item.daysUntilOut} أيام`}
                    </span>
                </td>
                <td>
                    <small class="text-muted">${this.formatDate(item.lastPurchase)}</small>
                </td>
                <td>
                    <div>
                        <small class="d-block">${item.preferredSupplier}</small>
                        <small class="text-muted">${item.supplierPhone}</small>
                    </div>
                </td>
                <td>
                    <div class="btn-group btn-group-sm">
                        <button class="btn btn-outline-primary" onclick="app.reorderProduct(${item.id})" 
                                title="إعادة طلب">
                            <i class="fas fa-sync-alt"></i>
                        </button>
                        <button class="btn btn-outline-success" onclick="app.quickReorderProduct(${item.id})" 
                                title="طلب سريع">
                            <i class="fas fa-bolt"></i>
                        </button>
                        <button class="btn btn-outline-info" onclick="app.viewProductHistory(${item.id})" 
                                title="السجل">
                            <i class="fas fa-history"></i>
                        </button>
                        <button class="btn btn-outline-warning" onclick="app.adjustStockLevel(${item.id})" 
                                title="تعديل مستوى المخزون">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-outline-secondary" onclick="app.contactSupplier(${item.id})" 
                                title="اتصال بالمورد">
                            <i class="fas fa-phone"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
        });

        tbody.innerHTML = html;
    }

    // بادجة مستوى المخزون
    getStockLevelBadge(level) {
        const levels = {
            'critical': { class: 'bg-danger', text: 'حرج', icon: 'fas fa-exclamation-triangle' },
            'low': { class: 'bg-warning', text: 'منخفض', icon: 'fas fa-clock' },
            'out': { class: 'bg-dark', text: 'نفذ', icon: 'fas fa-times-circle' },
            'normal': { class: 'bg-success', text: 'طبيعي', icon: 'fas fa-check-circle' }
        };

        const levelInfo = levels[level] || levels['normal'];
        return `<span class="badge ${levelInfo.class}"><i class="${levelInfo.icon} me-1"></i>${levelInfo.text}</span>`;
    }

    // تحديث إحصائيات المخزون
    updateInventoryStatistics(items) {
        const criticalItems = items.filter(item => item.stockLevel === 'critical').length;
        const lowStockItems = items.filter(item => item.stockLevel === 'low').length;
        const outOfStock = items.filter(item => item.stockLevel === 'out').length;

        const reorderValue = items
            .filter(item => item.stockLevel !== 'normal')
            .reduce((sum, item) => sum + (item.reorderQuantity * item.cost), 0);

        const pendingOrders = 3; // محاكاة
        const avgRestockTime = 5; // محاكاة

        document.getElementById('critical-items').textContent = criticalItems;
        document.getElementById('low-stock-items').textContent = lowStockItems;
        document.getElementById('out-of-stock').textContent = outOfStock;
        document.getElementById('reorder-value').textContent = reorderValue.toLocaleString() + ' ر.س';
        document.getElementById('pending-orders').textContent = pendingOrders;
        document.getElementById('avg-restock-time').textContent = avgRestockTime;

        document.getElementById('critical-count').textContent = `${criticalItems} حرج`;
        document.getElementById('low-count').textContent = `${lowStockItems} منخفض`;

        // تحديث التنبيه العاجل
        const urgentAlerts = document.getElementById('urgent-alerts-text');
        if (criticalItems > 0) {
            urgentAlerts.innerHTML = `يوجد <strong>${criticalItems} منتج</strong> على وشك النفاد وتحتاج إلى إعادة طلب فورية`;
        } else {
            document.getElementById('urgent-alerts').classList.add('d-none');
        }
    }

    // تحميل المنتجات الحرجة
    loadCriticalProducts(items) {
        const criticalProducts = items.filter(item => item.stockLevel === 'critical');
        const container = document.getElementById('critical-products');

        if (!container) return;

        if (criticalProducts.length === 0) {
            container.innerHTML = `
            <div class="col-12 text-center py-3">
                <p class="text-success">🎉 لا توجد منتجات حرجة حالياً</p>
            </div>
        `;
            return;
        }

        let html = '';
        criticalProducts.forEach(product => {
            html += `
            <div class="col-md-6 col-lg-4 mb-3">
                <div class="card critical-product-card">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <h6 class="card-title mb-0">${product.name}</h6>
                            <span class="badge bg-danger">حرج</span>
                        </div>
                        <p class="card-text text-muted small mb-2">${product.barcode}</p>
                        <div class="row text-center mb-3">
                            <div class="col-4">
                                <small class="text-muted d-block">المخزون</small>
                                <strong class="text-danger">${product.currentStock}</strong>
                            </div>
                            <div class="col-4">
                                <small class="text-muted d-block">الأيام المتبقية</small>
                                <strong class="text-danger">${product.daysUntilOut}</strong>
                            </div>
                            <div class="col-4">
                                <small class="text-muted d-block">معدل البيع</small>
                                <strong>${product.salesRate}/أسبوع</strong>
                            </div>
                        </div>
                        <div class="d-grid gap-1">
                            <button class="btn btn-sm btn-danger" onclick="app.quickReorderProduct(${product.id})">
                                <i class="fas fa-bolt me-1"></i>طلب عاجل
                            </button>
                            <button class="btn btn-sm btn-outline-secondary" onclick="app.contactSupplier(${product.id})">
                                <i class="fas fa-phone me-1"></i>اتصال بالمورد
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        });

        container.innerHTML = html;
    }

    // تحميل اقتراحات إعادة الطلب
    loadReorderSuggestions(items) {
        const suggestions = items
            .filter(item => item.stockLevel !== 'normal')
            .slice(0, 4);

        const container = document.getElementById('reorder-suggestions');
        if (!container) return;

        let html = '';
        suggestions.forEach(item => {
            const suggestedQty = Math.min(item.maxStock - item.currentStock, item.reorderQuantity);

            html += `
            <div class="col-md-6 col-lg-3 mb-3">
                <div class="card suggestion-card">
                    <div class="card-body">
                        <h6 class="card-title">${item.name}</h6>
                        <div class="mb-2">
                            <small class="text-muted">الكمية المقترحة:</small>
                            <strong class="d-block">${suggestedQty} وحدة</strong>
                        </div>
                        <div class="mb-2">
                            <small class="text-muted">التكلفة المتوقعة:</small>
                            <strong class="d-block text-success">${(suggestedQty * item.cost).toLocaleString()} ر.س</strong>
                        </div>
                        <div class="mb-3">
                            <small class="text-muted">المورد:</small>
                            <small class="d-block">${item.preferredSupplier}</small>
                        </div>
                        <div class="d-grid">
                            <button class="btn btn-sm btn-outline-primary" onclick="app.reorderProduct(${item.id})">
                                إضافة إلى طلب الشراء
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        });

        container.innerHTML = html;
    }

    // تحميل سجل إعادة الطلب
    loadReorderHistory() {
        const history = [
            { date: '2024-01-14', product: 'هاتف سامسونج', quantity: 20, supplier: 'شركة التقنية', status: 'مكتمل', cost: '24,000 ر.س' },
            { date: '2024-01-13', product: 'أقلام حبر', quantity: 50, supplier: 'شركة القرطاسية', status: 'قيد التوصيل', cost: '400 ر.س' },
            { date: '2024-01-12', product: 'طابعات ليزر', quantity: 10, supplier: 'شركة المعدات', status: 'معلقة', cost: '7,000 ر.س' }
        ];

        const tbody = document.getElementById('reorder-history');
        if (!tbody) return;

        let html = '';
        history.forEach(order => {
            const statusBadge = order.status === 'مكتمل' ? 'bg-success' :
                order.status === 'قيد التوصيل' ? 'bg-warning' : 'bg-secondary';

            html += `
            <tr>
                <td>${order.date}</td>
                <td>${order.product}</td>
                <td>${order.quantity}</td>
                <td>${order.supplier}</td>
                <td><span class="badge ${statusBadge}">${order.status}</span></td>
                <td>${order.cost}</td>
            </tr>
        `;
        });

        tbody.innerHTML = html;
    }

    // إعداد البحث في المخزون
    setupInventorySearch() {
        document.getElementById('search-inventory').addEventListener('input', (e) => {
            clearTimeout(this.inventorySearchTimeout);
            this.inventorySearchTimeout = setTimeout(() => {
                this.searchInventory();
            }, 500);
        });
    }

    // البحث في المخزون
    searchInventory() {
        const searchTerm = document.getElementById('search-inventory').value.toLowerCase();
        const allItems = this.generateSampleInventory();

        const filteredItems = allItems.filter(item =>
            item.name.toLowerCase().includes(searchTerm) ||
            item.barcode.includes(searchTerm) ||
            item.preferredSupplier.toLowerCase().includes(searchTerm)
        );

        this.displayInventoryItems(filteredItems);
        this.updateInventoryStatistics(filteredItems);
    }

    // تصفية المخزون
    filterInventory() {
        const stockFilter = document.getElementById('stock-level-filter').value;
        const categoryFilter = document.getElementById('category-filter-inventory').value;
        const supplierFilter = document.getElementById('supplier-filter').value;

        const allItems = this.generateSampleInventory();

        let filteredItems = allItems;

        // تصفية حسب مستوى المخزون
        if (stockFilter !== 'all') {
            filteredItems = filteredItems.filter(item => item.stockLevel === stockFilter);
        }

        // تصفية حسب الفئة
        if (categoryFilter !== 'all') {
            filteredItems = filteredItems.filter(item => item.category === categoryFilter);
        }

        // تصفية حسب المورد
        if (supplierFilter !== 'all') {
            // محاكاة التصفية حسب المورد
            filteredItems = filteredItems.filter(item =>
                item.preferredSupplier.includes(supplierFilter === 'tech' ? 'التقنية' :
                    supplierFilter === 'stationery' ? 'القرطاسية' : 'الأثاث')
            );
        }

        this.displayInventoryItems(filteredItems);
        this.updateInventoryStatistics(filteredItems);
    }

    // إعادة تعيين الفلاتر
    resetInventoryFilters() {
        document.getElementById('search-inventory').value = '';
        document.getElementById('stock-level-filter').value = 'all';
        document.getElementById('category-filter-inventory').value = 'all';
        document.getElementById('supplier-filter').value = 'all';
        this.loadInventoryData();
    }

    // وظائف إعادة الطلب
   reorderProduct(productId) {
    const products = this.initializeProducts();
    const product = products.find(p => p.id === productId);
    
    if (product) {
        this.showReorderModal(product);
    }
}

   quickReorderProduct(productId) {
    const products = this.initializeProducts();
    const product = products.find(p => p.id === productId);
    
    if (product) {
        // تحديث كمية المنتج بعد إعادة الطلب
        const reorderQuantity = Math.max(
            product.minQuantity * 2 - product.quantity,
            product.minQuantity
        );
        
        product.quantity += reorderQuantity;
        
        if (this.updateProductInStorage(product)) {
            this.showAlert('نجاح', `تم إعادة طلب ${product.name} - ${reorderQuantity} وحدة`, 'success');
            this.loadInventoryData(); // إعادة تحميل البيانات المحدثة
        } else {
            this.showAlert('خطأ', 'فشل في تحديث المخزون', 'error');
        }
    }
}

    quickReorder() {
        const selectedItems = Array.from(document.querySelectorAll('input[type="checkbox"]:checked'))
            .map(checkbox => parseInt(checkbox.value));

        if (selectedItems.length === 0) {
            this.showAlert('تحذير', 'يرجى اختيار منتجات لإعادة الطلب', 'warning');
            return;
        }

        this.showAlert('نجاح', `تم إنشاء ${selectedItems.length} طلب شراء`, 'success');
    }

    showReorderModal(product) {
    // استخدام المنتج الحقيقي بدلاً من النموذجي
    const suggestedQty = Math.max(
        product.minQuantity * 2 - product.quantity,
        product.minQuantity
    );

    const modalHTML = `
        <div class="modal fade" id="reorderModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">🔄 إعادة طلب منتج</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="mb-3">
                            <strong>المنتج:</strong> ${product.name}
                        </div>
                        <div class="mb-3">
                            <label class="form-label">الكمية المطلوبة</label>
                            <input type="number" class="form-control" id="reorder-quantity" 
                                   value="${suggestedQty}" min="1" max="${product.maxStock || suggestedQty * 2}">
                        </div>
                        <div class="mb-3">
                            <label class="form-label">المورد</label>
                            <select class="form-select" id="reorder-supplier">
                                <option value="${product.supplier || 'غير محدد'}">${product.supplier || 'غير محدد'}</option>
                                <option value="مورد بديل">مورد بديل</option>
                            </select>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">ملاحظات</label>
                            <textarea class="form-control" id="reorder-notes" rows="3" 
                                      placeholder="أي ملاحظات إضافية..."></textarea>
                        </div>
                        <div class="alert alert-info">
                            <strong>التكلفة المتوقعة:</strong> 
                            <span id="estimated-cost">${(suggestedQty * (product.purchasePrice || product.price * 0.8)).toLocaleString()} ر.س</span>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">إلغاء</button>
                        <button type="button" class="btn btn-primary" onclick="app.confirmReorder(${product.id})">
                            تأكيد الطلب
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    if (!document.getElementById('reorderModal')) {
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    const modal = new bootstrap.Modal(document.getElementById('reorderModal'));
    modal.show();
}

    confirmReorder(productId) {
    const quantityInput = document.getElementById('reorder-quantity');
    const quantity = parseInt(quantityInput.value) || 1;
    
    const products = this.initializeProducts();
    const product = products.find(p => p.id === productId);
    
    if (product && quantity > 0) {
        // تحديث كمية المنتج
        product.quantity += quantity;
        
        if (this.updateProductInStorage(product)) {
            this.showAlert('نجاح', `تم إعادة طلب ${quantity} وحدة من ${product.name}`, 'success');
            
            // إغلاق المودال
            const modal = bootstrap.Modal.getInstance(document.getElementById('reorderModal'));
            if (modal) modal.hide();
            
            // إعادة تحميل البيانات
            this.loadInventoryData();
        } else {
            this.showAlert('خطأ', 'فشل في تحديث المخزون', 'error');
        }
    }
}

    // وظائف أخرى
    adjustStockLevel(productId) {
        this.showAlert('معلومة', `سيتم فتح تعديل مستوى المخزون للمنتج ${productId}`, 'info');
    }

    contactSupplier(productId) {
        const product = this.generateSampleInventory().find(p => p.id === productId);
        if (product) {
            this.showAlert('اتصال', `جاري الاتصال بـ ${product.preferredSupplier} - ${product.supplierPhone}`, 'info');
        }
    }

    generatePurchaseOrders() {
        this.showAlert('معلومة', 'جاري إنشاء أوامر الشراء التلقائية', 'info');
    }

    exportLowStockReport() {
        this.showAlert('نجاح', 'تم تصدير تقرير المخزون الناقص إلى ملف PDF', 'success');
    }

    showInventorySettings() {
        this.showAlert('معلومة', 'سيتم فتح إعدادات المخزون', 'info');
    }

    // تحميل التقرير الافتراضي
    loadDefaultReport() {
        this.generateSalesReport();
    }

    // إعداد عناصر التحكم في الرسوم البيانية
    setupChartControls() {
        setTimeout(() => {
            const chartButtons = document.querySelectorAll('[data-chart-type]');
            chartButtons.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    // إزالة النشط من جميع الأزرار
                    chartButtons.forEach(b => b.classList.remove('active'));
                    // إضافة النشط للزر المختار
                    e.target.classList.add('active');
                    // تغيير نوع الرسم البياني
                    const chartType = e.target.getAttribute('data-chart-type');
                    this.changeChartType(chartType);
                });
            });
        }, 1000);
    }

    // تغيير نوع الرسم البياني
    changeChartType(chartType) {
        this.showAlert('معلومة', `تم تغيير نوع الرسم البياني إلى ${chartType}`, 'info');
        // في التطبيق الحقيقي، سيتم إعادة رسم الرسم البياني
    }

    // توليد تقرير المبيعات
   generateSalesReport() {
    this.updateReportTitle('تقرير المبيعات');
    
    // استخدام البيانات الحقيقية
    const transactions = this.initializeTransactions();
    const products = this.initializeProducts();
    const customers = this.initializeCustomers();
    
    // محاكاة تحميل البيانات
    setTimeout(() => {
        this.updateReportSummary('sales', transactions, products, customers);
        this.updateSalesChart(transactions);
        this.updateQuickSummary('sales', transactions, products);
        this.updateTopPerformers('sales', transactions, products);
        this.updateSalesTable(transactions);
    }, 500);
}

    // تحديث عنوان التقرير
    updateReportTitle(title) {
        const chartTitle = document.getElementById('chart-title');
        const tableTitle = document.getElementById('table-title');

        if (chartTitle) chartTitle.textContent = title;
        if (tableTitle) tableTitle.textContent = 'البيانات التفصيلية - ' + title;
    }

    // تحديث ملخص التقرير
   updateReportSummary(type, transactions, products, customers) {
    const summaryContainer = document.getElementById('report-summary');
    
    if (type === 'sales') {
        // إحصائيات حقيقية من البيانات
        const salesTransactions = transactions.filter(t => t.type === 'sale' && t.status === 'completed');
        const totalSales = salesTransactions.reduce((sum, t) => sum + t.amount, 0);
        const totalTransactions = salesTransactions.length;
        const uniqueCustomers = new Set(salesTransactions.map(t => t.party)).size;
        const totalProductsSold = salesTransactions.reduce((sum, t) => sum + (t.quantity || 0), 0);
        
        // حساب نسبة النمو (محاكاة)
        const growthRate = 15.5; // يمكن حسابها من البيانات التاريخية لاحقاً
        
        // حساب متوسط الخصم (محاكاة)
        const avgDiscount = 8.2;

        summaryContainer.innerHTML = `
            <div class="col-xl-2 col-md-4 mb-3">
                <div class="stat-card">
                    <i class="fas fa-shopping-cart fa-2x text-primary mb-2"></i>
                    <span class="stat-number">${totalTransactions}</span>
                    <div class="stat-label">عدد المبيعات</div>
                </div>
            </div>
            <div class="col-xl-2 col-md-4 mb-3">
                <div class="stat-card">
                    <i class="fas fa-money-bill-wave fa-2x text-success mb-2"></i>
                    <span class="stat-number">${totalSales.toLocaleString()} ر.س</span>
                    <div class="stat-label">إجمالي المبيعات</div>
                </div>
            </div>
            <div class="col-xl-2 col-md-4 mb-3">
                <div class="stat-card">
                    <i class="fas fa-chart-line fa-2x text-info mb-2"></i>
                    <span class="stat-number">${growthRate}%</span>
                    <div class="stat-label">نسبة النمو</div>
                </div>
            </div>
            <div class="col-xl-2 col-md-4 mb-3">
                <div class="stat-card">
                    <i class="fas fa-users fa-2x text-warning mb-2"></i>
                    <span class="stat-number">${uniqueCustomers}</span>
                    <div class="stat-label">عملاء نشطين</div>
                </div>
            </div>
            <div class="col-xl-2 col-md-4 mb-3">
                <div class="stat-card">
                    <i class="fas fa-percentage fa-2x text-danger mb-2"></i>
                    <span class="stat-number">${avgDiscount}%</span>
                    <div class="stat-label">متوسط الخصم</div>
                </div>
            </div>
            <div class="col-xl-2 col-md-4 mb-3">
                <div class="stat-card">
                    <i class="fas fa-box fa-2x text-secondary mb-2"></i>
                    <span class="stat-number">${totalProductsSold}</span>
                    <div class="stat-label">منتج مباع</div>
                </div>
            </div>
        `;
    } else if (type === 'inventory') {
        // إحصائيات المخزون من البيانات الحقيقية
        const lowStockProducts = products.filter(p => p.quantity < p.minQuantity);
        const outOfStockProducts = products.filter(p => p.quantity === 0);
        const totalInventoryValue = products.reduce((sum, p) => sum + (p.quantity * p.purchasePrice), 0);
        
        summaryContainer.innerHTML = `
            <div class="col-xl-2 col-md-4 mb-3">
                <div class="stat-card">
                    <i class="fas fa-boxes fa-2x text-primary mb-2"></i>
                    <span class="stat-number">${products.length}</span>
                    <div class="stat-label">إجمالي المنتجات</div>
                </div>
            </div>
            <div class="col-xl-2 col-md-4 mb-3">
                <div class="stat-card">
                    <i class="fas fa-exclamation-triangle fa-2x text-danger mb-2"></i>
                    <span class="stat-number">${lowStockProducts.length}</span>
                    <div class="stat-label">منتجات منخفضة</div>
                </div>
            </div>
            <div class="col-xl-2 col-md-4 mb-3">
                <div class="stat-card">
                    <i class="fas fa-truck-loading fa-2x text-success mb-2"></i>
                    <span class="stat-number">${0}</span>
                    <div class="stat-label">طلبات شراء</div>
                </div>
            </div>
            <div class="col-xl-2 col-md-4 mb-3">
                <div class="stat-card">
                    <i class="fas fa-exchange-alt fa-2x text-info mb-2"></i>
                    <span class="stat-number">${transactions.length}</span>
                    <div class="stat-label">حركة المخزون</div>
                </div>
            </div>
            <div class="col-xl-2 col-md-4 mb-3">
                <div class="stat-card">
                    <i class="fas fa-money-bill-wave fa-2x text-warning mb-2"></i>
                    <span class="stat-number">${Math.round(totalInventoryValue/1000)}K ر.س</span>
                    <div class="stat-label">قيمة المخزون</div>
                </div>
            </div>
            <div class="col-xl-2 col-md-4 mb-3">
                <div class="stat-card">
                    <i class="fas fa-chart-pie fa-2x text-secondary mb-2"></i>
                    <span class="stat-number">85%</span>
                    <div class="stat-label">معدل التداول</div>
                </div>
            </div>
        `;
    }
}

    // تحديث الرسم البياني للمبيعات
   updateSalesChart(transactions) {
    const chartContainer = document.getElementById('main-chart');
    if (!chartContainer) return;

    // تحليل البيانات الحقيقية للمبيعات
    const salesData = this.analyzeSalesData(transactions);
    
    // رسم بياني يعتمد على البيانات الحقيقية
    chartContainer.innerHTML = `
        <div class="chart-container">
            <div class="chart-bars">
                ${salesData.dailySales.map(day => `
                    <div class="chart-bar" style="height: ${day.percentage}%" title="${day.day}: ${day.amount.toLocaleString()} ر.س">
                        <span class="bar-label">${day.day}</span>
                    </div>
                `).join('')}
            </div>
            <div class="chart-legend">
                <div class="legend-item">
                    <span class="legend-color" style="background-color: #4361ee"></span>
                    <span>المبيعات اليومية (ر.س)</span>
                </div>
                <div class="legend-item">
                    <small class="text-muted">إجمالي الأسبوع: ${salesData.totalWeeklySales.toLocaleString()} ر.س</small>
                </div>
            </div>
        </div>
    `;
}

    // تحديث الملخص السريع
   updateQuickSummary(type, transactions, products) {
    const quickSummary = document.getElementById('quick-summary');
    if (!quickSummary) return;

    if (type === 'sales') {
        const salesData = this.analyzeSalesData(transactions);
        const avgTransaction = salesData.totalWeeklySales / Math.max(salesData.totalTransactions, 1);
        
        quickSummary.innerHTML = `
            <div class="mb-3">
                <strong>أفضل يوم مبيعات:</strong>
                <div>${this.getBestSalesDay(salesData.dailySales)}</div>
            </div>
            <div class="mb-3">
                <strong>متوسط قيمة الفاتورة:</strong>
                <div>${Math.round(avgTransaction).toLocaleString()} ر.س</div>
            </div>
            <div class="mb-3">
                <strong>إجمالي المعاملات:</strong>
                <div>${salesData.totalTransactions} عملية</div>
            </div>
            <div class="mb-3">
                <strong>معدل التحويل:</strong>
                <div>${Math.min(100, Math.round(salesData.totalTransactions / products.length * 100))}%</div>
            </div>
        `;
    } else if (type === 'inventory') {
        const lowStockCount = products.filter(p => p.quantity < p.minQuantity).length;
        const totalValue = products.reduce((sum, p) => sum + (p.quantity * p.purchasePrice), 0);
        
        quickSummary.innerHTML = `
            <div class="mb-3">
                <strong>المنتجات المنخفضة:</strong>
                <div>${lowStockCount} منتج</div>
            </div>
            <div class="mb-3">
                <strong>قيمة المخزون الكلي:</strong>
                <div>${Math.round(totalValue).toLocaleString()} ر.س</div>
            </div>
            <div class="mb-3">
                <strong>متوسط سعر المنتج:</strong>
                <div>${products.length > 0 ? Math.round(totalValue / products.length) : 0} ر.س</div>
            </div>
        `;
    }
}

    // تحديث أفضل الأداء
   updateTopPerformers(type, transactions, products) {
    const topPerformers = document.getElementById('top-performers');
    if (!topPerformers) return;

    if (type === 'sales') {
        // تحليل أفضل المنتجات مبيعاً من البيانات الحقيقية
        const productSales = this.analyzeProductPerformance(transactions, products);
        
        let html = '';
        productSales.slice(0, 4).forEach(product => {
            html += `
                <div class="d-flex justify-content-between align-items-center border-bottom pb-2 mb-2">
                    <div>
                        <small class="fw-bold">${product.name}</small>
                        <br>
                        <small class="text-muted">${product.salesCount} مبيعاً</small>
                    </div>
                    <span class="badge bg-success">${product.totalSales.toLocaleString()} ر.س</span>
                </div>
            `;
        });
        
        topPerformers.innerHTML = html;
    } else if (type === 'inventory') {
        // أفضل المنتجات أداءً في المخزون
        const inventoryPerformance = this.analyzeInventoryPerformance(products);
        
        let html = '';
        inventoryPerformance.slice(0, 4).forEach(product => {
            const badgeClass = product.stockLevel === 'low' ? 'bg-warning' : 
                             product.stockLevel === 'critical' ? 'bg-danger' : 'bg-success';
            
            html += `
                <div class="d-flex justify-content-between align-items-center border-bottom pb-2 mb-2">
                    <div>
                        <small class="fw-bold">${product.name}</small>
                        <br>
                        <small class="text-muted">${product.stockLevel === 'critical' ? 'مخزون حرج' : 
                                                  product.stockLevel === 'low' ? 'مخزون منخفض' : 'مخزون جيد'}</small>
                    </div>
                    <span class="badge ${badgeClass}">${product.quantity} وحدة</span>
                </div>
            `;
        });
        
        topPerformers.innerHTML = html;
    }
}

    // تحديث جدول البيانات
   updateSalesTable() {
    const tableBody = document.getElementById('report-table-body');
    const tableHeaders = document.getElementById('report-table-headers');
    
    if (tableHeaders) {
        tableHeaders.innerHTML = `
            <th>التاريخ</th>
            <th>رقم العملية</th>
            <th>العميل</th>
            <th>المنتجات</th>
            <th>المبلغ</th>
            <th>الحالة</th>
        `;
    }
    
    if (tableBody) {
        const transactions = this.initializeTransactions();
        const salesTransactions = transactions
            .filter(t => t.type === 'sale')
            .slice(0, 10); // عرض آخر 10 عملية بيع
        
        if (salesTransactions.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center py-4">
                        <i class="fas fa-shopping-cart fa-2x text-muted mb-3"></i>
                        <p class="text-muted">لا توجد عمليات بيع مسجلة بعد</p>
                    </td>
                </tr>
            `;
            return;
        }

        let html = '';
        salesTransactions.forEach(transaction => {
            const statusBadge = transaction.status === 'completed' ? 
                '<span class="badge bg-success">مكتمل</span>' : 
                '<span class="badge bg-warning">قيد الانتظار</span>';
            
            const productCount = transaction.items ? transaction.items.length : 0;
            
            html += `
                <tr>
                    <td>${this.formatDate(transaction.date)}</td>
                    <td>
                        <span class="badge bg-light text-dark">${transaction.id}</span>
                    </td>
                    <td>${transaction.party}</td>
                    <td>${productCount} منتج</td>
                    <td>
                        <span class="fw-bold text-success">${transaction.amount.toLocaleString()} ر.س</span>
                    </td>
                    <td>${statusBadge}</td>
                </tr>
            `;
        });
        
        tableBody.innerHTML = html;
    }
}

    // الحصول على تاريخ اليوم
    getTodayDate() {
        return new Date().toISOString().split('T')[0];
    }

    // تغيير نوع التقرير
    changeReportType() {
        const reportType = document.getElementById('report-type').value;

        switch (reportType) {
            case 'sales':
                this.generateSalesReport();
                break;
            case 'inventory':
                this.generateInventoryReport();
                break;
            case 'financial':
                this.generateFinancialReport();
                break;
            case 'customers':
                this.generateCustomersReport();
                break;
            case 'products':
                this.generateProductsReport();
                break;
        }
    }

    // تغيير الفترة الزمنية
    changeReportPeriod() {
        const period = document.getElementById('report-period').value;
        const today = new Date();
        const dateFrom = document.getElementById('date-from');
        const dateTo = document.getElementById('date-to');

        let fromDate, toDate;

        switch (period) {
            case 'today':
                fromDate = today.toISOString().split('T')[0];
                toDate = fromDate;
                break;
            case 'yesterday':
                const yesterday = new Date(today);
                yesterday.setDate(yesterday.getDate() - 1);
                fromDate = yesterday.toISOString().split('T')[0];
                toDate = fromDate;
                break;
            case 'week':
                const weekStart = new Date(today);
                weekStart.setDate(today.getDate() - today.getDay());
                fromDate = weekStart.toISOString().split('T')[0];
                toDate = today.toISOString().split('T')[0];
                break;
            case 'month':
                fromDate = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
                toDate = today.toISOString().split('T')[0];
                break;
            case 'custom':
                // يبقى التاريخ كما هو للتحكم اليدوي
                return;
        }

        if (dateFrom) dateFrom.value = fromDate;
        if (dateTo) dateTo.value = toDate;
    }

    // توليد التقرير
    generateReport() {
        const reportType = document.getElementById('report-type').value;
        this.changeReportType();
        this.showAlert('نجاح', 'تم توليد التقرير بنجاح', 'success');
    }

    // وظائف التقارير الأخرى
    generateInventoryReport() {
        this.updateReportTitle('تقرير المخزون');
        this.updateReportSummary('inventory');
        this.updateQuickSummary('inventory');
        this.updateTopPerformers('inventory');
        // سيتم تحديث الجدول والرسم البياني بالمثل
    }

    generateFinancialReport() {
        this.updateReportTitle('تقرير الأداء المالي');
        this.showAlert('معلومة', 'جاري تحميل التقرير المالي...', 'info');
    }

    generateCustomersReport() {
        this.updateReportTitle('تقرير تحليل العملاء');
        this.showAlert('معلومة', 'جاري تحميل تقرير العملاء...', 'info');
    }

    generateProductsReport() {
        this.updateReportTitle('تقرير أداء المنتجات');
        this.showAlert('معلومة', 'جاري تحميل تقرير المنتجات...', 'info');
    }

    generateCustomReport() {
        this.showAlert('معلومة', 'سيتم فتح نافذة إنشاء تقرير مخصص', 'info');
    }

    exportAllReports() {
        this.showAlert('معلومة', 'سيتم تصدير جميع التقارير إلى ملف PDF', 'info');
    }

    exportReportData() {
        this.showAlert('نجاح', 'تم تصدير بيانات التقرير إلى ملف Excel', 'success');
    }

    // وظائف بطاقات التقارير السريعة
    showSalesReport() {
        document.getElementById('report-type').value = 'sales';
        this.generateSalesReport();
    }

    showInventoryReport() {
        document.getElementById('report-type').value = 'inventory';
        this.generateInventoryReport();
    }

    showFinancialReport() {
        document.getElementById('report-type').value = 'financial';
        this.generateFinancialReport();
    }

    showCustomersReport() {
        document.getElementById('report-type').value = 'customers';
        this.generateCustomersReport();
    }

    showProductsReport() {
        document.getElementById('report-type').value = 'products';
        this.generateProductsReport();
    }

    showSuppliersReport() {
        this.showAlert('معلومة', 'جاري تحميل تقرير الموردين...', 'info');
    }

    // دالة تحميل بيانات العمليات
   loadTransactionsData() {
    // استخدام نظام التخزين الجديد
    const transactions = this.initializeTransactions();
    this.displayTransactions(transactions);
    this.updateTransactionsStatistics(transactions);
    this.loadTransactionsCharts(transactions);
    this.loadRecentTransactions(transactions);
}

    // إنشاء بيانات نموذجية للعمليات
    generateSampleTransactions() {
        return [
            {
                id: 'TXN-2024-001',
                date: '2024-01-15 14:30:25',
                type: 'sale',
                party: 'أحمد محمد',
                amount: 2500,
                quantity: 2,
                paymentMethod: 'نقدي',
                status: 'completed',
                user: 'مدير النظام',
                items: [
                    { name: 'جهاز كمبيوتر محمول', quantity: 1, price: 2000 },
                    { name: 'ماوس لاسلكي', quantity: 1, price: 500 }
                ],
                notes: 'بيع مباشر - بدون خصم'
            },
            {
                id: 'TXN-2024-002',
                date: '2024-01-15 13:15:10',
                type: 'purchase',
                party: 'شركة التقنية المتقدمة',
                amount: -15000,
                quantity: 10,
                paymentMethod: 'تحويل بنكي',
                status: 'completed',
                user: 'مدير النظام',
                items: [
                    { name: 'هواتف ذكية', quantity: 10, price: 1500 }
                ],
                notes: 'شراء بضاعة جديدة'
            },
            {
                id: 'TXN-2024-003',
                date: '2024-01-15 12:00:05',
                type: 'sale',
                party: 'شركة الأجهزة الذكية',
                amount: 18000,
                quantity: 5,
                paymentMethod: 'بطاقة ائتمان',
                status: 'completed',
                user: 'موظف المبيعات',
                items: [
                    { name: 'تابلت', quantity: 5, price: 3600 }
                ],
                notes: 'بيع بالجملة - خصم 10%'
            },
            {
                id: 'TXN-2024-004',
                date: '2024-01-15 11:45:30',
                type: 'return',
                party: 'فاطمة عبدالله',
                amount: -800,
                quantity: 1,
                paymentMethod: 'نقدي',
                status: 'completed',
                user: 'مدير النظام',
                items: [
                    { name: 'سماعات رأس', quantity: 1, price: 800 }
                ],
                notes: 'إرجاع منتج - عيب في التصنيع'
            },
            {
                id: 'TXN-2024-005',
                date: '2024-01-15 10:20:15',
                type: 'adjustment',
                party: 'جرد مخزون',
                amount: 0,
                quantity: 25,
                paymentMethod: '-',
                status: 'completed',
                user: 'مدير المخزون',
                items: [
                    { name: 'أقلام حبر', quantity: 25, price: 0 }
                ],
                notes: 'تعديل كمية المخزون بعد الجرد'
            },
            {
                id: 'TXN-2024-006',
                date: '2024-01-14 16:40:20',
                type: 'sale',
                party: 'خالد سعيد',
                amount: 3200,
                quantity: 3,
                paymentMethod: 'نقدي',
                status: 'completed',
                user: 'موظف المبيعات',
                items: [
                    { name: 'طابعة ليزر', quantity: 1, price: 900 },
                    { name: 'حبر طابعة', quantity: 2, price: 1150 }
                ],
                notes: 'بيع عادي'
            },
            {
                id: 'TXN-2024-007',
                date: '2024-01-14 15:10:05',
                type: 'purchase',
                party: 'شركة القرطاسية المتحدة',
                amount: -5000,
                quantity: 200,
                paymentMethod: 'شيك',
                status: 'pending',
                user: 'مدير النظام',
                items: [
                    { name: 'مستلزمات قرطاسية', quantity: 200, price: 25 }
                ],
                notes: 'طلب شراء - بانتظار الاستلام'
            },
            {
                id: 'TXN-2024-008',
                date: '2024-01-14 14:25:40',
                type: 'sale',
                party: 'نورة الرشيد',
                amount: 1500,
                quantity: 1,
                paymentMethod: 'بطاقة ائتمان',
                status: 'cancelled',
                user: 'موظف المبيعات',
                items: [
                    { name: 'هاتف ذكي', quantity: 1, price: 1500 }
                ],
                notes: 'تم الإلغاء من قبل العميل'
            },
            {
                id: 'TXN-2024-009',
                date: '2024-01-14 13:05:55',
                type: 'return',
                party: 'أحمد محمد',
                amount: -500,
                quantity: 1,
                paymentMethod: 'نقدي',
                status: 'completed',
                user: 'مدير النظام',
                items: [
                    { name: 'ماوس لاسلكي', quantity: 1, price: 500 }
                ],
                notes: 'إرجاع - تغيير اللون'
            },
            {
                id: 'TXN-2024-010',
                date: '2024-01-14 11:30:10',
                type: 'sale',
                party: 'شركة التقنية المتطورة',
                amount: 25000,
                quantity: 8,
                paymentMethod: 'تحويل بنكي',
                status: 'completed',
                user: 'مدير المبيعات',
                items: [
                    { name: 'أجهزة كمبيوتر', quantity: 8, price: 3125 }
                ],
                notes: 'بيع شركة - خصم 15%'
            }
        ];
    }

    // عرض العمليات في الجدول
    displayTransactions(transactions) {
        const tbody = document.getElementById('transactions-table');

        if (transactions.length === 0) {
            tbody.innerHTML = `
            <tr>
                <td colspan="10" class="text-center py-4">
                    <i class="fas fa-exchange-alt fa-3x text-muted mb-3"></i>
                    <p class="text-muted">لا توجد عمليات مسجلة</p>
                </td>
            </tr>
        `;
            return;
        }

        let html = '';
        transactions.forEach(transaction => {
            const typeBadge = this.getTransactionTypeBadge(transaction.type);
            const statusBadge = this.getTransactionStatusBadge(transaction.status);
            const amountClass = transaction.amount >= 0 ? 'text-success' : 'text-danger';
            const amountSign = transaction.amount >= 0 ? '+' : '';

            html += `
            <tr>
                <td>
                    <span class="badge bg-light text-dark">${transaction.id}</span>
                </td>
                <td>
                    <small class="text-muted">${this.formatDateTime(transaction.date)}</small>
                </td>
                <td>${typeBadge}</td>
                <td>
                    <strong>${transaction.party}</strong>
                    ${transaction.notes ? `<br><small class="text-muted">${transaction.notes}</small>` : ''}
                </td>
                <td>
                    <span class="fw-bold ${amountClass}">
                        ${amountSign}${Math.abs(transaction.amount).toLocaleString()} ر.س
                    </span>
                </td>
                <td>
                    <span class="fw-bold">${transaction.quantity}</span>
                </td>
                <td>
                    <span class="badge bg-secondary">${transaction.paymentMethod}</span>
                </td>
                <td>${statusBadge}</td>
                <td>
                    <small class="text-muted">${transaction.user}</small>
                </td>
                <td>
                    <div class="btn-group btn-group-sm">
                        <button class="btn btn-outline-primary" onclick="app.viewTransactionDetails('${transaction.id}')" 
                                title="التفاصيل">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-outline-info" onclick="app.printTransaction('${transaction.id}')" 
                                title="طباعة">
                            <i class="fas fa-print"></i>
                        </button>
                        ${transaction.type === 'sale' && transaction.status === 'completed' ? `
                        <button class="btn btn-outline-warning" onclick="app.returnTransaction('${transaction.id}')" 
                                title="إرجاع">
                            <i class="fas fa-undo"></i>
                        </button>
                        ` : ''}
                        ${transaction.status === 'pending' ? `
                        <button class="btn btn-outline-success" onclick="app.approveTransaction('${transaction.id}')" 
                                title="موافقة">
                            <i class="fas fa-check"></i>
                        </button>
                        <button class="btn btn-outline-danger" onclick="app.cancelTransaction('${transaction.id}')" 
                                title="إلغاء">
                            <i class="fas fa-times"></i>
                        </button>
                        ` : ''}
                    </div>
                </td>
            </tr>
        `;
        });

        tbody.innerHTML = html;
    }

    // بادجة نوع العملية
    getTransactionTypeBadge(type) {
        const types = {
            'sale': { class: 'bg-success', text: 'بيع', icon: 'fas fa-shopping-cart' },
            'purchase': { class: 'bg-info', text: 'شراء', icon: 'fas fa-truck-loading' },
            'return': { class: 'bg-warning', text: 'إرجاع', icon: 'fas fa-undo' },
            'adjustment': { class: 'bg-secondary', text: 'تعديل', icon: 'fas fa-cogs' }
        };

        const typeInfo = types[type] || types['sale'];
        return `<span class="badge ${typeInfo.class}"><i class="${typeInfo.icon} me-1"></i>${typeInfo.text}</span>`;
    }

    // بادجة حالة العملية
    getTransactionStatusBadge(status) {
        const statuses = {
            'completed': { class: 'bg-success', text: 'مكتمل', icon: 'fas fa-check' },
            'pending': { class: 'bg-warning', text: 'قيد الانتظار', icon: 'fas fa-clock' },
            'cancelled': { class: 'bg-danger', text: 'ملغي', icon: 'fas fa-times' }
        };

        const statusInfo = statuses[status] || statuses['pending'];
        return `<span class="badge ${statusInfo.class}"><i class="${statusInfo.icon} me-1"></i>${statusInfo.text}</span>`;
    }

    // تحديث إحصائيات العمليات
    updateTransactionsStatistics(transactions) {
        const totalTransactions = transactions.length;
        const totalSales = transactions
            .filter(t => t.type === 'sale' && t.status === 'completed')
            .reduce((sum, t) => sum + t.amount, 0);
        const totalPurchases = Math.abs(transactions
            .filter(t => t.type === 'purchase' && t.status === 'completed')
            .reduce((sum, t) => sum + t.amount, 0));
        const totalReturns = Math.abs(transactions
            .filter(t => t.type === 'return' && t.status === 'completed')
            .reduce((sum, t) => sum + t.amount, 0));
        const netIncome = totalSales - totalPurchases - totalReturns;

        const today = new Date().toISOString().split('T')[0];
        const todayTransactions = transactions.filter(t => t.date.startsWith(today)).length;

        document.getElementById('total-transactions').textContent = totalTransactions;
        document.getElementById('total-sales').textContent = totalSales.toLocaleString() + ' ر.س';
        document.getElementById('total-purchases').textContent = totalPurchases.toLocaleString() + ' ر.س';
        document.getElementById('total-returns').textContent = totalReturns.toLocaleString() + ' ر.س';
        document.getElementById('net-income').textContent = netIncome.toLocaleString() + ' ر.س';
        document.getElementById('today-transactions').textContent = todayTransactions;

        document.getElementById('transactions-count-badge').textContent = `${totalTransactions} عملية`;
        document.getElementById('transactions-total-badge').textContent = netIncome.toLocaleString() + ' ر.س';
    }

    // تنسيق التاريخ والوقت
    formatDateTime(dateTimeString) {
        const date = new Date(dateTimeString);
        return date.toLocaleString('ar-SA', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    // إعداد البحث في العمليات
    setupTransactionsSearch() {
        document.getElementById('search-transactions').addEventListener('input', (e) => {
            clearTimeout(this.transactionsSearchTimeout);
            this.transactionsSearchTimeout = setTimeout(() => {
                this.searchTransactions();
            }, 500);
        });
    }

    // البحث في العمليات
    searchTransactions() {
        const searchTerm = document.getElementById('search-transactions').value.toLowerCase();
        const allTransactions = this.generateSampleTransactions();

        const filteredTransactions = allTransactions.filter(transaction =>
            transaction.id.toLowerCase().includes(searchTerm) ||
            transaction.party.toLowerCase().includes(searchTerm) ||
            transaction.user.toLowerCase().includes(searchTerm) ||
            transaction.notes.toLowerCase().includes(searchTerm)
        );

        this.displayTransactions(filteredTransactions);
        this.updateTransactionsStatistics(filteredTransactions);
    }

    // تصفية العمليات
    filterTransactions() {
        const typeFilter = document.getElementById('type-filter').value;
        const statusFilter = document.getElementById('status-filter').value;
        const dateFrom = document.getElementById('date-from').value;
        const dateTo = document.getElementById('date-to').value;

        const allTransactions = this.generateSampleTransactions();

        let filteredTransactions = allTransactions;

        // تصفية حسب النوع
        if (typeFilter !== 'all') {
            filteredTransactions = filteredTransactions.filter(t => t.type === typeFilter);
        }

        // تصفية حسب الحالة
        if (statusFilter !== 'all') {
            filteredTransactions = filteredTransactions.filter(t => t.status === statusFilter);
        }

        // تصفية حسب التاريخ
        if (dateFrom) {
            filteredTransactions = filteredTransactions.filter(t => t.date >= dateFrom);
        }

        if (dateTo) {
            filteredTransactions = filteredTransactions.filter(t => t.date <= dateTo + ' 23:59:59');
        }

        this.displayTransactions(filteredTransactions);
        this.updateTransactionsStatistics(filteredTransactions);
    }

    // إعادة تعيين الفلاتر
    resetTransactionFilters() {
        document.getElementById('search-transactions').value = '';
        document.getElementById('type-filter').value = 'all';
        document.getElementById('status-filter').value = 'all';
        document.getElementById('date-from').value = '';
        document.getElementById('date-to').value = '';
        this.loadTransactionsData();
    }

    // تحميل الرسوم البيانية
    loadTransactionsCharts(transactions) {
        const typeChart = document.getElementById('transactions-type-chart');
        if (!typeChart) return;

        // محاكاة رسم بياني بسيط
        const typeCounts = {
            sale: transactions.filter(t => t.type === 'sale').length,
            purchase: transactions.filter(t => t.type === 'purchase').length,
            return: transactions.filter(t => t.type === 'return').length,
            adjustment: transactions.filter(t => t.type === 'adjustment').length
        };

        typeChart.innerHTML = `
        <div class="text-center">
            <div class="d-flex justify-content-around mb-3">
                <div class="text-success">
                    <i class="fas fa-shopping-cart me-1"></i>
                    مبيعات: ${typeCounts.sale}
                </div>
                <div class="text-info">
                    <i class="fas fa-truck-loading me-1"></i>
                    مشتريات: ${typeCounts.purchase}
                </div>
            </div>
            <div class="d-flex justify-content-around">
                <div class="text-warning">
                    <i class="fas fa-undo me-1"></i>
                    مرتجعات: ${typeCounts.return}
                </div>
                <div class="text-secondary">
                    <i class="fas fa-cogs me-1"></i>
                    تعديلات: ${typeCounts.adjustment}
                </div>
            </div>
        </div>
    `;
    }

    // تحميل آخر العمليات
    loadRecentTransactions(transactions) {
        const recentList = document.getElementById('recent-transactions-list');
        if (!recentList) return;

        const recentTransactions = transactions.slice(0, 5);

        let html = '';
        recentTransactions.forEach(transaction => {
            const amountClass = transaction.amount >= 0 ? 'text-success' : 'text-danger';
            const amountSign = transaction.amount >= 0 ? '+' : '';

            html += `
            <div class="d-flex justify-content-between align-items-center border-bottom pb-2 mb-2">
                <div>
                    <small class="fw-bold">${transaction.id}</small>
                    <br>
                    <small class="text-muted">${transaction.party}</small>
                </div>
                <div class="text-end">
                    <span class="fw-bold ${amountClass}">
                        ${amountSign}${Math.abs(transaction.amount).toLocaleString()} ر.س
                    </span>
                    <br>
                    <small class="text-muted">${this.formatDateTime(transaction.date)}</small>
                </div>
            </div>
        `;
        });

        recentList.innerHTML = html;
    }

    // عرض تفاصيل العملية
    viewTransactionDetails(transactionId) {
        const transaction = this.generateSampleTransactions().find(t => t.id === transactionId);
        if (!transaction) return;

        let itemsHTML = '';
        transaction.items.forEach(item => {
            itemsHTML += `
            <tr>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>${item.price.toLocaleString()} ر.س</td>
                <td>${(item.quantity * item.price).toLocaleString()} ر.س</td>
            </tr>
        `;
        });

        const modalHTML = `
        <div class="modal fade" id="transactionDetailsModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">تفاصيل العملية: ${transaction.id}</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="row mb-4">
                            <div class="col-md-6">
                                <strong>الطرف:</strong> ${transaction.party}<br>
                                <strong>التاريخ:</strong> ${this.formatDateTime(transaction.date)}<br>
                                <strong>المستخدم:</strong> ${transaction.user}
                            </div>
                            <div class="col-md-6">
                                <strong>نوع العملية:</strong> ${this.getTransactionTypeBadge(transaction.type)}<br>
                                <strong>الحالة:</strong> ${this.getTransactionStatusBadge(transaction.status)}<br>
                                <strong>طريقة الدفع:</strong> ${transaction.paymentMethod}
                            </div>
                        </div>
                        
                        <div class="table-responsive">
                            <table class="table table-bordered">
                                <thead>
                                    <tr>
                                        <th>المنتج</th>
                                        <th width="100">الكمية</th>
                                        <th width="120">السعر</th>
                                        <th width="120">المجموع</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${itemsHTML}
                                </tbody>
                                <tfoot>
                                    <tr>
                                        <td colspan="3" class="text-end fw-bold">المجموع:</td>
                                        <td class="fw-bold">${Math.abs(transaction.amount).toLocaleString()} ر.س</td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                        
                        ${transaction.notes ? `
                        <div class="mt-3">
                            <strong>ملاحظات:</strong>
                            <p class="text-muted">${transaction.notes}</p>
                        </div>
                        ` : ''}
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">إغلاق</button>
                        <button type="button" class="btn btn-primary" onclick="app.printTransaction('${transaction.id}')">
                            <i class="fas fa-print me-2"></i>طباعة
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

        if (!document.getElementById('transactionDetailsModal')) {
            document.body.insertAdjacentHTML('beforeend', modalHTML);
        }

        const modal = new bootstrap.Modal(document.getElementById('transactionDetailsModal'));
        modal.show();
    }

    // وظائف أخرى للعمليات
    printTransaction(transactionId) {
        this.showAlert('معلومة', `جاري طباعة العملية ${transactionId}`, 'info');
    }

    returnTransaction(transactionId) {
        if (confirm('هل تريد إنشاء عملية إرجاع لهذه العملية؟')) {
            this.showAlert('نجاح', 'تم إنشاء عملية إرجاع بنجاح', 'success');
        }
    }

   approveTransaction(transactionId) {
    if (confirm('هل تريد الموافقة على هذه العملية؟')) {
        if (this.updateTransactionStatus(transactionId, 'completed')) {
            this.showAlert('نجاح', 'تمت الموافقة على العملية بنجاح', 'success');
            this.loadTransactionsData();
        } else {
            this.showAlert('خطأ', 'فشل في تحديث حالة العملية', 'error');
        }
    }
}

   cancelTransaction(transactionId) {
    if (confirm('هل تريد إلغاء هذه العملية؟')) {
        if (this.updateTransactionStatus(transactionId, 'cancelled')) {
            this.showAlert('نجاح', 'تم إلغاء العملية بنجاح', 'success');
            this.loadTransactionsData();
        } else {
            this.showAlert('خطأ', 'فشل في إلغاء العملية', 'error');
        }
    }
}

    exportTransactions() {
        this.showAlert('معلومة', 'سيتم تصدير سجل العمليات إلى ملف Excel', 'info');
    }

    showTransactionFilters() {
        this.showAlert('معلومة', 'سيتم فتح نافذة التصفية المتقدمة', 'info');
    }

    // دالة تحميل بيانات الموردين
   loadSuppliersData() {
    // استخدام نظام التخزين الجديد
    const suppliers = this.initializeSuppliers();
    this.displaySuppliers(suppliers);
    this.updateSuppliersStatistics(suppliers);
    this.loadFeaturedSuppliers(suppliers);
}

    // إنشاء بيانات نموذجية للموردين
    generateSampleSuppliers() {
        return [
            {
                id: 1,
                name: 'شركة التقنية المتقدمة',
                contactPerson: 'أحمد العلي',
                email: 'ahmed@advanced-tech.com',
                phone: '+966501234567',
                address: 'الرياض - حي العليا، شارع الملك فهد',
                type: 'local',
                status: 'active',
                productCount: 45,
                totalOrders: 89,
                totalPurchases: 1250000,
                lastOrder: '2024-01-15',
                rating: 4.8,
                paymentTerms: 'شهرين',
                deliveryTime: '3-5 أيام',
                notes: 'مورد موثوق - دفع بموجب فاتورة'
            },
            {
                id: 2,
                name: 'شركة الأجهزة العالمية',
                contactPerson: 'محمد السديري',
                email: 'info@global-devices.com',
                phone: '+966112345678',
                address: 'جدة - حي الصفا، مركز التجارة',
                type: 'international',
                status: 'active',
                productCount: 120,
                totalOrders: 156,
                totalPurchases: 2850000,
                lastOrder: '2024-01-14',
                rating: 4.5,
                paymentTerms: '30 يوم',
                deliveryTime: '7-10 أيام',
                notes: 'منتجات أصلية - شحن جوي'
            },
            {
                id: 3,
                name: 'مصنع الأثاث الحديث',
                contactPerson: 'خالد الرشيد',
                email: 'sales@modern-furniture.com',
                phone: '+966553456789',
                address: 'الدمام - الصناعية الأولى',
                type: 'local',
                status: 'active',
                productCount: 23,
                totalOrders: 34,
                totalPurchases: 450000,
                lastOrder: '2024-01-12',
                rating: 4.2,
                paymentTerms: 'أسبوعين',
                deliveryTime: '5-7 أيام',
                notes: 'تصنيع محلي - جودة عالية'
            },
            {
                id: 4,
                name: 'شركة القرطاسية المتحدة',
                contactPerson: 'فاطمة الناصر',
                email: 'contact@united-stationery.com',
                phone: '+966114567890',
                address: 'الرياض - حي النخيل',
                type: 'wholesale',
                status: 'active',
                productCount: 89,
                totalOrders: 67,
                totalPurchases: 320000,
                lastOrder: '2024-01-10',
                rating: 4.6,
                paymentTerms: 'شهر',
                deliveryTime: '2-3 أيام',
                notes: 'أسعار تنافسية - توصيل سريع'
            },
            {
                id: 5,
                name: 'شركة الأغذية الصحية',
                contactPerson: 'نورة القحطاني',
                email: 'nora@healthy-foods.com',
                phone: '+966566789012',
                address: 'الرياض - حي العزيزية',
                type: 'local',
                status: 'inactive',
                productCount: 34,
                totalOrders: 23,
                totalPurchases: 150000,
                lastOrder: '2023-12-20',
                rating: 3.8,
                paymentTerms: 'نقدي',
                deliveryTime: '1-2 أيام',
                notes: 'متوقف مؤقتاً للتجديد'
            },
            {
                id: 6,
                name: 'مورد الملابس العالمية',
                contactPerson: 'سعيد الحربي',
                email: 'saied@global-fashion.com',
                phone: '+966507890123',
                address: 'جدة - حي السلامة',
                type: 'international',
                status: 'suspended',
                productCount: 56,
                totalOrders: 45,
                totalPurchases: 680000,
                lastOrder: '2023-11-15',
                rating: 3.5,
                paymentTerms: '50% مقدمة',
                deliveryTime: '10-14 يوم',
                notes: 'موقوف - مشاكل في الجودة'
            },
            {
                id: 7,
                name: 'شركة المعدات الرياضية',
                contactPerson: 'عبدالله الشمري',
                email: 'abdullah@sports-equipment.com',
                phone: '+966118901234',
                address: 'الرياض - حي المروج',
                type: 'wholesale',
                status: 'active',
                productCount: 78,
                totalOrders: 56,
                totalPurchases: 890000,
                lastOrder: '2024-01-13',
                rating: 4.7,
                paymentTerms: '3 أسابيع',
                deliveryTime: '4-6 أيام',
                notes: 'منتجات أصلية - ضمان'
            }
        ];
    }

    // عرض الموردين في الجدول
    displaySuppliers(suppliers) {
        const tbody = document.getElementById('suppliers-table');

        if (suppliers.length === 0) {
            tbody.innerHTML = `
            <tr>
                <td colspan="10" class="text-center py-4">
                    <i class="fas fa-truck fa-3x text-muted mb-3"></i>
                    <p class="text-muted">لا توجد موردين مسجلين</p>
                    <button class="btn btn-primary mt-2" onclick="app.showAddSupplierForm()">
                        <i class="fas fa-truck-loading me-2"></i>إضافة أول مورد
                    </button>
                </td>
            </tr>
        `;
            return;
        }

        let html = '';
        suppliers.forEach(supplier => {
            const statusBadge = this.getSupplierStatusBadge(supplier.status);
            const typeBadge = this.getSupplierTypeBadge(supplier.type);
            const ratingStars = this.generateRatingStars(supplier.rating);

            html += `
            <tr>
                <td>
                    <span class="badge bg-light text-dark">#${supplier.id}</span>
                </td>
                <td>
                    <div class="d-flex align-items-center">
                        <div class="supplier-avatar bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-3" 
                             style="width: 40px; height: 40px;">
                            <i class="fas fa-truck"></i>
                        </div>
                        <div>
                            <strong>${supplier.name}</strong>
                            <br>
                            <small class="text-muted">${supplier.contactPerson}</small>
                            ${supplier.notes ? `<br><small class="text-muted">${supplier.notes}</small>` : ''}
                        </div>
                    </div>
                </td>
                <td>
                    <div>
                        <small class="d-block"><i class="fas fa-phone me-2 text-muted"></i>${supplier.phone}</small>
                        <small class="d-block"><i class="fas fa-envelope me-2 text-muted"></i>${supplier.email}</small>
                        <small class="d-block"><i class="fas fa-map-marker-alt me-2 text-muted"></i>${supplier.address}</small>
                    </div>
                </td>
                <td>${typeBadge}</td>
                <td>
                    <span class="fw-bold">${supplier.productCount}</span>
                    <br>
                    <small class="text-muted">منتج</small>
                </td>
                <td>
                    <span class="fw-bold text-success">${supplier.totalPurchases.toLocaleString()} ر.س</span>
                    <br>
                    <small class="text-muted">${supplier.totalOrders} طلب</small>
                </td>
                <td>
                    <small class="text-muted">${this.formatDate(supplier.lastOrder)}</small>
                </td>
                <td>
                    <div class="d-flex align-items-center">
                        ${ratingStars}
                        <small class="text-muted ms-1">(${supplier.rating})</small>
                    </div>
                </td>
                <td>${statusBadge}</td>
                <td>
                    <div class="btn-group btn-group-sm">
                        <button class="btn btn-outline-primary" onclick="app.editSupplier(${supplier.id})" 
                                title="تعديل">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-outline-info" onclick="app.viewSupplierDetails(${supplier.id})" 
                                title="التفاصيل">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-outline-success" onclick="app.viewSupplierOrders(${supplier.id})" 
                                title="الطلبات">
                            <i class="fas fa-shopping-cart"></i>
                        </button>
                        <button class="btn btn-outline-warning" onclick="app.contactSupplier(${supplier.id})" 
                                title="اتصال">
                            <i class="fas fa-phone"></i>
                        </button>
                        <button class="btn btn-outline-danger" onclick="app.deleteSupplier(${supplier.id})" 
                                title="حذف">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
        });

        tbody.innerHTML = html;
    }

    // إنشاء النجوم للتقييم
    generateRatingStars(rating) {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

        let stars = '';

        // نجوم كاملة
        for (let i = 0; i < fullStars; i++) {
            stars += '<i class="fas fa-star text-warning"></i>';
        }

        // نصف نجمة
        if (hasHalfStar) {
            stars += '<i class="fas fa-star-half-alt text-warning"></i>';
        }

        // نجوم فارغة
        for (let i = 0; i < emptyStars; i++) {
            stars += '<i class="far fa-star text-warning"></i>';
        }

        return stars;
    }

    // بادجة حالة المورد
    getSupplierStatusBadge(status) {
        const statuses = {
            'active': { class: 'bg-success', text: 'نشط', icon: 'fas fa-check' },
            'inactive': { class: 'bg-secondary', text: 'غير نشط', icon: 'fas fa-pause' },
            'suspended': { class: 'bg-danger', text: 'موقوف', icon: 'fas fa-ban' }
        };

        const statusInfo = statuses[status] || statuses['inactive'];
        return `<span class="badge ${statusInfo.class}"><i class="${statusInfo.icon} me-1"></i>${statusInfo.text}</span>`;
    }

    // بادجة نوع المورد
    getSupplierTypeBadge(type) {
        const types = {
            'local': { class: 'bg-primary', text: 'محلي', icon: 'fas fa-map-marker-alt' },
            'international': { class: 'bg-info', text: 'دولي', icon: 'fas fa-globe' },
            'wholesale': { class: 'bg-warning', text: 'جملة', icon: 'fas fa-boxes' }
        };

        const typeInfo = types[type] || types['local'];
        return `<span class="badge ${typeInfo.class}"><i class="${typeInfo.icon} me-1"></i>${typeInfo.text}</span>`;
    }

    // تحديث إحصائيات الموردين
    updateSuppliersStatistics(suppliers) {
        const totalSuppliers = suppliers.length;
        const activeSuppliers = suppliers.filter(s => s.status === 'active').length;
        const totalOrders = suppliers.reduce((sum, s) => sum + s.totalOrders, 0);
        const totalPurchases = suppliers.reduce((sum, s) => sum + s.totalPurchases, 0);

        document.getElementById('total-suppliers').textContent = totalSuppliers;
        document.getElementById('active-suppliers').textContent = activeSuppliers;
        document.getElementById('total-orders').textContent = totalOrders;
        document.getElementById('total-purchases').textContent = totalPurchases.toLocaleString() + ' ر.س';
        document.getElementById('suppliers-count-badge').textContent = `${totalSuppliers} مورد`;
    }

    // تحميل الموردين المميزين
    loadFeaturedSuppliers(suppliers) {
        const featuredSuppliers = suppliers
            .filter(s => s.status === 'active' && s.rating >= 4.5)
            .slice(0, 4);

        const container = document.getElementById('featured-suppliers');
        if (!container) return;

        if (featuredSuppliers.length === 0) {
            container.innerHTML = `
            <div class="col-12 text-center py-3">
                <p class="text-muted">لا توجد موردين مميزين حالياً</p>
            </div>
        `;
            return;
        }

        let html = '';
        featuredSuppliers.forEach(supplier => {
            html += `
            <div class="col-xl-3 col-lg-6 mb-3">
                <div class="card featured-supplier-card">
                    <div class="card-body text-center">
                        <div class="supplier-avatar-lg bg-primary text-white rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3" 
                             style="width: 60px; height: 60px;">
                            <i class="fas fa-truck fa-lg"></i>
                        </div>
                        <h6 class="card-title">${supplier.name}</h6>
                        <div class="mb-2">
                            ${this.generateRatingStars(supplier.rating)}
                        </div>
                        <p class="card-text text-muted small mb-2">${supplier.contactPerson}</p>
                        <p class="card-text text-success fw-bold mb-3">
                            ${supplier.totalPurchases.toLocaleString()} ر.س
                        </p>
                        <div class="d-grid gap-1">
                            <button class="btn btn-sm btn-outline-primary" onclick="app.contactSupplier(${supplier.id})">
                                <i class="fas fa-phone me-1"></i>اتصال
                            </button>
                            <button class="btn btn-sm btn-outline-success" onclick="app.viewSupplierDetails(${supplier.id})">
                                <i class="fas fa-eye me-1"></i>عرض
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        });

        container.innerHTML = html;
    }

    // إعداد البحث في الموردين
    setupSuppliersSearch() {
        document.getElementById('search-suppliers').addEventListener('input', (e) => {
            clearTimeout(this.suppliersSearchTimeout);
            this.suppliersSearchTimeout = setTimeout(() => {
                this.searchSuppliers();
            }, 500);
        });
    }

    // البحث في الموردين
    searchSuppliers() {
        const searchTerm = document.getElementById('search-suppliers').value.toLowerCase();
        const allSuppliers = this.generateSampleSuppliers();

        const filteredSuppliers = allSuppliers.filter(supplier =>
            supplier.name.toLowerCase().includes(searchTerm) ||
            supplier.contactPerson.toLowerCase().includes(searchTerm) ||
            supplier.email.toLowerCase().includes(searchTerm) ||
            supplier.phone.includes(searchTerm)
        );

        this.displaySuppliers(filteredSuppliers);
        this.updateSuppliersStatistics(filteredSuppliers);
    }

    // تصفية الموردين
    filterSuppliers() {
        const typeFilter = document.getElementById('supplier-type-filter').value;
        const statusFilter = document.getElementById('supplier-status-filter').value;
        const allSuppliers = this.generateSampleSuppliers();

        let filteredSuppliers = allSuppliers;

        // تصفية حسب النوع
        if (typeFilter !== 'all') {
            filteredSuppliers = filteredSuppliers.filter(s => s.type === typeFilter);
        }

        // تصفية حسب الحالة
        if (statusFilter !== 'all') {
            filteredSuppliers = filteredSuppliers.filter(s => s.status === statusFilter);
        }

        this.displaySuppliers(filteredSuppliers);
        this.updateSuppliersStatistics(filteredSuppliers);
    }

    // إعادة تعيين الفلاتر
    resetSupplierFilters() {
        document.getElementById('search-suppliers').value = '';
        document.getElementById('supplier-type-filter').value = 'all';
        document.getElementById('supplier-status-filter').value = 'all';
        this.loadSuppliersData();
    }

    // عرض نموذج إضافة مورد
    showAddSupplierForm() {
        const modalHTML = `
        <div class="modal fade" id="supplierModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">🚚 إضافة مورد جديد</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <form id="supplierForm">
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="mb-3">
                                        <label class="form-label">اسم المورد *</label>
                                        <input type="text" class="form-control" name="name" required 
                                               placeholder="أدخل اسم المورد...">
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="mb-3">
                                        <label class="form-label">اسم المسؤول *</label>
                                        <input type="text" class="form-control" name="contactPerson" required 
                                               placeholder="أدخل اسم المسؤول...">
                                    </div>
                                </div>
                            </div>
                            
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="mb-3">
                                        <label class="form-label">البريد الإلكتروني *</label>
                                        <input type="email" class="form-control" name="email" required 
                                               placeholder="example@company.com">
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="mb-3">
                                        <label class="form-label">رقم الهاتف *</label>
                                        <input type="tel" class="form-control" name="phone" required 
                                               placeholder="+966501234567">
                                    </div>
                                </div>
                            </div>
                            
                            <div class="mb-3">
                                <label class="form-label">العنوان *</label>
                                <textarea class="form-control" name="address" rows="2" required 
                                          placeholder="أدخل العنوان الكامل..."></textarea>
                            </div>
                            
                            <div class="row">
                                <div class="col-md-4">
                                    <div class="mb-3">
                                        <label class="form-label">نوع المورد</label>
                                        <select class="form-select" name="type" required>
                                            <option value="local">محلي</option>
                                            <option value="international">دولي</option>
                                            <option value="wholesale">جملة</option>
                                        </select>
                                    </div>
                                </div>
                                <div class="col-md-4">
                                    <div class="mb-3">
                                        <label class="form-label">شروط الدفع</label>
                                        <select class="form-select" name="paymentTerms">
                                            <option value="نقدي">نقدي</option>
                                            <option value="أسبوعين">أسبوعين</option>
                                            <option value="شهر">شهر</option>
                                            <option value="شهرين">شهرين</option>
                                        </select>
                                    </div>
                                </div>
                                <div class="col-md-4">
                                    <div class="mb-3">
                                        <label class="form-label">وقت التوصيل</label>
                                        <input type="text" class="form-control" name="deliveryTime" 
                                               placeholder="مثال: 3-5 أيام">
                                    </div>
                                </div>
                            </div>
                            
                            <div class="mb-3">
                                <label class="form-label">ملاحظات</label>
                                <textarea class="form-control" name="notes" rows="3" 
                                          placeholder="أي ملاحظات إضافية عن المورد..."></textarea>
                            </div>
                            
                            <div class="mb-3">
                                <div class="form-check form-switch">
                                    <input class="form-check-input" type="checkbox" name="status" id="supplierStatus" checked>
                                    <label class="form-check-label" for="supplierStatus">
                                        المورد نشط
                                    </label>
                                </div>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">إلغاء</button>
                        <button type="button" class="btn btn-primary" onclick="app.saveSupplier()">حفظ المورد</button>
                    </div>
                </div>
            </div>
        </div>
    `;

        if (!document.getElementById('supplierModal')) {
            document.body.insertAdjacentHTML('beforeend', modalHTML);
        }

        const modal = new bootstrap.Modal(document.getElementById('supplierModal'));
        modal.show();
    }

    // حفظ المورد
    saveSupplier() {
        const form = document.getElementById('supplierForm');
        const formData = new FormData(form);

        // التحقق من البيانات
        const name = formData.get('name').trim();
        const email = formData.get('email').trim();

        if (!name || !email) {
            this.showAlert('خطأ', 'يرجى ملء جميع الحقول المطلوبة', 'error');
            return;
        }

        // محاكاة حفظ المورد
        this.showAlert('نجاح', 'تم حفظ المورد بنجاح', 'success');

        // إغلاق المودال
        const modal = bootstrap.Modal.getInstance(document.getElementById('supplierModal'));
        modal.hide();

        // إعادة تحميل البيانات
        this.loadSuppliersData();
    }

    // الوظائف الأخرى للموردين
    editSupplier(supplierId) {
        this.showAlert('معلومة', `سيتم فتح تعديل المورد رقم ${supplierId}`, 'info');
    }

    viewSupplierDetails(supplierId) {
        this.showAlert('معلومة', `سيتم عرض تفاصيل المورد رقم ${supplierId}`, 'info');
    }

    viewSupplierOrders(supplierId) {
        this.showAlert('معلومة', `سيتم عرض طلبات المورد رقم ${supplierId}`, 'info');
    }

    contactSupplier(supplierId) {
        const supplier = this.generateSampleSuppliers().find(s => s.id === supplierId);
        if (supplier) {
            this.showAlert('اتصال', `جاري الاتصال بـ ${supplier.contactPerson} - ${supplier.phone}`, 'info');
        }
    }

    deleteSupplier(supplierId) {
    if (confirm('هل أنت متأكد من حذف هذا المورد؟ سيتم فقدان جميع البيانات المرتبطة به.')) {
        if (this.deleteSupplierFromStorage(supplierId)) {
            this.showAlert('نجاح', 'تم حذف المورد بنجاح', 'success');
            this.loadSuppliersData();
        } else {
            this.showAlert('خطأ', 'فشل في حذف المورد', 'error');
        }
    }
}

    exportSuppliers() {
        this.showAlert('معلومة', 'سيتم تصدير بيانات الموردين إلى ملف Excel', 'info');
    }

    // دالة تحميل بيانات الفئات
  loadCategoriesData() {
    // استخدام نظام التخزين الجديد
    const categories = this.initializeCategories();
    this.displayCategories(categories);
    this.updateCategoriesStatistics(categories);
}

    // إنشاء بيانات نموذجية للفئات
    generateSampleCategories() {
        return [
            {
                id: 1,
                name: 'إلكترونيات',
                description: 'الأجهزة الإلكترونية والكهربائية',
                productCount: 45,
                sales: 125000,
                status: 'active',
                color: '#4361ee',
                icon: 'fas fa-laptop',
                createdAt: '2024-01-01'
            },
            {
                id: 2,
                name: 'أدوات مكتبية',
                description: 'مستلزمات القرطاسية والمكتب',
                productCount: 89,
                sales: 45000,
                status: 'active',
                color: '#7209b7',
                icon: 'fas fa-pencil-alt',
                createdAt: '2024-01-02'
            },
            {
                id: 3,
                name: 'أثاث',
                description: 'أثاث المكاتب والمنزل',
                productCount: 23,
                sales: 78000,
                status: 'active',
                color: '#f9c74f',
                icon: 'fas fa-chair',
                createdAt: '2024-01-03'
            },
            {
                id: 4,
                name: 'ملابس',
                description: 'ملابس رجالية ونسائية',
                productCount: 67,
                sales: 92000,
                status: 'active',
                color: '#e63946',
                icon: 'fas fa-tshirt',
                createdAt: '2024-01-04'
            },
            {
                id: 5,
                name: 'أغذية',
                description: 'منتجات غذائية ومعلبات',
                productCount: 34,
                sales: 56000,
                status: 'inactive',
                color: '#4cc9f0',
                icon: 'fas fa-utensils',
                createdAt: '2024-01-05'
            },
            {
                id: 6,
                name: 'رياضة',
                description: 'مستلزمات رياضية',
                productCount: 28,
                sales: 32000,
                status: 'active',
                color: '#2a9d8f',
                icon: 'fas fa-running',
                createdAt: '2024-01-06'
            }
        ];
    }

    // عرض الفئات في الجدول
    displayCategories(categories) {
        const tbody = document.getElementById('categories-table');

        if (categories.length === 0) {
            tbody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center py-4">
                    <i class="fas fa-tags fa-3x text-muted mb-3"></i>
                    <p class="text-muted">لا توجد فئات مسجلة</p>
                    <button class="btn btn-primary mt-2" onclick="app.showAddCategoryForm()">
                        <i class="fas fa-plus me-2"></i>إضافة أول فئة
                    </button>
                </td>
            </tr>
        `;
            return;
        }

        let html = '';
        categories.forEach(category => {
            const statusBadge = category.status === 'active' ?
                '<span class="badge bg-success">نشط</span>' :
                '<span class="badge bg-secondary">غير نشط</span>';

            html += `
            <tr>
                <td>
                    <span class="badge bg-light text-dark">#${category.id}</span>
                </td>
                <td>
                    <div class="d-flex align-items-center">
                        <div class="category-icon me-3" style="color: ${category.color};">
                            <i class="${category.icon} fa-lg"></i>
                        </div>
                        <div>
                            <strong>${category.name}</strong>
                            <br>
                            <small class="text-muted">${category.description}</small>
                        </div>
                    </div>
                </td>
                <td>
                    <span class="fw-bold">${category.productCount}</span>
                    <br>
                    <small class="text-muted">منتج</small>
                </td>
                <td>
                    <span class="fw-bold text-success">${category.sales.toLocaleString()} ر.س</span>
                </td>
                <td>${statusBadge}</td>
                <td>
                    <div class="d-flex align-items-center">
                        <div class="color-preview me-2" 
                             style="width: 20px; height: 20px; background: ${category.color}; border-radius: 4px;"></div>
                        <small class="text-muted">${category.color}</small>
                    </div>
                </td>
                <td>
                    <div class="btn-group btn-group-sm">
                        <button class="btn btn-outline-primary" onclick="app.editCategory(${category.id})" 
                                title="تعديل">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-outline-info" onclick="app.viewCategoryProducts(${category.id})" 
                                title="عرض المنتجات">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-outline-success" onclick="app.viewCategoryStats(${category.id})" 
                                title="الإحصائيات">
                            <i class="fas fa-chart-bar"></i>
                        </button>
                        <button class="btn btn-outline-danger" onclick="app.deleteCategory(${category.id})" 
                                title="حذف">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
        });

        tbody.innerHTML = html;
    }

    // تحديث إحصائيات الفئات
    updateCategoriesStatistics(categories) {
        const totalCategories = categories.length;
        const totalProducts = categories.reduce((sum, cat) => sum + cat.productCount, 0);
        const activeCategories = categories.filter(cat => cat.status === 'active').length;
        const topCategory = categories.length > 0 ?
            categories.reduce((max, cat) => cat.sales > max.sales ? cat : max).name :
            '-';

        document.getElementById('total-categories').textContent = totalCategories;
        document.getElementById('total-products-in-categories').textContent = totalProducts;
        document.getElementById('active-categories').textContent = activeCategories;
        document.getElementById('top-category').textContent = topCategory;
        document.getElementById('categories-count-badge').textContent = `${totalCategories} فئة`;
    }

    // إعداد البحث في الفئات
    setupCategoriesSearch() {
        document.getElementById('search-categories').addEventListener('input', (e) => {
            clearTimeout(this.categoriesSearchTimeout);
            this.categoriesSearchTimeout = setTimeout(() => {
                this.searchCategories();
            }, 500);
        });
    }

    // البحث في الفئات
    searchCategories() {
        const searchTerm = document.getElementById('search-categories').value.toLowerCase();
        const allCategories = this.generateSampleCategories();

        const filteredCategories = allCategories.filter(category =>
            category.name.toLowerCase().includes(searchTerm) ||
            category.description.toLowerCase().includes(searchTerm)
        );

        this.displayCategories(filteredCategories);
        this.updateCategoriesStatistics(filteredCategories);
    }

    // تصفية الفئات
    filterCategories() {
        const statusFilter = document.getElementById('status-filter').value;
        const allCategories = this.generateSampleCategories();

        let filteredCategories = allCategories;

        if (statusFilter !== 'all') {
            filteredCategories = filteredCategories.filter(cat => cat.status === statusFilter);
        }

        this.displayCategories(filteredCategories);
        this.updateCategoriesStatistics(filteredCategories);
    }

    // إعادة تعيين الفلاتر
    resetCategoryFilters() {
        document.getElementById('search-categories').value = '';
        document.getElementById('status-filter').value = 'all';
        this.loadCategoriesData();
    }

    // عرض نموذج إضافة فئة
    showAddCategoryForm() {
        const modalHTML = `
        <div class="modal fade" id="categoryModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">➕ إضافة فئة جديدة</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <form id="categoryForm">
                            <div class="mb-3">
                                <label class="form-label">اسم الفئة</label>
                                <input type="text" class="form-control" name="name" required 
                                       placeholder="أدخل اسم الفئة...">
                            </div>
                            
                            <div class="mb-3">
                                <label class="form-label">وصف الفئة</label>
                                <textarea class="form-control" name="description" rows="3" 
                                          placeholder="أدخل وصفاً للفئة..."></textarea>
                            </div>
                            
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="mb-3">
                                        <label class="form-label">أيقونة الفئة</label>
                                        <select class="form-select" name="icon" required>
                                            <option value="fas fa-laptop">💻 إلكترونيات</option>
                                            <option value="fas fa-pencil-alt">✏️ قرطاسية</option>
                                            <option value="fas fa-chair">🪑 أثاث</option>
                                            <option value="fas fa-tshirt">👕 ملابس</option>
                                            <option value="fas fa-utensils">🍴 أغذية</option>
                                            <option value="fas fa-running">🏃 رياضة</option>
                                            <option value="fas fa-book">📚 كتب</option>
                                            <option value="fas fa-home">🏠 منزل</option>
                                        </select>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="mb-3">
                                        <label class="form-label">لون الفئة</label>
                                        <input type="color" class="form-control form-control-color" name="color" 
                                               value="#4361ee" title="اختر لون الفئة">
                                    </div>
                                </div>
                            </div>
                            
                            <div class="mb-3">
                                <div class="form-check form-switch">
                                    <input class="form-check-input" type="checkbox" name="status" id="categoryStatus" checked>
                                    <label class="form-check-label" for="categoryStatus">
                                        الفئة نشطة
                                    </label>
                                </div>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">إلغاء</button>
                        <button type="button" class="btn btn-primary" onclick="app.saveCategory()">حفظ الفئة</button>
                    </div>
                </div>
            </div>
        </div>
    `;

        if (!document.getElementById('categoryModal')) {
            document.body.insertAdjacentHTML('beforeend', modalHTML);
        }

        const modal = new bootstrap.Modal(document.getElementById('categoryModal'));
        modal.show();
    }

    // حفظ الفئة
   saveCategory() {
    const form = document.getElementById('categoryForm');
    const formData = new FormData(form);
    
    // تجهيز بيانات الفئة
    const categoryData = {
        name: formData.get('name').trim(),
        description: formData.get('description').trim(),
        icon: formData.get('icon'),
        color: formData.get('color'),
        status: formData.get('status') ? 'active' : 'inactive',
        productCount: 0,
        sales: 0,
        createdAt: new Date().toISOString().split('T')[0]
    };

    // التحقق من الحقول المطلوبة
    if (!categoryData.name) {
        this.showAlert('خطأ', 'يرجى إدخال اسم الفئة', 'error');
        return;
    }

    // حفظ الفئة في التخزين
    if (this.addCategoryToStorage(categoryData)) {
        this.showAlert('نجاح', 'تم حفظ الفئة بنجاح', 'success');
        
        // إغلاق المودال
        const modal = bootstrap.Modal.getInstance(document.getElementById('categoryModal'));
        if (modal) modal.hide();
        
        // إعادة تحميل البيانات
        this.loadCategoriesData();
    } else {
        this.showAlert('خطأ', 'فشل في حفظ الفئة', 'error');
    }
}

    // تعديل الفئة
    editCategory(categoryId) {
        this.showAlert('معلومة', `سيتم فتح تعديل الفئة رقم ${categoryId}`, 'info');
    }

    // عرض منتجات الفئة
    viewCategoryProducts(categoryId) {
        this.showAlert('معلومة', `سيتم عرض منتجات الفئة رقم ${categoryId}`, 'info');
    }

    // عرض إحصائيات الفئة
    viewCategoryStats(categoryId) {
        this.showAlert('معلومة', `سيتم عرض إحصائيات الفئة رقم ${categoryId}`, 'info');
    }

    // حذف الفئة
   deleteCategory(categoryId) {
    if (confirm('هل أنت متأكد من حذف هذه الفئة؟ سيتم إزالة جميع المنتجات المرتبطة بها.')) {
        if (this.deleteCategoryFromStorage(categoryId)) {
            this.showAlert('نجاح', 'تم حذف الفئة بنجاح', 'success');
            this.loadCategoriesData();
        } else {
            this.showAlert('خطأ', 'فشل في حذف الفئة', 'error');
        }
    }
}

    setupCustomersSearch() {
        // البحث أثناء الكتابة
        document.getElementById('search-customers').addEventListener('input', (e) => {
            clearTimeout(this.customersSearchTimeout);
            this.customersSearchTimeout = setTimeout(() => {
                this.searchCustomers();
            }, 500);
        });
    }

   loadCustomersData() {
    // استخدام نظام التخزين الجديد
    const customers = this.initializeCustomers();
    this.displayCustomers(customers);
    this.updateCustomersStatistics(customers);
}

    generateSampleCustomers() {
        return [
            {
                id: 1,
                name: 'أحمد محمد',
                email: 'ahmed@example.com',
                phone: '0551234567',
                type: 'vip',
                status: 'active',
                totalPurchases: 12500,
                lastPurchase: '2024-01-15',
                address: 'الرياض - حي الملز',
                notes: 'عميل متميز - يفضل الدفع نقداً'
            },
            {
                id: 2,
                name: 'شركة التقنية المتطورة',
                email: 'info@tech.com',
                phone: '0112345678',
                type: 'corporate',
                status: 'active',
                totalPurchases: 85000,
                lastPurchase: '2024-01-14',
                address: 'الرياض - العليا',
                notes: 'شركة شريكة - دفع بموجب فاتورة'
            },
            {
                id: 3,
                name: 'فاطمة عبدالله',
                email: 'fatima@example.com',
                phone: '0509876543',
                type: 'regular',
                status: 'active',
                totalPurchases: 3200,
                lastPurchase: '2024-01-10',
                address: 'الرياض - النخيل',
                notes: ''
            },
            {
                id: 4,
                name: 'خالد سعيد',
                email: 'khaled@example.com',
                phone: '0561112233',
                type: 'regular',
                status: 'inactive',
                totalPurchases: 1500,
                lastPurchase: '2023-12-05',
                address: 'الرياض - العريجة',
                notes: 'لم يشترِ منذ أكثر من شهر'
            },
            {
                id: 5,
                name: 'شركة الأجهزة الذكية',
                email: 'sales@smartdevices.com',
                phone: '0118765432',
                type: 'corporate',
                status: 'active',
                totalPurchases: 45000,
                lastPurchase: '2024-01-12',
                address: 'الرياض - السليمانية',
                notes: 'طلب منتجات إلكترونية بشكل دوري'
            },
            {
                id: 6,
                name: 'نورة الرشيد',
                email: 'nora@example.com',
                phone: '0545556677',
                type: 'vip',
                status: 'active',
                totalPurchases: 28000,
                lastPurchase: '2024-01-13',
                address: 'الرياض - الورود',
                notes: 'عميلة مخلصة - تفضل المنتجات المنزلية'
            }
        ];
    }

    displayCustomers(customers) {
        const tbody = document.getElementById('customers-table');

        if (customers.length === 0) {
            tbody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center py-4">
                    <i class="fas fa-users fa-3x text-muted mb-3"></i>
                    <p class="text-muted">لا توجد عملاء مسجلين</p>
                </td>
            </tr>
        `;
            return;
        }

        let html = '';
        customers.forEach(customer => {
            const statusBadge = customer.status === 'active' ?
                '<span class="badge bg-success">نشط</span>' :
                '<span class="badge bg-secondary">غير نشط</span>';

            const typeBadge = this.getCustomerTypeBadge(customer.type);

            html += `
            <tr>
                <td>
                    <span class="badge bg-light text-dark">#${customer.id}</span>
                </td>
                <td>
                    <div class="d-flex align-items-center">
                        <div class="customer-avatar bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-3" 
                             style="width: 40px; height: 40px;">
                            ${customer.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                            <strong>${customer.name}</strong>
                            ${customer.notes ? `<br><small class="text-muted">${customer.notes}</small>` : ''}
                        </div>
                    </div>
                </td>
                <td>
                    <div>
                        <small class="d-block"><i class="fas fa-phone me-2 text-muted"></i>${customer.phone}</small>
                        <small class="d-block"><i class="fas fa-envelope me-2 text-muted"></i>${customer.email}</small>
                        <small class="d-block"><i class="fas fa-map-marker-alt me-2 text-muted"></i>${customer.address}</small>
                    </div>
                </td>
                <td>${typeBadge}</td>
                <td>
                    <span class="fw-bold text-success">${customer.totalPurchases.toLocaleString()} ر.س</span>
                </td>
                <td>
                    <small class="text-muted">${this.formatDate(customer.lastPurchase)}</small>
                </td>
                <td>${statusBadge}</td>
                <td>
                    <div class="btn-group btn-group-sm">
                        <button class="btn btn-outline-primary" onclick="app.editCustomer(${customer.id})" 
                                title="تعديل">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-outline-info" onclick="app.viewCustomerDetails(${customer.id})" 
                                title="التفاصيل">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-outline-success" onclick="app.viewCustomerPurchases(${customer.id})" 
                                title="سجل المشتريات">
                            <i class="fas fa-history"></i>
                        </button>
                        <button class="btn btn-outline-danger" onclick="app.deleteCustomer(${customer.id})" 
                                title="حذف">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
        });

        tbody.innerHTML = html;
    }

    getCustomerTypeBadge(type) {
        const types = {
            'regular': { class: 'bg-secondary', text: 'عادي', icon: 'fas fa-user' },
            'vip': { class: 'bg-warning', text: 'متميز', icon: 'fas fa-crown' },
            'corporate': { class: 'bg-info', text: 'شركة', icon: 'fas fa-building' }
        };

        const typeInfo = types[type] || types['regular'];
        return `<span class="badge ${typeInfo.class}"><i class="${typeInfo.icon} me-1"></i>${typeInfo.text}</span>`;
    }

    formatDate(dateString) {
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('ar-SA', options);
    }

    updateCustomersStatistics(customers) {
        const totalCustomers = customers.length;
        const vipCustomers = customers.filter(c => c.type === 'vip').length;
        const activeCustomers = customers.filter(c => c.status === 'active').length;
        const totalPurchases = customers.reduce((sum, c) => sum + c.totalPurchases, 0);

        document.getElementById('total-customers').textContent = totalCustomers;
        document.getElementById('vip-customers').textContent = vipCustomers;
        document.getElementById('active-customers').textContent = activeCustomers;
        document.getElementById('total-purchases').textContent = totalPurchases.toLocaleString() + ' ر.س';
        document.getElementById('customers-count-badge').textContent = `${totalCustomers} عميل`;
    }

    searchCustomers() {
        const searchTerm = document.getElementById('search-customers').value.toLowerCase();
        const allCustomers = this.generateSampleCustomers();

        const filteredCustomers = allCustomers.filter(customer =>
            customer.name.toLowerCase().includes(searchTerm) ||
            customer.email.toLowerCase().includes(searchTerm) ||
            customer.phone.includes(searchTerm) ||
            customer.address.toLowerCase().includes(searchTerm)
        );

        this.displayCustomers(filteredCustomers);
        this.updateCustomersStatistics(filteredCustomers);
    }

    filterCustomers() {
        const typeFilter = document.getElementById('customer-type-filter').value;
        const statusFilter = document.getElementById('customer-status-filter').value;
        const allCustomers = this.generateSampleCustomers();

        let filteredCustomers = allCustomers;

        // تصفية حسب النوع
        if (typeFilter !== 'all') {
            filteredCustomers = filteredCustomers.filter(c => c.type === typeFilter);
        }

        // تصفية حسب الحالة
        if (statusFilter !== 'all') {
            filteredCustomers = filteredCustomers.filter(c => c.status === statusFilter);
        }

        this.displayCustomers(filteredCustomers);
        this.updateCustomersStatistics(filteredCustomers);
    }

   showAddCustomerForm() {
    const modalHTML = `
        <div class="modal fade" id="customerModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">👥 إضافة عميل جديد</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <form id="customerForm">
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="mb-3">
                                        <label class="form-label">اسم العميل *</label>
                                        <input type="text" class="form-control" name="name" required 
                                               placeholder="أدخل اسم العميل...">
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="mb-3">
                                        <label class="form-label">البريد الإلكتروني *</label>
                                        <input type="email" class="form-control" name="email" required 
                                               placeholder="example@email.com">
                                    </div>
                                </div>
                            </div>
                            
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="mb-3">
                                        <label class="form-label">رقم الهاتف *</label>
                                        <input type="tel" class="form-control" name="phone" required 
                                               placeholder="+966501234567">
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="mb-3">
                                        <label class="form-label">نوع العميل</label>
                                        <select class="form-select" name="type" required>
                                            <option value="regular">عادي</option>
                                            <option value="vip">متميز</option>
                                            <option value="corporate">شركة</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="mb-3">
                                <label class="form-label">العنوان *</label>
                                <textarea class="form-control" name="address" rows="2" required 
                                          placeholder="أدخل العنوان الكامل..."></textarea>
                            </div>
                            
                            <div class="mb-3">
                                <label class="form-label">ملاحظات</label>
                                <textarea class="form-control" name="notes" rows="3" 
                                          placeholder="أي ملاحظات إضافية عن العميل..."></textarea>
                            </div>
                            
                            <div class="mb-3">
                                <div class="form-check form-switch">
                                    <input class="form-check-input" type="checkbox" name="status" id="customerStatus" checked>
                                    <label class="form-check-label" for="customerStatus">
                                        العميل نشط
                                    </label>
                                </div>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">إلغاء</button>
                        <button type="button" class="btn btn-primary" onclick="app.saveCustomer()">حفظ العميل</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    if (!document.getElementById('customerModal')) {
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    const modal = new bootstrap.Modal(document.getElementById('customerModal'));
    modal.show();
}

    editCustomer(customerId) {
        this.showAlert('معلومة', `سيتم فتح تعديل بيانات العميل رقم ${customerId}`, 'info');
    }

    viewCustomerDetails(customerId) {
        this.showAlert('معلومة', `سيتم عرض تفاصيل العميل رقم ${customerId}`, 'info');
    }

    viewCustomerPurchases(customerId) {
        this.showAlert('معلومة', `سيتم عرض سجل مشتريات العميل رقم ${customerId}`, 'info');
    }

  deleteCustomer(customerId) {
    if (confirm('هل أنت متأكد من حذف هذا العميل؟ لا يمكن التراجع عن هذا الإجراء.')) {
        if (this.deleteCustomerFromStorage(customerId)) {
            this.showAlert('نجاح', 'تم حذف العميل بنجاح', 'success');
            this.loadCustomersData();
        } else {
            this.showAlert('خطأ', 'فشل في حذف العميل', 'error');
        }
    }
}

    exportCustomers() {
        this.showAlert('معلومة', 'سيتم تصدير بيانات العملاء إلى ملف Excel', 'info');
    }

    setupPOSListeners() {
        // البحث أثناء الكتابة
        const searchInput = document.getElementById('pos-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                clearTimeout(this.posSearchTimeout);
                this.posSearchTimeout = setTimeout(() => {
                    this.searchProductsForSale();
                }, 300);
            });
        }

        // مسح الباركود بالإنتر
        const barcodeInput = document.getElementById('barcode-scanner');
        if (barcodeInput) {
            barcodeInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.scanBarcode();
                }
            });
        }
    }

   loadProductsForSale() {
    // استخدام البيانات الحقيقية من التخزين
    const products = this.initializeProducts().filter(p => p.quantity > 0);
    this.displayProductsForSale(products);
}

    displayProductsForSale(products) {
        const container = document.getElementById('products-for-sale');
        if (!container) return;

        if (products.length === 0) {
            container.innerHTML = `
            <div class="col-12 text-center py-4">
                <i class="fas fa-box-open fa-3x text-muted mb-3"></i>
                <p class="text-muted">لا توجد منتجات متاحة للبيع</p>
            </div>
        `;
            return;
        }

        let html = '';
        products.forEach(product => {
            const status = this.getProductStatus(product);

            html += `
            <div class="col-xl-3 col-lg-4 col-md-6 mb-3">
                <div class="card product-card h-100">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <span class="badge ${status.badgeClass}">${status.text}</span>
                            <small class="text-muted">${product.barcode}</small>
                        </div>
                        
                        <h6 class="card-title">${product.name}</h6>
                        <p class="card-text text-muted small mb-2">${product.supplier}</p>
                        
                        <div class="d-flex justify-content-between align-items-center mb-3">
                            <span class="text-success fw-bold">${product.price.toLocaleString()} ر.س</span>
                            <span class="text-muted">المخزون: ${product.quantity}</span>
                        </div>
                        
                        <div class="input-group input-group-sm">
                            <button class="btn btn-outline-secondary" type="button" 
                                    onclick="app.decreaseQuantity(${product.id})">-</button>
                            <input type="number" class="form-control text-center" 
                                   id="qty-${product.id}" value="1" min="1" max="${product.quantity}">
                            <button class="btn btn-outline-secondary" type="button" 
                                    onclick="app.increaseQuantity(${product.id}, ${product.quantity})">+</button>
                            <button class="btn btn-primary" type="button" 
                                    onclick="app.addToCart(${product.id})">
                                <i class="fas fa-cart-plus"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        });

        container.innerHTML = html;
    }

    loadBestSellers() {
        // محاكاة المنتجات الأكثر مبيعاً
        setTimeout(() => {
            const bestSellers = this.generateSampleProducts()
                .filter(p => p.quantity > 0)
                .slice(0, 4);

            const container = document.getElementById('best-sellers');
            if (!container) return;

            let html = '';
            bestSellers.forEach(product => {
                html += `
                <div class="col-xl-3 col-lg-6 mb-3">
                    <div class="card best-seller-card">
                        <div class="card-body text-center">
                            <div class="mb-3">
                                <i class="fas fa-crown text-warning fa-2x"></i>
                            </div>
                            <h6 class="card-title">${product.name}</h6>
                            <p class="card-text text-success fw-bold mb-2">
                                ${product.price.toLocaleString()} ر.س
                            </p>
                            <button class="btn btn-sm btn-outline-primary" 
                                    onclick="app.quickAddToCart(${product.id})">
                                إضافة سريعة
                            </button>
                        </div>
                    </div>
                </div>
            `;
            });

            container.innerHTML = html;
        }, 1500);
    }

    searchProductsForSale() {
        const searchTerm = document.getElementById('pos-search').value.toLowerCase();
        const allProducts = this.generateSampleProducts().filter(p => p.quantity > 0);

        const filteredProducts = allProducts.filter(product =>
            product.name.toLowerCase().includes(searchTerm) ||
            product.barcode.includes(searchTerm)
        );

        this.displayProductsForSale(filteredProducts);
    }

    scanBarcode() {
        const barcodeInput = document.getElementById('barcode-scanner');
        if (!barcodeInput) return;

        const barcode = barcodeInput.value.trim();
        if (!barcode) {
            this.showAlert('تحذير', 'يرجى إدخال الباركود', 'warning');
            return;
        }

        const product = this.generateSampleProducts().find(p =>
            p.barcode === barcode && p.quantity > 0
        );

        if (product) {
            this.addToCart(product.id);
            barcodeInput.value = '';
            this.showAlert('نجاح', `تم إضافة ${product.name} إلى السلة`, 'success');
        } else {
            this.showAlert('خطأ', 'المنتج غير موجود أو نفذ من المخزون', 'error');
        }
    }

    increaseQuantity(productId, maxQuantity) {
        const input = document.getElementById(`qty-${productId}`);
        if (!input) return;

        const currentValue = parseInt(input.value) || 1;
        if (currentValue < maxQuantity) {
            input.value = currentValue + 1;
        }
    }

    decreaseQuantity(productId) {
        const input = document.getElementById(`qty-${productId}`);
        if (!input) return;

        const currentValue = parseInt(input.value) || 1;
        if (currentValue > 1) {
            input.value = currentValue - 1;
        }
    }

    addToCart(productId) {
    const products = this.initializeProducts();
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const quantityInput = document.getElementById(`qty-${productId}`);
    const quantity = parseInt(quantityInput?.value) || 1;

    if (quantity > product.quantity) {
        this.showAlert('خطأ', `الكمية المطلوبة (${quantity}) غير متوفرة. المخزون: ${product.quantity}`, 'error');
        return;
    }

    // التحقق إذا كان المنتج موجوداً بالفعل في السلة
    const existingItem = this.cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += quantity;
        existingItem.total = existingItem.quantity * existingItem.price;
    } else {
        this.cart.push({
            id: product.id,
            barcode: product.barcode,
            name: product.name,
            price: product.price,
            quantity: quantity,
            total: quantity * product.price
        });
    }

    this.updateCart();
    this.showAlert('نجاح', `تم إضافة ${product.name} إلى السلة`, 'success');
    
    // إعادة تعيين الكمية
    if (quantityInput) {
        quantityInput.value = 1;
    }
}

    quickAddToCart(productId) {
        // إضافة سريعة بكمية 1
        const quantityInput = document.getElementById(`qty-${productId}`);
        if (quantityInput) {
            quantityInput.value = 1;
        }
        this.addToCart(productId);
    }

    updateCart() {
        const cartItems = document.getElementById('cart-items');
        const cartCount = document.getElementById('cart-count');
        const subtotalElement = document.getElementById('subtotal');
        const totalElement = document.getElementById('total-amount');
        const completeBtn = document.getElementById('complete-sale-btn');

        if (!cartItems || !cartCount) return;

        // تحديث عدد العناصر
        cartCount.textContent = this.cart.length;

        // تحديث قائمة السلة
        if (this.cart.length === 0) {
            cartItems.innerHTML = `
            <tr>
                <td colspan="4" class="text-center text-muted py-3">
                    السلة فارغة
                </td>
            </tr>
        `;
            if (completeBtn) completeBtn.disabled = true;
        } else {
            let html = '';
            this.cart.forEach((item, index) => {
                html += `
                <tr>
                    <td>
                        <small class="d-block fw-bold">${item.name}</small>
                        <small class="text-muted">${item.barcode}</small>
                    </td>
                    <td>
                        <div class="input-group input-group-sm">
                            <button class="btn btn-outline-secondary btn-sm" 
                                    onclick="app.updateCartQuantity(${index}, -1)">-</button>
                            <input type="number" class="form-control form-control-sm text-center" 
                                   value="${item.quantity}" min="1" 
                                   onchange="app.updateCartQuantity(${index}, this.value)">
                            <button class="btn btn-outline-secondary btn-sm" 
                                    onclick="app.updateCartQuantity(${index}, 1)">+</button>
                        </div>
                    </td>
                    <td>${item.total.toLocaleString()} ر.س</td>
                    <td>
                        <button class="btn btn-outline-danger btn-sm" 
                                onclick="app.removeFromCart(${index})">
                            <i class="fas fa-times"></i>
                        </button>
                    </td>
                </tr>
            `;
            });
            cartItems.innerHTML = html;
            if (completeBtn) completeBtn.disabled = false;
        }

        // تحديث المجموع
        this.calculateTotals();
    }

    updateCartQuantity(index, change) {
        if (index < 0 || index >= this.cart.length) return;

        const item = this.cart[index];

        if (typeof change === 'string') {
            // إذا كان التغيير من حقل الإدخال
            const newQuantity = parseInt(change) || 1;
            item.quantity = newQuantity;
        } else {
            // إذا كان التغيير من الأزرار (+/-)
            item.quantity += change;
            if (item.quantity < 1) item.quantity = 1;
        }

        item.total = item.quantity * item.price;
        this.updateCart();
    }

    removeFromCart(index) {
        if (index < 0 || index >= this.cart.length) return;

        this.cart.splice(index, 1);
        this.updateCart();
        this.showAlert('معلومة', 'تم إزالة المنتج من السلة', 'info');
    }

    updateDiscount() {
        this.calculateTotals();
    }

    calculateTotals() {
        const subtotal = this.cart.reduce((sum, item) => sum + item.total, 0);
        const discountInput = document.getElementById('discount-input');
        const discount = parseFloat(discountInput?.value) || 0;
        const total = Math.max(0, subtotal - discount);

        const subtotalElement = document.getElementById('subtotal');
        const discountElement = document.getElementById('discount-amount');
        const totalElement = document.getElementById('total-amount');

        if (subtotalElement) subtotalElement.textContent = subtotal.toLocaleString() + ' ر.س';
        if (discountElement) discountElement.textContent = discount.toLocaleString() + ' ر.س';
        if (totalElement) totalElement.textContent = total.toLocaleString() + ' ر.س';

        this.cartTotal = total;
    }

    clearCart() {
        if (this.cart.length === 0) return;

        if (confirm('هل أنت متأكد من تفريغ سلة المشتريات؟')) {
            this.cart = [];
            this.updateCart();
            this.showAlert('معلومة', 'تم تفريغ سلة المشتريات', 'info');
        }
    }

 completeSale() {
    if (this.cart.length === 0) {
        this.showAlert('خطأ', 'السلة فارغة', 'error');
        return;
    }

    // خصم الكميات من المخزون الفعلي
    if (!this.deductInventoryFromCart()) {
        this.showAlert('خطأ', 'فشل في تحديث المخزون', 'error');
        return;
    }

    const saleDetails = this.generateReceipt();
    this.showReceipt(saleDetails);
    this.simulateSaleProcessing();

    // حفظ العملية في التخزين
    const newTransaction = {
        type: 'sale',
        party: 'عميل نقدي',
        amount: saleDetails.total,
        quantity: this.cart.reduce((sum, item) => sum + item.quantity, 0),
        paymentMethod: 'نقدي',
        status: 'completed',
        user: 'المستخدم الحالي',
        items: this.cart.map(item => ({
            name: item.name,
            quantity: item.quantity,
            price: item.price
        })),
        notes: 'بيع من نقطة البيع'
    };

    if (this.addTransactionToStorage(newTransaction)) {
        console.log('✅ تم حفظ العملية في السجل');
    }
}

    generateReceipt() {
        const now = new Date();
        const receiptNumber = 'INV-' + now.getTime();

        return {
            receiptNumber: receiptNumber,
            date: now.toLocaleString('ar-SA'),
            items: this.cart,
            subtotal: this.cart.reduce((sum, item) => sum + item.total, 0),
            discount: parseFloat(document.getElementById('discount-input')?.value) || 0,
            total: this.cartTotal,
            cashier: 'المستخدم الحالي'
        };
    }

    showReceipt(receipt) {
        let itemsHTML = '';
        receipt.items.forEach(item => {
            itemsHTML += `
            <tr>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>${item.price.toLocaleString()} ر.س</td>
                <td>${item.total.toLocaleString()} ر.س</td>
            </tr>
        `;
        });

        const receiptHTML = `
        <div class="modal fade" id="receiptModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header bg-success text-white">
                        <h5 class="modal-title">
                            <i class="fas fa-receipt me-2"></i>
                            إيصال البيع
                        </h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="text-center mb-4">
                            <h4 class="text-success">✅ تمت عملية البيع بنجاح</h4>
                            <p class="text-muted">رقم الإيصال: ${receipt.receiptNumber}</p>
                            <p class="text-muted">التاريخ: ${receipt.date}</p>
                        </div>
                        
                        <div class="table-responsive">
                            <table class="table table-bordered">
                                <thead class="table-light">
                                    <tr>
                                        <th>المنتج</th>
                                        <th width="80">الكمية</th>
                                        <th width="100">السعر</th>
                                        <th width="100">المجموع</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${itemsHTML}
                                </tbody>
                                <tfoot class="table-light">
                                    <tr>
                                        <td colspan="3" class="text-end fw-bold">المجموع الفرعي:</td>
                                        <td class="fw-bold">${receipt.subtotal.toLocaleString()} ر.س</td>
                                    </tr>
                                    <tr>
                                        <td colspan="3" class="text-end fw-bold">الخصم:</td>
                                        <td class="fw-bold text-danger">-${receipt.discount.toLocaleString()} ر.س</td>
                                    </tr>
                                    <tr>
                                        <td colspan="3" class="text-end fw-bold fs-5">المجموع الكلي:</td>
                                        <td class="fw-bold fs-5 text-success">${receipt.total.toLocaleString()} ر.س</td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                        
                        <div class="row mt-4">
                            <div class="col-md-6">
                                <strong>الكاشير:</strong> ${receipt.cashier}
                            </div>
                            <div class="col-md-6 text-end">
                                <strong>طريقة الدفع:</strong> نقدي
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">إغلاق</button>
                        <button type="button" class="btn btn-success" onclick="app.printReceipt()">
                            <i class="fas fa-print me-2"></i>طباعة الإيصال
                        </button>
                        <button type="button" class="btn btn-primary" onclick="app.finalizeSale()">
                            <i class="fas fa-check me-2"></i>إنهاء البيع
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

        // إضافة المودال إلى الصفحة
        if (!document.getElementById('receiptModal')) {
            document.body.insertAdjacentHTML('beforeend', receiptHTML);
        }

        // إظهار المودال
        const modal = new bootstrap.Modal(document.getElementById('receiptModal'));
        modal.show();
    }

    simulateSaleProcessing() {
        this.showAlert('info', 'جاري معالجة عملية البيع...', 'info');
        setTimeout(() => {
            this.showAlert('success', 'تمت عملية البيع بنجاح وتحديث المخزون', 'success');
        }, 2000);
    }

    printReceipt() {
        this.showAlert('info', 'جاري الطباعة...', 'info');
        window.print();
    }

  finalizeSale() {
    // إنهاء البيع وتفريغ السلة
    this.cart = [];
    this.updateCart();
    const discountInput = document.getElementById('discount-input');
    if (discountInput) discountInput.value = '';
    
    // إغلاق المودال
    const modal = bootstrap.Modal.getInstance(document.getElementById('receiptModal'));
    if (modal) modal.hide();
    
    // إعادة تحميل المنتجات لعرض الكميات المحدثة
    this.loadProductsForSale();
    
    this.showAlert('نجاح', 'تم إنهاء البيع بنجاح', 'success');
}

    setupProductsSearch() {
        // البحث أثناء الكتابة
        document.getElementById('search-products').addEventListener('input', (e) => {
            clearTimeout(this.searchTimeout);
            this.searchTimeout = setTimeout(() => {
                this.searchProducts();
            }, 500);
        });
    }

   loadProductsData() {
    // استخدام نظام التخزين الجديد
    const products = this.initializeProducts();
    this.displayProducts(products);
    this.updateProductsCount(products.length);
}

  generateSampleProducts() {
    return [
        {
            id: 1,
            barcode: '8801234567890',
            name: 'جهاز كمبيوتر محمول Dell',
            category: 'electronics',
            quantity: 15,
            minQuantity: 5,
            price: 2500,
            purchasePrice: 2000,
            supplier: 'شركة التقنية المتقدمة',
            unit: 'piece'
        },
        {
            id: 2,
            barcode: '8809876543210',
            name: 'هاتف سامسونج جالكسي',
            category: 'electronics',
            quantity: 8,
            minQuantity: 3,
            price: 1800,
            purchasePrice: 1500,
            supplier: 'شركة الأجهزة الذكية',
            unit: 'piece'
        },
        {
            id: 3,
            barcode: '8804567891230',
            name: 'طابعة ليزر HP',
            category: 'electronics',
            quantity: 5,
            minQuantity: 2,
            price: 900,
            purchasePrice: 700,
            supplier: 'شركة المعدات المكتبية',
            unit: 'piece'
        }
    ];
}

    displayProducts(products) {
        const tbody = document.getElementById('products-table');

        if (products.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="8" class="text-center py-4">
                        <i class="fas fa-box-open fa-3x text-muted mb-3"></i>
                        <p class="text-muted">لا توجد منتجات لعرضها</p>
                    </td>
                </tr>
            `;
            return;
        }

        let html = '';
        products.forEach(product => {
            const profit = product.price - product.purchasePrice;
            const profitPercentage = ((profit / product.purchasePrice) * 100).toFixed(1);
            const status = this.getProductStatus(product);

            html += `
                <tr class="${status.class}">
                    <td>
                        <span class="badge bg-light text-dark">${product.barcode}</span>
                    </td>
                    <td>
                        <strong>${product.name}</strong>
                        <br>
                        <small class="text-muted">${product.supplier}</small>
                    </td>
                    <td>
                        <span class="fw-bold">${product.quantity}</span>
                        <br>
                        <small class="text-muted">الحد: ${product.minQuantity}</small>
                    </td>
                    <td>
                        <span class="fw-bold text-success">${product.price.toLocaleString()} ر.س</span>
                    </td>
                    <td>
                        <span class="text-muted">${product.purchasePrice.toLocaleString()} ر.س</span>
                    </td>
                    <td>
                        <span class="fw-bold ${profit > 0 ? 'text-success' : 'text-danger'}">
                            ${profit.toLocaleString()} ر.س
                        </span>
                        <br>
                        <small class="text-muted">${profitPercentage}%</small>
                    </td>
                    <td>
                        <span class="badge ${status.badgeClass}">
                            <i class="fas ${status.icon} me-1"></i>${status.text}
                        </span>
                    </td>
                    <td>
                        <div class="btn-group btn-group-sm">
                            <button class="btn btn-outline-primary" onclick="app.editProduct(${product.id})" 
                                    title="تعديل">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-outline-success" onclick="app.sellProduct(${product.id})" 
                                    title="بيع" ${product.quantity === 0 ? 'disabled' : ''}>
                                <i class="fas fa-cash-register"></i>
                            </button>
                            <button class="btn btn-outline-warning" onclick="app.viewProductHistory(${product.id})" 
                                    title="السجل">
                                <i class="fas fa-history"></i>
                            </button>
                            <button class="btn btn-outline-danger" onclick="app.deleteProduct(${product.id})" 
                                    title="حذف">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        });

        tbody.innerHTML = html;
    }

    getProductStatus(product) {
        if (product.quantity === 0) {
            return {
                text: 'نفذ',
                icon: 'fa-times-circle',
                badgeClass: 'bg-danger',
                class: 'table-danger'
            };
        } else if (product.quantity < product.minQuantity) {
            return {
                text: 'منخفض',
                icon: 'fa-exclamation-triangle',
                badgeClass: 'bg-warning',
                class: 'table-warning'
            };
        } else {
            return {
                text: 'متوفر',
                icon: 'fa-check-circle',
                badgeClass: 'bg-success',
                class: ''
            };
        }
    }

    updateProductsCount(count) {
        document.getElementById('products-count-badge').textContent = `${count} منتج`;
    }

   searchProducts() {
    const searchTerm = document.getElementById('search-products').value.toLowerCase();
    const allProducts = this.initializeProducts(); // استخدام البيانات المخزنة
    
    const filteredProducts = allProducts.filter(product => 
        product.name.toLowerCase().includes(searchTerm) ||
        product.barcode.includes(searchTerm) ||
        product.supplier.toLowerCase().includes(searchTerm)
    );
    
    this.displayProducts(filteredProducts);
    this.updateProductsCount(filteredProducts.length);
}

   filterProducts() {
    const stockFilter = document.getElementById('stock-filter').value;
    const categoryFilter = document.getElementById('category-filter').value;
    const allProducts = this.initializeProducts(); // استخدام البيانات المخزنة
    
    let filteredProducts = allProducts;
    
    // تصفية حسب المخزون
    if (stockFilter === 'out-of-stock') {
        filteredProducts = filteredProducts.filter(p => p.quantity === 0);
    } else if (stockFilter === 'low-stock') {
        filteredProducts = filteredProducts.filter(p => p.quantity > 0 && p.quantity < p.minQuantity);
    } else if (stockFilter === 'in-stock') {
        filteredProducts = filteredProducts.filter(p => p.quantity >= p.minQuantity);
    }
    
    // تصفية حسب الفئة
    if (categoryFilter !== 'all') {
        filteredProducts = filteredProducts.filter(p => p.category === categoryFilter);
    }
    
    this.displayProducts(filteredProducts);
    this.updateProductsCount(filteredProducts.length);
}

  resetFilters() {
    document.getElementById('search-products').value = '';
    document.getElementById('stock-filter').value = 'all';
    document.getElementById('category-filter').value = 'all';
    this.loadProductsData(); // سيستخدم البيانات المخزنة
}

    showAddProductForm() {
        const modalHTML = `
            <div class="modal fade" id="productModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">➕ إضافة منتج جديد</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <form id="productForm">
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">الباركود</label>
                                            <input type="text" class="form-control" name="barcode" required 
                                                   placeholder="أدخل الباركود...">
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">اسم المنتج</label>
                                            <input type="text" class="form-control" name="name" required 
                                                   placeholder="أدخل اسم المنتج...">
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">الفئة</label>
                                            <select class="form-select" name="category" required>
                                                <option value="">اختر الفئة...</option>
                                                <option value="electronics">إلكترونيات</option>
                                                <option value="office">أدوات مكتبية</option>
                                                <option value="furniture">أثاث</option>
                                                <option value="other">أخرى</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">المورد</label>
                                            <input type="text" class="form-control" name="supplier" 
                                                   placeholder="اسم المورد...">
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="row">
                                    <div class="col-md-4">
                                        <div class="mb-3">
                                            <label class="form-label">الكمية الحالية</label>
                                            <input type="number" class="form-control" name="quantity" 
                                                   value="0" min="0" required>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="mb-3">
                                            <label class="form-label">الحد الأدنى للكمية</label>
                                            <input type="number" class="form-control" name="minQuantity" 
                                                   value="5" min="1" required>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="mb-3">
                                            <label class="form-label">وحدة القياس</label>
                                            <select class="form-select" name="unit">
                                                <option value="piece">قطعة</option>
                                                <option value="box">علبة</option>
                                                <option value="pack">طرد</option>
                                                <option value="meter">متر</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="row">
                                    <div class="col-md-4">
                                        <div class="mb-3">
                                            <label class="form-label">سعر الشراء</label>
                                            <input type="number" class="form-control" name="purchasePrice" 
                                                   step="0.01" min="0" required>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="mb-3">
                                            <label class="form-label">سعر البيع</label>
                                            <input type="number" class="form-control" name="price" 
                                                   step="0.01" min="0" required>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="mb-3">
                                            <label class="form-label">الربح المتوقع</label>
                                            <input type="text" class="form-control" id="profit-preview" 
                                                   readonly style="background-color: #f8f9fa;">
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="mb-3">
                                    <label class="form-label">ملاحظات</label>
                                    <textarea class="form-control" name="notes" rows="3" 
                                              placeholder="أي ملاحظات إضافية..."></textarea>
                                </div>
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">إلغاء</button>
                            <button type="button" class="btn btn-primary" onclick="app.saveProduct()">حفظ المنتج</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // إضافة المودال إلى الصفحة إذا لم يكن موجوداً
        if (!document.getElementById('productModal')) {
            document.body.insertAdjacentHTML('beforeend', modalHTML);
        }

        // إظهار المودال
        const modal = new bootstrap.Modal(document.getElementById('productModal'));
        modal.show();

        // إضافة مستمعين للحقول
        this.setupProductFormListeners();
    }

    setupProductFormListeners() {
        // حساب الربح تلقائياً
        const purchaseInput = document.querySelector('input[name="purchasePrice"]');
        const priceInput = document.querySelector('input[name="price"]');
        const profitPreview = document.getElementById('profit-preview');

        const calculateProfit = () => {
            const purchase = parseFloat(purchaseInput.value) || 0;
            const price = parseFloat(priceInput.value) || 0;
            const profit = price - purchase;
            const percentage = purchase > 0 ? ((profit / purchase) * 100).toFixed(1) : 0;

            if (profit >= 0) {
                profitPreview.value = `${profit.toLocaleString()} ر.س (${percentage}%)`;
                profitPreview.style.color = '#198754';
            } else {
                profitPreview.value = `${profit.toLocaleString()} ر.س (${percentage}%)`;
                profitPreview.style.color = '#dc3545';
            }
        };

        purchaseInput.addEventListener('input', calculateProfit);
        priceInput.addEventListener('input', calculateProfit);
    }

  saveProduct() {
    const form = document.getElementById('productForm');
    const formData = new FormData(form);
    
    // التحقق من البيانات
    const purchasePrice = parseFloat(formData.get('purchasePrice'));
    const price = parseFloat(formData.get('price'));
    
    if (price < purchasePrice) {
        this.showAlert('خطأ', 'سعر البيع يجب أن يكون أكبر من سعر الشراء', 'error');
        return;
    }

    // تجهيز بيانات المنتج
    const productData = {
        name: formData.get('name').trim(),
        barcode: formData.get('barcode').trim(),
        category: formData.get('category'),
        supplier: formData.get('supplier').trim(),
        quantity: parseInt(formData.get('quantity')) || 0,
        minQuantity: parseInt(formData.get('minQuantity')) || 5,
        price: price,
        purchasePrice: purchasePrice,
        unit: formData.get('unit'),
        notes: formData.get('notes').trim()
    };

    // التحقق من الحقول المطلوبة
    if (!productData.name || !productData.barcode) {
        this.showAlert('خطأ', 'يرجى ملء جميع الحقول المطلوبة', 'error');
        return;
    }

    // حفظ المنتج في التخزين
    if (this.addProductToStorage(productData)) {
        this.showAlert('نجاح', 'تم حفظ المنتج بنجاح', 'success');
        
        // إغلاق المودال
        const modal = bootstrap.Modal.getInstance(document.getElementById('productModal'));
        modal.hide();
        
        // إعادة تحميل البيانات
        this.loadProductsData();
    } else {
        this.showAlert('خطأ', 'فشل في حفظ المنتج', 'error');
    }
}

    editProduct(productId) {
        this.showAlert('معلومة', `سيتم فتح تعديل المنتج رقم ${productId}`, 'info');
    }

    sellProduct(productId) {
        this.showAlert('معلومة', `سيتم فتح نافذة بيع المنتج رقم ${productId}`, 'info');
    }

    viewProductHistory(productId) {
        this.showAlert('معلومة', `سيتم عرض سجل المنتج رقم ${productId}`, 'info');
    }

   deleteProduct(productId) {
    if (confirm('هل أنت متأكد من حذف هذا المنتج؟ لا يمكن التراجع عن هذا الإجراء.')) {
        if (this.deleteProductFromStorage(productId)) {
            this.showAlert('نجاح', 'تم حذف المنتج بنجاح', 'success');
            this.loadProductsData();
        } else {
            this.showAlert('خطأ', 'فشل في حذف المنتج', 'error');
        }
    }
}

    exportProducts() {
        this.showAlert('معلومة', 'سيتم تصدير البيانات إلى ملف Excel', 'info');
    }

    showAlert(title, message, type = 'info') {
        const alertClass = {
            'success': 'alert-success',
            'error': 'alert-danger',
            'warning': 'alert-warning',
            'info': 'alert-info'
        }[type] || 'alert-info';

        const alertHTML = `
            <div class="alert ${alertClass} alert-dismissible fade show" role="alert">
                <strong>${title}</strong> ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        `;

        // إضافة التنبيه أعلى المحتوى
        const appContent = document.getElementById('app-content');
        appContent.insertAdjacentHTML('afterbegin', alertHTML);

        // إزالة التنبيه تلقائياً بعد 5 ثواني
        setTimeout(() => {
            const alert = document.querySelector('.alert');
            if (alert) {
                alert.remove();
            }
        }, 5000);
    }
}

// تهيئة التطبيق عند تحميل الصفحة
let app;
document.addEventListener('DOMContentLoaded', function () {
    app = new WarehouseApp();
});