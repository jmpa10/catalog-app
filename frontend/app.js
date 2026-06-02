const form = document.querySelector("#product-form");
const nameInput = document.querySelector("#name-input");
const categoryInput = document.querySelector("#category-input");
const priceInput = document.querySelector("#price-input");
const status = document.querySelector("#status");
const list = document.querySelector("#product-list");

function formatPrice(value) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR"
  }).format(value);
}

function renderProducts(products) {
  list.innerHTML = "";

  products.forEach((product) => {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <h3>${product.name}</h3>
      <p>Categoria: ${product.category}</p>
      <p>Precio: ${formatPrice(product.price)}</p>
    `;
    list.appendChild(card);
  });
}

async function loadProducts() {
  status.textContent = "Cargando productos...";

  try {
    const response = await fetch("/api/products");
    const products = await response.json();
    renderProducts(products);
    status.textContent = `Total de productos: ${products.length}`;
  } catch (error) {
    status.textContent = `Error: ${error.message}`;
  }
}

async function createProduct(payload) {
  status.textContent = "Guardando producto...";

  try {
    await fetch("/api/products", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    form.reset();
    await loadProducts();
  } catch (error) {
    status.textContent = `Error: ${error.message}`;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const payload = {
    name: nameInput.value.trim(),
    category: categoryInput.value.trim(),
    price: Number(priceInput.value)
  };

  if (!payload.name || !payload.category || Number.isNaN(payload.price)) {
    status.textContent = "Completa todos los campos correctamente";
    return;
  }

  createProduct(payload);
});

loadProducts();
