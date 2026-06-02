const API_URL = 'https://fakestoreapi.com/products';

let currentProducts = [];

const fallbackProducts = [
    {
        id: 1,
        title: 'Ноутбук TechBook Pro 15',
        price: 799.99,
        description: 'Мощный ноутбук для учёбы, работы и игр.',
        image: 'https://via.placeholder.com/300x250?text=TechBook',
        category: 'electronics'
    },
    {
        id: 2,
        title: 'Смартфон XPhone 13 Pro',
        price: 699.99,
        description: 'Современный смартфон с хорошей камерой и быстрым процессором.',
        image: 'https://via.placeholder.com/300x250?text=XPhone',
        category: 'electronics'
    },
    {
        id: 3,
        title: 'Мужская куртка Classic',
        price: 89.99,
        description: 'Удобная мужская куртка для повседневного использования.',
        image: 'https://via.placeholder.com/300x250?text=Jacket',
        category: "men's clothing"
    },
    {
        id: 4,
        title: 'Женская сумка Fashion',
        price: 59.99,
        description: 'Стильная сумка для ежедневного образа.',
        image: 'https://via.placeholder.com/300x250?text=Bag',
        category: "women's clothing"
    },
    {
        id: 5,
        title: 'Серебряное кольцо',
        price: 129.99,
        description: 'Украшение из серебра с аккуратным дизайном.',
        image: 'https://via.placeholder.com/300x250?text=Ring',
        category: 'jewelery'
    }
];

class Product {
    constructor(id, title, price, description, image, category) {
        this.id = Number(id);
        this.title = title;
        this.price = Number(price);
        this.description = description;
        this.image = image;
        this.category = category;
    }
}

function initPage() {
    initAuth();
    updateHeaderUI();
    updateCartCount();
    updateFavoritesCount();

    const page = getCurrentPage();

    if (page === 'index.html' || page === '') {
        loadHomePage();
    } else if (page === 'product.html') {
        loadProductPage();
    } else if (page === 'cart.html') {
        loadCartPage();
    } else if (page === 'auth.html') {
        loadAuthPage();
    } else if (page === 'favorites.html') {
        loadFavoritesPage();
    } else if (page === 'payment.html') {
        loadPaymentPage();
    } else if (page === 'orders.html') {
        loadOrdersPage();
    }
}

function getCurrentPage() {
    const page = window.location.pathname.split('/').pop();
    return page || 'index.html';
}

async function fetchProducts() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Ошибка загрузки товаров');
        return await response.json();
    } catch (error) {
        console.warn('API недоступен, используются тестовые товары:', error);
        return fallbackProducts;
    }
}

async function fetchProductById(id) {
    const products = await fetchProducts();
    const product = products.find(product => Number(product.id) === Number(id));
    if (!product) throw new Error('Товар не найден');
    return product;
}

function readUsers() {
    try {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        if (Array.isArray(users)) {
            return users.filter(user => user && user.email && user.password);
        }
    } catch (error) {
        console.warn('Данные пользователей были повреждены и очищены:', error);
    }

    localStorage.setItem('users', JSON.stringify([]));
    return [];
}

function writeUsers(users) {
    localStorage.setItem('users', JSON.stringify(users));
}

function initAuth() {
    const users = readUsers();
    writeUsers(users);
}

function getCurrentUser() {
    try {
        const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
        if (user && user.email) return user;
    } catch (error) {
        localStorage.removeItem('currentUser');
    }
    return null;
}

function isAuthenticated() {
    return getCurrentUser() !== null;
}

function loadCart() {
    try {
        const cart = JSON.parse(localStorage.getItem('cart') || '{"items":[]}');
        return { items: Array.isArray(cart.items) ? cart.items : [] };
    } catch (error) {
        return { items: [] };
    }
}

function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify({ items: cart.items }));
}

function getProductQuantity(productId) {
    const cart = loadCart();
    const item = cart.items.find(item => Number(item.productId) === Number(productId));
    return item ? Number(item.quantity) : 0;
}

