
// =====================================
// SUPABASE CONNECTION
// =====================================

const SUPABASE_URL = "https://eyqgmtwldfwuribqoepi.supabase.co";

const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV5cWdtdHdsZGZ3dXJpYnFvZXBpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTExOTc3NDIsImV4cCI6MjEwNjc3Mzc0Mn0.FBa1Z6oo6yU4MAiWX0FejCr2RiX_pWQZUv4plq9AeZk";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);


// =====================================
// GLOBAL VARIABLES
// =====================================

let allProducts = [];

let currentCategory = "All";
let searchTerm = "";
let sortOrder = "default";


// =====================================
// DISPLAY PRODUCTS
// =====================================

function renderProducts(list) {

    const container = document.getElementById("product-list");

    if (!container) return;

    if (list.length === 0) {

        container.innerHTML = "<p>No products found.</p>";

        return;
    }

    container.innerHTML = list.map(prod => {

        const productId = prod.product_id ?? prod.id;

        return `
            <div class="product">

                <h3>${prod.name}</h3>

                <p>AED ${prod.price}</p>

                <p>Stock: ${prod.stock}</p>

                <button onclick='addToCart(${JSON.stringify(prod)})'>
                    Add to Cart
                </button>

                <p>
                    <a href="product-detail.html?id=${productId}">
                        View Details
                    </a>
                </p>

            </div>
        `;

    }).join("");

}


// =====================================
// SEARCH, CATEGORY FILTER AND SORTING
// =====================================

function updateProductView() {

    let filtered = [...allProducts];


    // Category Filter

    if (currentCategory !== "All") {

        filtered = filtered.filter(
            p => p.category?.category_name === currentCategory
        );

    }


    // Normal Search

    filtered = filtered.filter(
        p => p.name.toLowerCase().includes(searchTerm)
    );


    // Price Sorting

    if (sortOrder === "low-high") {

        filtered.sort((a, b) => a.price - b.price);

    }

    if (sortOrder === "high-low") {

        filtered.sort((a, b) => b.price - a.price);

    }


    renderProducts(filtered);

}


// =====================================
// LOAD PRODUCTS FROM SUPABASE
// =====================================

async function loadProducts() {

    const container = document.getElementById("product-list");

    if (!container) return;

    container.innerHTML = "<p>Loading products...</p>";


    // Get products and their category names

    const { data, error } = await supabaseClient
        .from("product")
        .select(`
            *,
            category (
                category_name
            )
        `);


    if (error) {

        console.error("Supabase Error:", error);

        container.innerHTML =
            `<p>Could not load products: ${error.message}</p>`;

        return;
    }


    allProducts = data || [];

    console.log("Products loaded:", allProducts);

    updateProductView();

}


// =====================================
// NORMAL SEARCH
// =====================================

const searchBox = document.getElementById("search-box");

if (searchBox) {

    searchBox.addEventListener("input", e => {

        searchTerm = e.target.value.toLowerCase();

        updateProductView();

    });

}


// =====================================
// CATEGORY FILTER BUTTONS
// =====================================

document.querySelectorAll(".category-btn").forEach(btn => {

    btn.addEventListener("click", () => {

        currentCategory = btn.dataset.category;

        updateProductView();

    });

});


// =====================================
// PRICE SORTING
// =====================================

const sortSelect = document.getElementById("sort-select");

if (sortSelect) {

    sortSelect.addEventListener("change", e => {

        sortOrder = e.target.value;

        updateProductView();

    });

}


// Start Loading Products

loadProducts();


// =====================================
// CART SHOPPING CODE
// =====================================


// Get Cart

function getCart() {

    return JSON.parse(
        localStorage.getItem("cart") || "[]"
    );

}


// Save Cart

function saveCart(cart) {

    localStorage.setItem(
        "cart",
        JSON.stringify(cart)
    );

}


// Update Product Quantity

