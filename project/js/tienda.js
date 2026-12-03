const contenedorProductos = document.getElementById("contenedor-productos");
const botonCreacion = document.getElementById("btn-create");
const limiteCaracteres = 30;
const usuario = localStorage.getItem("usuario");
const fechaDeHoy = (new Date()).toLocaleString("sv-SE").replace("T", " ");

let productos =
[
    {
        nombre: "The Art of Loving - Olivia Dean",
        fecha: "2025-09-26",
        imagen: "https://coverartarchive.org/release/ab8ee887-3cc1-47c3-ae24-61dd881d2827/front-500",
        id: 1
    },
    {
        nombre: "Díscolo - El Kuelgue",
        fecha: "2026",
        imagen: "https://i.scdn.co/image/ab67616d0000b273bb8f790b7f27729caa7da3bb",
        id: 2
    },
    {
        nombre: "Términos & Condiciones - Usted Señalemelo",
        fecha: "2026-02-19",
        imagen: "https://www.prensariomusica.com/multimedios/imgs/69293_750.jpg",
        id: 3
    },
    {
        nombre: "Charm - Clairo",
        fecha: "2026-02-19",
        imagen: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTn7DZjDTCo5ziUt-2HsmSiWZ6yoraHSkIBCtIU_41c4wTtHBM0bMmhasL3&s=10",
        id: 4
    },
    {
        nombre: "Charm - Clairo",
        fecha: "2026-02-19",
        imagen: "https://images.genius.com/305d8d00f583f57d32b1bc0c58348382.1000x1000x1.png",
        id: 5
    },
    {
        nombre: "The crux - Djo",
        fecha: "2026-02-19",
        imagen: "https://i.scdn.co/image/ab67616d0000b273473ce335c7b34527271d668c",
        id: 6
    },
    {
        nombre: "tamagochi - tiger mood",
        fecha: "2026-02-19",
        imagen: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ9hiXjSHv7KYuTgaq6p59UKufcc2lbOSx8HiZ4459fAA&s=10",
        id: 7
    },
];

let carrito = JSON.parse(localStorage.getItem("carrito")) || {
    productos: [],
    total: 0
};

function renderizarProductos(array) {
    let htmlProductos = "";

    array.forEach(producto => {
        htmlProductos += `
                    <div class="card-producto">
                        <img class="card-img" src="${producto.imagen}" alt="${producto.nombre}">
                            <h4 title="${producto.nombre}">${formatearNombre(producto.nombre)}</h4>
                            <p>$ ${producto.fecha}</p>
                            <p>Id: ${producto.id}</p>
                            <button type="button" class="boton" data-id="${producto.id}">
                                <i class="fa-solid fa-cart-plus"></i>Agregar al carrito
                            </button>
                    </div>
                `;
    });

    contenedorProductos.innerHTML = htmlProductos;
}

contenedorProductos.addEventListener("click", (e) => {
    const boton = e.target.closest(".boton");
    if (!boton) return;
    const idProducto = Number(boton.dataset.id) //dataset lee todos los atributos data-(nombre)
    agregarAlCarrito(e, idProducto)
});

function agregarAlCarrito(e, idProducto) {
    const productoEncontrado = productos.find(p => p.id === idProducto);
    if (!productoEncontrado) return;

    const existeEnCarrito = carrito.productos.find(p => p.id === idProducto);

    if (existeEnCarrito) {
        existeEnCarrito.cantidad++;
    } else {
        carrito.productos.push({ ...productoEncontrado, cantidad: 1 });
    }

    actualizarCarrito();
}

// Actualizar Carrito, total, contadores y localStorage
function actualizarCarrito() {
    const cartList = document.getElementById("cart-list");
    const cartTotal = document.getElementById("cart-total");
    const cartCountHeader = document.getElementById("cart-count-header");

    const total = carrito.productos.reduce((acc, prod) => acc + (prod.price * prod.cantidad), 0);
    const totalCantidad = carrito.productos.reduce((acc, prod) => acc + prod.cantidad, 0);

    carrito.total = total;

    localStorage.setItem("carrito", JSON.stringify(carrito));

    botonCreacion.disabled = carrito.productos.length === 0;
    
    if (carrito.productos.length === 0) {
        cartList.innerHTML = `<p>Tu carrito está vacío</p>`;
        if (cartTotal) cartTotal.textContent = "0";
        if (cartCountHeader) cartCountHeader.textContent = "0";
        return;
    }

    cartList.innerHTML = carrito.productos.map(prod => `
        <li class="cart-item">
        <span>${formatearNombre(prod.nombre)} x${prod.cantidad} - $${(prod.price * prod.cantidad).toLocaleString("es-AR")}</span>
        <button type="button" onclick="quitarDelCarrito(event, ${prod.id})"><i id="btn-eliminar" class="fa-solid fa-trash-can"></i></button>
        </li>
    `).join("");

    if (cartTotal) cartTotal.textContent = total.toLocaleString("es-AR");
    if (cartCountHeader) cartCountHeader.textContent = totalCantidad;
}

// Quitar una unidad o borrar del carrito
function quitarDelCarrito(e, idProducto) {
    if (e) e.preventDefault();

    const prod = carrito.productos.find(p => p.id === idProducto);

    if (prod) {
        prod.cantidad--;
        if (prod.cantidad === 0) {
            carrito.productos = carrito.productos.filter(p => p.id !== idProducto);
        }
    }

    actualizarCarrito();
}

// Vaciar Carrito completo
function vaciarCarrito(e) {
    if (e) e.preventDefault();
    carrito.productos = [];
    actualizarCarrito();
}

botonCreacion.addEventListener("click", async (event) => {
    event.preventDefault();
    let productIds = carrito.productos.map(producto => producto.id);
    let totalPrecio = carrito.total;

    const request = {
        date: fechaDeHoy,
        totalPrice: totalPrecio,
        userName: usuario,
        idProducts: productIds
    };

    try {
        const response = await fetch(`${urlBase}/api/sales`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(request)
        });

        const data = await response.json();

        if (!response.ok) {
            if (data.listaErrores) {
                return mostrarListaErrores(data.listaErrores)
            }
            console.error(data.message);
            return mostrarError(data.message);
        }

        let message = `${data.message} con Id ${data.productId}`;
        console.log(message);

        localStorage.removeItem("usuario");
        localStorage.removeItem("carrito");
        window.location.href = "index.html";

    } catch (error) {
        console.error("Error al realizar la compra de productos: ", error);
        return mostrarError("Error de conexión con el servidor");
    }
});

function armarError(mensaje) {
    return `<p class="error">${mensaje}</p>`;
}

function mostrarError(mensaje) {
    contenedorProductos.innerHTML = armarError(mensaje)
}

function formatearNombre(nombre) {
    return `${nombre.length > limiteCaracteres ? `${nombre.slice(0, limiteCaracteres)}...` : nombre}`;
}

actualizarCarrito();
renderizarProductos(productos);