function addToCart(productId) {
    const cart = loadCart();
    const id = Number(productId);
    const item = cart.items.find(item => Number(item.productId) === id);

    if (item) {
        item.quantity = Number(item.quantity) + 1;
    } else {
        cart.items.push({ productId: id, quantity: 1 });
    }

    saveCart(cart);
}

function updateQuantity(productId, change) {
    const cart = loadCart();
    const id = Number(productId);
    const item = cart.items.find(item => Number(item.productId) === id);

    if (!item) return;

    item.quantity = Number(item.quantity) + Number(change);

    if (item.quantity <= 0) {
        cart.items = cart.items.filter(item => Number(item.productId) !== id);
    }

    saveCart(cart);
}

function removeFromCart(productId) {
    const cart = loadCart();
    cart.items = cart.items.filter(item => Number(item.productId) !== Number(productId));
    saveCart(cart);
}

function updateCartCount() {
    const cartCount = document.getElementById('cartCount');
    if (!cartCount) return;

    const cart = loadCart();
    const count = cart.items.reduce((sum, item) => sum + Number(item.quantity), 0);
    cartCount.textContent = count;
}

function loadFavorites() {
    try {
        const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
        return Array.isArray(favorites) ? favorites.map(Number) : [];
    } catch (error) {
        return [];
    }
}

function saveFavorites(favorites) {
    localStorage.setItem('favorites', JSON.stringify(favorites.map(Number)));
}

function isFavorite(productId) {
    return loadFavorites().includes(Number(productId));
}

function toggleFavorite(productId) {
    const id = Number(productId);
    let favorites = loadFavorites();

    if (favorites.includes(id)) {
        favorites = favorites.filter(itemId => itemId !== id);
    } else {
        favorites.push(id);
    }

    saveFavorites(favorites);
    updateFavoritesCount();
}

function updateFavoritesCount() {
    document.querySelectorAll('#favoritesCount').forEach(element => {
        element.textContent = loadFavorites().length;
    });
}

function getCartControls(productId, className = 'catalog') {
    const quantity = getProductQuantity(productId);

    if (quantity > 0) {
        return `
            <div class="${className}-qty-controls qty-controls" data-id="${productId}">
                <button class="qty-btn ${className}-qty-minus" data-id="${productId}">-</button>
                <span>${quantity} товар</span>
                <button class="qty-btn ${className}-qty-plus" data-id="${productId}">+</button>
            </div>
        `;
    }

    return `<button class="btn-primary add-to-cart" data-id="${productId}">В корзину</button>`;
}

function getFavoriteButton(productId) {
    const active = isFavorite(productId);
    return `
        <button class="favorite-btn ${active ? 'active' : ''}" data-id="${productId}">
            ${active ? '❤ В избранном' : '♡ В избранное'}
        </button>
    `;
}

async function loadHomePage() {
    const productsGrid = document.getElementById('productsGrid');
    const loadingIndicator = document.getElementById('loadingIndicator');

    if (!productsGrid) return;

    try {
        if (loadingIndicator) loadingIndicator.style.display = 'block';
        const productsData = await fetchProducts();
        currentProducts = productsData.map(p => new Product(p.id, p.title, p.price, p.description, p.image, p.category));
        displayProducts(currentProducts);
        setupFilters();
    } catch (error) {
        productsGrid.innerHTML = '<div class="error">Ошибка загрузки товаров</div>';
    } finally {
        if (loadingIndicator) loadingIndicator.style.display = 'none';
    }
}