function updateQuantity(productId, quantity) {

    const cart = getCart();

    const item = cart.find(
        p => String(p.product_id) === String(productId)
    );

    if (!item) return;

    const newQuantity = parseInt(quantity);

    if (isNaN(newQuantity) || newQuantity < 1) {
        return;
    }

    item.quantity = newQuantity;

    saveCart(cart);

}


// Remove Product from Cart

function removeFromCart(productId) {

    let cart = getCart();

    cart = cart.filter(
        p => String(p.product_id) !== String(productId)
    );

    saveCart(cart);

}


// Add Product to Cart

function addToCart(product) {

    const cart = getCart();

    const productId = product.product_id ?? product.id;

    const existing = cart.find(
        item => String(item.product_id) === String(productId)
    );

    if (existing) {

        existing.quantity += 1;

    } else {

        cart.push({
            ...product,
            product_id: productId,
            quantity: 1
        });

    }

    saveCart(cart);

    alert("Product added to cart!");

}


// Render Cart

function renderCart() {

    const cart = getCart();

    const container = document.getElementById("cart-items");

    if (!container) return;


    if (cart.length === 0) {

        container.innerHTML = "<p>Your cart is empty.</p>";

        const subtotalElement = document.getElementById("subtotal");

        if (subtotalElement) {
            subtotalElement.textContent = "0.00";
        }

        return;
    }


    let subtotal = 0;

    container.innerHTML = cart.map(item => {

        const lineTotal = item.price * item.quantity;

        subtotal += lineTotal;

        return `
            <div class="cart-item">

                <span>${item.name}</span>

                <input
                    type="number"
                    min="1"
                    value="${item.quantity}"
                    onchange="
                        updateQuantity(
                            ${item.product_id},
                            this.value
                        );
                        renderCart();
                    "
                >

                <span>AED ${lineTotal.toFixed(2)}</span>

                <button
                    onclick="
                        removeFromCart(${item.product_id});
                        renderCart();
                    "
                >
                    Remove
                </button>

            </div>
        `;

    }).join("");


    const subtotalElement = document.getElementById("subtotal");

    if (subtotalElement) {

        subtotalElement.textContent = subtotal.toFixed(2);

    }

}


if (document.getElementById("cart-items")) {

    renderCart();

}


// =====================================
// REGISTRATION
// =====================================

const registerForm = document.getElementById("register-form");

if (registerForm) {

    registerForm.addEventListener("submit", async e => {

        e.preventDefault();

        const email = document.getElementById("email").value.trim();

        const password = document.getElementById("password").value;

        try {

            const { data, error } = await supabaseClient.auth.signUp({

                email: email,

                password: password

            });


            if (error) {

                alert("Registration Error: " + error.message);

                console.error(error);

                return;
            }


            alert("Registration request successful. Please check your email if confirmation is required.");

            console.log("Registration result:", data);


        } catch (err) {

            console.error("Unexpected error:", err);

            alert("Something went wrong. Check the browser console.");

        }

    });

}


// =====================================
// LOGIN
// =====================================

const loginForm = document.getElementById("login-form");

if (loginForm) {

    loginForm.addEventListener("submit", async e => {

        e.preventDefault();

        const email = document.getElementById("email").value;

        const password = document.getElementById("password").value;


        const { error } = await supabaseClient.auth.signInWithPassword({

            email,

            password

        });


        if (error) {

            alert(error.message);

        } else {

            window.location.href = "index.html";

        }

    });

}


// =====================================
// CHECKOUT
// =====================================

const checkoutButton = document.getElementById("checkout-btn");

if (checkoutButton) {

    checkoutButton.addEventListener("click", async () => {

        const user = await requireLogin();

        if (!user) return;

        const cart = getCart();

        if (cart.length === 0) {

            alert("Your cart is empty!");

            return;
        }

        alert("You can proceed with your order!");

    });

}


// Go To Checkout