function displayProducts(products) {
    const productsGrid = document.getElementById('productsGrid');
    if (!productsGrid) return;

    if (products.length === 0) {
        productsGrid.innerHTML = '<div class="empty-cart">Товары не найдены</div>';
        return;
    }

    productsGrid.innerHTML = products.map(product => `
        <div class="product-card" data-id="${product.id}">
            <button class="card-favorite-btn ${isFavorite(product.id) ? 'active' : ''}" data-id="${product.id}">${isFavorite(product.id) ? '❤' : '♡'}</button>
            <img src="${product.image}" alt="${product.title}" class="product-image">
            <div class="product-info">
                <h3 class="product-title">${product.title.substring(0, 50)}${product.title.length > 50 ? '...' : ''}</h3>
                <div class="product-price">$${Number(product.price).toFixed(2)}</div>
                <div class="product-actions">
                    ${getCartControls(product.id, 'catalog')}
                    <button class="btn-secondary view-details" data-id="${product.id}">Подробнее</button>
                </div>
            </div>
        </div>
    `).join('');

    bindCatalogEvents(products);
}

function bindCatalogEvents(products) {
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            addToCart(btn.dataset.id);
            updateCartCount();
            displayProducts(products);
        });
    });

    document.querySelectorAll('.catalog-qty-plus').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            addToCart(btn.dataset.id);
            updateCartCount();
            displayProducts(products);
        });
    });

    document.querySelectorAll('.catalog-qty-minus').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            updateQuantity(btn.dataset.id, -1);
            updateCartCount();
            displayProducts(products);
        });
    });

    document.querySelectorAll('.card-favorite-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleFavorite(btn.dataset.id);
            displayProducts(products);
        });
    });

    document.querySelectorAll('.view-details').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            window.location.href = `product.html?id=${btn.dataset.id}`;
        });
    });

    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.closest('button') && !e.target.closest('.qty-controls')) {
                window.location.href = `product.html?id=${card.dataset.id}`;
            }
        });
    });
}

function setupFilters() {
    const categoryFilter = document.getElementById('categoryFilter');
    const sortSelect = document.getElementById('sortSelect');
    const searchInput = document.getElementById('searchInput');

    if (categoryFilter) categoryFilter.addEventListener('change', filterAndSortProducts);
    if (sortSelect) sortSelect.addEventListener('change', filterAndSortProducts);
    if (searchInput) searchInput.addEventListener('input', filterAndSortProducts);
}

function filterAndSortProducts() {
    let filtered = [...currentProducts];

    const category = document.getElementById('categoryFilter')?.value;
    if (category && category !== 'all') {
        filtered = filtered.filter(p => p.category === category);
    }

    const searchTerm = document.getElementById('searchInput')?.value.toLowerCase().trim();
    if (searchTerm) {
        filtered = filtered.filter(p => p.title.toLowerCase().includes(searchTerm));
    }

    const sortBy = document.getElementById('sortSelect')?.value;
    if (sortBy === 'price-asc') filtered.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') filtered.sort((a, b) => b.price - a.price);
    if (sortBy === 'title-asc') filtered.sort((a, b) => a.title.localeCompare(b.title));
    if (sortBy === 'title-desc') filtered.sort((a, b) => b.title.localeCompare(a.title));

    displayProducts(filtered);
}

async function loadProductPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');

    if (!productId) {
        window.location.href = 'index.html';
        return;
    }

    const productDetails = document.getElementById('productDetails');
    const loadingIndicator = document.getElementById('loadingIndicator');

    try {
        if (loadingIndicator) loadingIndicator.style.display = 'block';
        const productData = await fetchProductById(productId);
        const product = new Product(productData.id, productData.title, productData.price, productData.description, productData.image, productData.category);
        renderProductDetails(product);
    } catch (error) {
        productDetails.innerHTML = '<div class="error">Ошибка загрузки товара</div>';
    } finally {
        if (loadingIndicator) loadingIndicator.style.display = 'none';
    }
}

function renderProductDetails(product) {
    const productDetails = document.getElementById('productDetails');
    if (!productDetails) return;

    productDetails.innerHTML = `
        <div class="product-details">
            <img src="${product.image}" alt="${product.title}" class="product-details-image">
            <div class="product-details-info">
                <h1>${product.title}</h1>
                <div class="product-details-price">$${Number(product.price).toFixed(2)}</div>
                <div class="product-details-description">${product.description}</div>
                <div class="product-details-actions product-details-actions-wrap">
                    ${getCartControls(product.id, 'product')}
                    ${getFavoriteButton(product.id)}
                    <button class="btn-secondary" id="backToCatalogBtn">В каталог</button>
                    <button class="btn-secondary" id="goToCartBtn">В корзину</button>
                </div>
            </div>
        </div>
    `;

    bindProductPageEvents(product);
}

function bindProductPageEvents(product) {
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', () => {
            addToCart(product.id);
            updateCartCount();
            renderProductDetails(product);
        });
    });

    document.querySelectorAll('.product-qty-plus').forEach(btn => {
        btn.addEventListener('click', () => {
            addToCart(product.id);
            updateCartCount();
            renderProductDetails(product);
        });
    });

    document.querySelectorAll('.product-qty-minus').forEach(btn => {
        btn.addEventListener('click', () => {
            updateQuantity(product.id, -1);
            updateCartCount();
            renderProductDetails(product);
        });
    });

    document.querySelectorAll('.favorite-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            toggleFavorite(product.id);
            renderProductDetails(product);
        });
    });

    document.getElementById('backToCatalogBtn')?.addEventListener('click', () => {
        window.location.href = 'index.html';
    });

    document.getElementById('goToCartBtn')?.addEventListener('click', () => {
        window.location.href = 'cart.html';
    });
}

async function getCartItemsWithProducts() {
    const cart = loadCart();
    const products = await fetchProducts();

    return cart.items
        .map(item => {
            const product = products.find(p => Number(p.id) === Number(item.productId));
            return product ? { ...item, product } : null;
        })
        .filter(Boolean);
}

function getCartTotal(cartItems) {
    return cartItems.reduce((sum, item) => {
        return sum + Number(item.product.price) * Number(item.quantity);
    }, 0);
}

async function loadCartPage() {
    const cartContent = document.getElementById('cartContent');
    if (!cartContent) return;

    const cartItems = await getCartItemsWithProducts();

    if (cartItems.length === 0) {
        cartContent.innerHTML = `
            <div class="empty-cart">
                <h2>Ваша корзина пуста</h2>
                <button class="btn-primary" onclick="window.location.href='index.html'">В каталог</button>
            </div>
        `;
        return;
    }

    const totalPrice = getCartTotal(cartItems);

    cartContent.innerHTML = `
        <div class="cart-container">
            ${cartItems.map(item => `
                <div class="cart-item" data-id="${item.productId}">
                    <img src="${item.product.image}" alt="${item.product.title}" class="cart-item-image">
                    <div class="cart-item-title">${item.product.title.substring(0, 50)}</div>
                    <div class="cart-item-price">$${Number(item.product.price).toFixed(2)}</div>
                    <div class="cart-item-quantity">
                        <button class="qty-minus" data-id="${item.productId}">-</button>
                        <span>${item.quantity}</span>
                        <button class="qty-plus" data-id="${item.productId}">+</button>
                    </div>
                    <div class="cart-item-total">$${(Number(item.product.price) * Number(item.quantity)).toFixed(2)}</div>
                    <button class="delete-btn" data-id="${item.productId}">Удалить</button>
                </div>
            `).join('')}
            <div class="cart-summary">
                <div class="cart-total">Итого: $${totalPrice.toFixed(2)}</div>
                <button class="btn-primary" id="checkoutBtn">Перейти к оплате</button>
                <button class="btn-secondary" onclick="window.location.href='index.html'">В каталог</button>
            </div>
        </div>
    `;

    document.querySelectorAll('.qty-minus').forEach(btn => {
        btn.addEventListener('click', () => {
            updateQuantity(btn.dataset.id, -1);
            updateCartCount();
            loadCartPage();
        });
    });

    document.querySelectorAll('.qty-plus').forEach(btn => {
        btn.addEventListener('click', () => {
            addToCart(btn.dataset.id);
            updateCartCount();
            loadCartPage();
        });
    });

    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            removeFromCart(btn.dataset.id);
            updateCartCount();
            loadCartPage();
        });
    });

    document.getElementById('checkoutBtn')?.addEventListener('click', () => {
        if (!isAuthenticated()) {
            alert('Пожалуйста, войдите или зарегистрируйтесь для оформления заказа');
            window.location.href = 'auth.html';
            return;
        }

        window.location.href = 'payment.html';
    });
}