function goToCheckout() {

    const cart = getCart();

    if (cart.length === 0) {

        alert("Your cart is empty.");

        return;
    }

    window.location.href = "checkout.html";

}


// =====================================
// AUTHENTICATION NAVIGATION
// =====================================

async function updateNavForAuth() {

    const {
        data: { user }
    } = await supabaseClient.auth.getUser();


    const navSlot = document.getElementById("auth-nav-slot");

    if (!navSlot) return;


    if (user) {

        navSlot.innerHTML = `
            <span>Hi, ${user.email}</span>
            <a href="#" id="logout-link">Log out</a>
        `;


        document.getElementById("logout-link")
            .addEventListener("click", async e => {

                e.preventDefault();

                await logout();

            });

    } else {

        navSlot.innerHTML = '<a href="login.html">Login</a>';

    }

}


// Logout

async function logout() {

    const { error } = await supabaseClient.auth.signOut();

    if (error) {

        alert(error.message);

        return;
    }

    window.location.href = "index.html";

}


updateNavForAuth();


// Require Login

async function requireLogin() {

    const {
        data: { user },
        error
    } = await supabaseClient.auth.getUser();


    if (error || !user) {

        window.location.href = "login.html";

        return null;
    }

    return user;

}


// =====================================
// LAB 9: SMART PRODUCT SEARCH
// =====================================


// Step 1: Keyword Matching Scorer

function scoreProduct(product, queryWords) {

    const text = `
        ${product.name}
        ${product.description || ""}
        ${product.category?.category_name || ""}
    `.toLowerCase();


    let score = 0;

    queryWords.forEach(word => {

        if (text.includes(word)) {

            score += 1;

        }

    });

    return score;

}


// Step 2: Extract Maximum Price

function extractMaxPrice(query) {

    const match = query.match(/under\s+(\d+)|below\s+(\d+)/i);

    if (!match) return null;

    return Number(match[1] || match[2]);

}


// Step 3: Smart Search

function smartSearch(query, products) {

    const maxPrice = extractMaxPrice(query);


    // Filter by maximum price

    let candidates = maxPrice !== null

        ? products.filter(p => Number(p.price) <= maxPrice)

        : products;


    // Split query into keywords

    const queryWords = query.toLowerCase()

        .split(/\s+/)

        .filter(w =>
            w.length > 2 &&
            w !== "under" &&
            w !== "below"
        );


    return candidates

        .map(p => ({

            product: p,

            score: scoreProduct(p, queryWords)

        }))

        .filter(r => r.score > 0)

        .sort((a, b) => b.score - a.score)

        .slice(0, 5)

        .map(r => r.product);

}


// Step 4: Display Smart Search Results as Product Cards

function renderSmartResults(list) {

    const container = document.getElementById("smart-results");

    if (!container) return;


    if (list.length === 0) {

        container.innerHTML =
            "<p>No products found. Try different words.</p>";

        return;
    }


    container.innerHTML = list.map(prod => {

        const productId = prod.product_id ?? prod.id;

        return `
            <div class="product">

                <h3>${prod.name}</h3>

                <p>AED ${prod.price}</p>

                <p>Stock: ${prod.stock}</p>

                <button onclick='addToCart(${JSON.stringify(prod)})'>
                    Add to Cart
                </button>

                <p>
                    <a href="product-detail.html?id=${productId}">
                        View Details
                    </a>
                </p>

            </div>
        `;

    }).join("");

}


// Step 5: Connect Smart Search to HTML

const smartSearchBox = document.getElementById("smart-search");

if (smartSearchBox) {

    smartSearchBox.addEventListener("input", e => {

        const query = e.target.value.trim();

        const resultsDiv = document.getElementById("smart-results");


        if (query.length < 3) {

            resultsDiv.innerHTML = "";

            return;
        }


        const matches = smartSearch(query, allProducts);

        renderSmartResults(matches);

    });

}