async function loadFavoritesPage() {
    const favoritesContent = document.getElementById('favoritesContent');
    if (!favoritesContent) return;

    const favoriteIds = loadFavorites();

    if (favoriteIds.length === 0) {
        favoritesContent.innerHTML = `
            <div class="empty-cart">
                <h2>Избранное пустое</h2>
                <p>Нажмите на сердечко у товара, чтобы сохранить его здесь.</p>
                <button class="btn-primary" onclick="window.location.href='index.html'">В каталог</button>
            </div>
        `;
        return;
    }

    const products = await fetchProducts();
    const favoriteProducts = products
        .filter(product => favoriteIds.includes(Number(product.id)))
        .map(p => new Product(p.id, p.title, p.price, p.description, p.image, p.category));

    favoritesContent.innerHTML = `
        <div class="favorites-container">
            <div id="productsGrid" class="products-grid"></div>
        </div>
    `;

    displayProducts(favoriteProducts);
}

async function loadPaymentPage() {
    const paymentContent = document.getElementById('paymentContent');
    if (!paymentContent) return;

    if (!isAuthenticated()) {
        paymentContent.innerHTML = `
            <div class="empty-cart">
                <h2>Нужно войти в аккаунт</h2>
                <p>Для оплаты сначала авторизуйтесь или зарегистрируйтесь.</p>
                <button class="btn-primary" onclick="window.location.href='auth.html'">Войти</button>
            </div>
        `;
        return;
    }

    const cartItems = await getCartItemsWithProducts();

    if (cartItems.length === 0) {
        paymentContent.innerHTML = `
            <div class="empty-cart">
                <h2>Корзина пустая</h2>
                <button class="btn-primary" onclick="window.location.href='index.html'">В каталог</button>
            </div>
        `;
        return;
    }

    const totalPrice = getCartTotal(cartItems);

    paymentContent.innerHTML = `
        <div class="payment-container">
            <div class="payment-box">
                <h2>Имитация оплаты</h2>
                <p class="payment-note">Это учебная форма. Реальные деньги не списываются.</p>

                <div class="payment-total">К оплате: $${totalPrice.toFixed(2)}</div>

                <form id="paymentForm">
                    <div class="form-group">
                        <label>Способ оплаты:</label>
                        <select id="paymentMethod" required>
                            <option value="Visa">Visa</option>
                            <option value="MasterCard">MasterCard</option>
                            <option value="Kaspi">Kaspi</option>
                            <option value="Halyq">Halyq</option>
                            <option value="Кредит">В кредит</option>
                            <option value="Рассрочка">В рассрочку</option>
                        </select>
                    </div>

                    <div class="form-group" id="termGroup" style="display: none;">
                        <label>Срок:</label>
                        <select id="paymentTerm">
                            <option value="12">12 месяцев</option>
                            <option value="24">24 месяца</option>
                        </select>
                    </div>

                    <div class="form-group card-fields">
                        <label>Номер карты / счёта:</label>
                        <input type="text" id="cardNumber" placeholder="0000 0000 0000 0000" maxlength="19" required>
                    </div>

                    <div class="payment-row card-fields">
                        <div class="form-group">
                            <label>Срок действия:</label>
                            <input type="text" id="cardDate" placeholder="MM/YY" maxlength="5" required>
                        </div>
                        <div class="form-group">
                            <label>CVV:</label>
                            <input type="password" id="cardCvv" placeholder="123" maxlength="3" required>
                        </div>
                    </div>

                    <button type="submit" class="btn-primary payment-submit">Оплатить</button>
                    <button type="button" class="btn-secondary payment-submit" id="backToCartBtn">Вернуться в корзину</button>
                </form>

                <div id="paymentMessage" class="message"></div>
            </div>

            <div class="payment-box">
                <h2>Ваш заказ</h2>
                ${cartItems.map(item => `
                    <div class="payment-order-item">
                        <span>${item.product.title.substring(0, 40)}</span>
                        <b>${item.quantity} × $${Number(item.product.price).toFixed(2)}</b>
                    </div>
                `).join('')}
            </div>
        </div>
    `;

    const paymentMethod = document.getElementById('paymentMethod');
    const termGroup = document.getElementById('termGroup');

    paymentMethod.addEventListener('change', () => {
        const value = paymentMethod.value;
        termGroup.style.display = value === 'Кредит' || value === 'Рассрочка' ? 'block' : 'none';
    });

    document.getElementById('backToCartBtn')?.addEventListener('click', () => {
        window.location.href = 'cart.html';
    });

    document.getElementById('paymentForm')?.addEventListener('submit', (e) => {
        e.preventDefault();

        const method = paymentMethod.value;
        const term = document.getElementById('paymentTerm')?.value;
        const termText = method === 'Кредит' || method === 'Рассрочка' ? ` на ${term} месяцев` : '';

        const order = {
            id: Date.now(),
            date: new Date().toLocaleString('ru-RU'),
            user: getCurrentUser(),
            items: cartItems,
            total: totalPrice,
            paymentMethod: method + termText,
            status: 'Оплачено'
        };

        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        orders.unshift(order);
        localStorage.setItem('orders', JSON.stringify(orders));
        localStorage.removeItem('cart');
        updateCartCount();

        showMessage('paymentMessage', `Оплата через ${method}${termText} успешно выполнена!`, 'success');

        setTimeout(() => {
            window.location.href = 'orders.html';
        }, 1200);
    });
}

function loadAuthPage() {
    const loginTab = document.querySelector('[data-tab="login"]');
    const registerTab = document.querySelector('[data-tab="register"]');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    if (loginTab && registerTab && loginForm && registerForm) {
        loginTab.addEventListener('click', () => {
            loginTab.classList.add('active');
            registerTab.classList.remove('active');
            loginForm.classList.add('active');
            registerForm.classList.remove('active');
        });

        registerTab.addEventListener('click', () => {
            registerTab.classList.add('active');
            loginTab.classList.remove('active');
            registerForm.classList.add('active');
            loginForm.classList.remove('active');
        });
    }

    const registerFormElement = document.getElementById('registerFormElement');
    if (registerFormElement) {
        registerFormElement.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('registerName').value.trim();
            const email = document.getElementById('registerEmail').value.trim().toLowerCase();
            const password = document.getElementById('registerPassword').value;

            if (!name || !email || !password) {
                showMessage('registerMessage', 'Заполните все поля', 'error');
                return;
            }

            if (password.length < 6) {
                showMessage('registerMessage', 'Пароль должен быть не менее 6 символов', 'error');
                return;
            }

            const users = readUsers();
            const exists = users.some(user => String(user.email).trim().toLowerCase() === email);

            if (exists) {
                showMessage('registerMessage', 'Пользователь с таким email уже существует. Перейдите во вкладку входа.', 'error');
                return;
            }

            const newUser = {
                id: Date.now(),
                name,
                email,
                password: password.trim()
            };

            users.push(newUser);
            writeUsers(users);
            localStorage.setItem('currentUser', JSON.stringify({ name: newUser.name, email: newUser.email }));

            showMessage('registerMessage', 'Регистрация успешна! Вы вошли в аккаунт.', 'success');

            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        });
    }

    const loginFormElement = document.getElementById('loginFormElement');
    if (loginFormElement) {
        loginFormElement.addEventListener('submit', (e) => {
            e.preventDefault();

            const email = document.getElementById('loginEmail').value.trim().toLowerCase();
            const password = document.getElementById('loginPassword').value.trim();
            const users = readUsers();
            const user = users.find(user => {
                const savedEmail = String(user.email || '').trim().toLowerCase();
                const savedPassword = String(user.password || '').trim();
                return savedEmail === email && savedPassword === password;
            });

            if (user) {
                localStorage.setItem('currentUser', JSON.stringify({ name: user.name || 'Пользователь', email: String(user.email).trim().toLowerCase() }));
                showMessage('loginMessage', 'Вход выполнен успешно!', 'success');
                updateHeaderUI();
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 700);
            } else {
                showMessage('loginMessage', 'Неверный email или пароль. Проверьте данные или зарегистрируйтесь заново.', 'error');
            }
        });
    }
}

function loadOrdersPage() {
    const ordersContent = document.getElementById('ordersContent');
    if (!ordersContent) return;

    if (!isAuthenticated()) {
        ordersContent.innerHTML = `
            <div class="empty-orders">
                <h2>Войдите в аккаунт</h2>
                <p>История заказов доступна после входа.</p>
                <button class="btn-primary" onclick="window.location.href='auth.html'">Войти</button>
            </div>
        `;
        return;
    }

    const user = getCurrentUser();
    const orders = JSON.parse(localStorage.getItem('orders') || '[]')
        .filter(order => !order.user || order.user.email === user.email);

    if (orders.length === 0) {
        ordersContent.innerHTML = `
            <div class="empty-orders">
                <h2>История заказов пустая</h2>
                <button class="btn-primary" onclick="window.location.href='index.html'">В каталог</button>
            </div>
        `;
        return;
    }

    ordersContent.innerHTML = `
        <div class="orders-container">
            ${orders.map(order => `
                <div class="order-card">
                    <div class="order-header">
                        <div>
                            <div class="order-number">Заказ №${order.id}</div>
                            <div class="order-date">${order.date}</div>
                        </div>
                        <div>
                            <div class="order-total">$${Number(order.total).toFixed(2)}</div>
                            <span class="order-status">${order.status || 'Оплачено'}</span>
                        </div>
                    </div>
                    <p><b>Оплата:</b> ${order.paymentMethod || 'Не указано'}</p>
                    <div class="order-items">
                        ${order.items.map(item => `
                            <div class="order-item">
                                <div class="order-item-title">${item.product.title}</div>
                                <div class="order-item-quantity">${item.quantity} шт.</div>
                                <div class="order-item-price">$${(Number(item.product.price) * Number(item.quantity)).toFixed(2)}</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

function showMessage(elementId, message, type) {
    const element = document.getElementById(elementId);
    if (!element) return;

    element.textContent = message;
    element.className = `message ${type}`;

    setTimeout(() => {
        element.textContent = '';
        element.className = 'message';
    }, 3000);
}

function updateHeaderUI() {
    const user = getCurrentUser();
    const authLink = document.getElementById('authLink');
    const userGreeting = document.getElementById('userGreeting');
    const logoutBtn = document.getElementById('logoutBtn');
    const ordersLink = document.getElementById('ordersLink');

    if (user) {
        if (authLink) authLink.style.display = 'none';
        if (userGreeting) userGreeting.textContent = `Привет, ${user.name}`;
        if (logoutBtn) logoutBtn.style.display = 'inline-block';
        if (ordersLink) ordersLink.style.display = 'inline-block';
    } else {
        if (authLink) authLink.style.display = 'inline-block';
        if (userGreeting) userGreeting.textContent = '';
        if (logoutBtn) logoutBtn.style.display = 'none';
        if (ordersLink) ordersLink.style.display = 'none';
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('currentUser');
            window.location.href = 'index.html';
        });
    }
}

document.addEventListener('DOMContentLoaded', initPage);
