// 1. Base de datos con categorías 
const productos = [
  // Tecnología
  { id: 1, nombre: "Teclado Mecánico", precio: 50, categoria: "tecnologia", imagen: "img/tecnologia/teclado.jpg" },
  { id: 2, nombre: "Mouse Gamer", precio: 30, categoria: "tecnologia", imagen: "img/tecnologia/mouse.jpg" },
  { id: 3, nombre: "Monitor 24 pulgadas", precio: 150, categoria: "tecnologia", imagen: "img/tecnologia/tv.jpg" },
  { id: 4, nombre: "Audífonos USB", precio: 40, categoria: "tecnologia", imagen: "img/tecnologia/audifonos.jpg" },
  
  // Electrónica
  { id: 5, nombre: "Smartwatch Deportivo", precio: 85, categoria: "electronica", imagen: "img/electronica/Parlante.jpg" },
  { id: 6, nombre: "Parlante Bluetooth", precio: 45, categoria: "electronica", imagen: "img/electronica/Smartwatch.jpg" },

  // Belleza
  { id: 7, nombre: "Set Skincare Facial", precio: 60, categoria: "belleza", imagen: "img/belleza/Skincare.jpg" },
  { id: 8, nombre: "Secador Profesional", precio: 75, categoria: "belleza", imagen: "img/belleza/Secador.jpg" }
];

let carrito = JSON.parse(localStorage.getItem("carritoAlfred")) || [];
let historialCompras = JSON.parse(localStorage.getItem("historialAlfred")) || [];
let timerNotificacion;

// Referencias de Vistas 
const vistaInicio = document.getElementById("vista-inicio");
const vistaProductos = document.getElementById("vista-productos");
const tituloCategoria = document.getElementById("titulo-categoria");
const btnVolver = document.getElementById("btn-volver");
const logoInicio = document.getElementById("logo-inicio");

// Referencias del DOM
const contenedorProductos = document.getElementById("lista-productos");
const listaCarrito = document.getElementById("items-carrito");
const totalTexto = document.getElementById("total-carrito");
const contadorCarrito = document.getElementById("contador-carrito");
const btnVaciar = document.getElementById("btn-vaciar");
const btnComprar = document.getElementById("btn-comprar");

// Referencias panel carrito, modal historial y notificación
const panelCarrito = document.getElementById("panel-carrito");
const overlay = document.getElementById("overlay");
const btnAbrirCarrito = document.getElementById("btn-abrir-carrito");
const btnCerrarCarrito = document.getElementById("btn-cerrar-carrito");
const notificacion = document.getElementById("notificacion");

const modalHistorial = document.getElementById("modal-historial");
const btnAbrirHistorial = document.getElementById("btn-abrir-historial");
const btnCerrarHistorial = document.getElementById("btn-cerrar-historial");
const listaHistorial = document.getElementById("lista-historial");
const contadorHistorial = document.getElementById("contador-historial");

// Navegación entre Inicio y Categorías
function abrirCategoria(categoriaSeleccionada) {
  vistaInicio.classList.add("oculto");
  vistaProductos.classList.remove("oculto");

  const nombresTitulos = {
    tecnologia: "💻 Tecnología",
    electronica: "🔌 Electrónica",
    belleza: "✨ Belleza",
    todos: "🛍️ Todos los Productos"
  };

  tituloCategoria.textContent = nombresTitulos[categoriaSeleccionada];
  mostrarProductos(categoriaSeleccionada);
}

function volverAlInicio() {
  vistaProductos.classList.add("oculto");
  vistaInicio.classList.remove("oculto");
}

btnVolver.addEventListener("click", volverAlInicio);
logoInicio.addEventListener("click", volverAlInicio);

// Control de ventanas (Carrito y Modal Historial)
function abrirCarrito() {
  panelCarrito.classList.add("abierto");
  overlay.classList.remove("oculto");
}

function abrirHistorial() {
  actualizarHistorial();
  modalHistorial.classList.remove("oculto");
  overlay.classList.remove("oculto");
}

function cerrarTodo() {
  panelCarrito.classList.remove("abierto");
  modalHistorial.classList.add("oculto");
  overlay.classList.add("oculto");
}

btnAbrirCarrito.addEventListener("click", abrirCarrito);
btnCerrarCarrito.addEventListener("click", cerrarTodo);
btnAbrirHistorial.addEventListener("click", abrirHistorial);
btnCerrarHistorial.addEventListener("click", cerrarTodo);
overlay.addEventListener("click", cerrarTodo);

function mostrarNotificacion(mensaje, esError = false) {
  notificacion.textContent = mensaje;
  notificacion.style.backgroundColor = esError ? "#dc3545" : "#28a745";
  notificacion.classList.remove("oculto");

  clearTimeout(timerNotificacion);
  timerNotificacion = setTimeout(() => {
    notificacion.classList.add("oculto");
  }, 2500);
}

// Mostrar productos filtrados por categoría
function mostrarProductos(filtro) {
  contenedorProductos.innerHTML = ""; // Limpia productos anteriores

  const productosFiltrados = filtro === "todos" 
    ? productos 
    : productos.filter(p => p.categoria === filtro);

  productosFiltrados.forEach(prod => {
    const div = document.createElement("div");
    div.classList.add("producto-card");
    div.innerHTML = `
      <img src="${prod.imagen}" alt="${prod.nombre}">
      <h3>${prod.nombre}</h3>
      <p>$${prod.precio}</p>
      <button onclick="agregarAlCarrito(${prod.id})">Agregar al carrito</button>
    `;
    contenedorProductos.appendChild(div);
  });
}

function agregarAlCarrito(id) {
  const productoEncontrado = productos.find(p => p.id === id);
  const itemEnCarrito = carrito.find(item => item.id === id);

  if (itemEnCarrito) {
    itemEnCarrito.cantidad++;
  } else {
    carrito.push({ ...productoEncontrado, cantidad: 1 });
  }

  mostrarNotificacion(`✅ "${productoEncontrado.nombre}" agregado al carrito`);
  actualizarCarrito();
}

function sumarCantidad(id) {
  const item = carrito.find(p => p.id === id);
  if (item) {
    item.cantidad++;
    actualizarCarrito();
  }
}

function restarCantidad(id) {
  const item = carrito.find(p => p.id === id);
  if (item && item.cantidad > 0) {
    item.cantidad--;
    actualizarCarrito();
  }
}

function eliminarProducto(id) {
  carrito = carrito.filter(item => item.id !== id);
  actualizarCarrito();
}

function actualizarCarrito() {
  listaCarrito.innerHTML = "";
  let total = 0;
  let totalUnidades = 0;

  carrito.forEach(item => {
    total += item.precio * item.cantidad;
    totalUnidades += item.cantidad;

    const li = document.createElement("li");
    li.innerHTML = `
      <div class="item-info">
        <span>${item.nombre}</span>
        <span>$${item.precio * item.cantidad}</span>
      </div>
      <div class="controles-cantidad">
        <button class="btn-mini" onclick="restarCantidad(${item.id})">-</button>
        <span>${item.cantidad}</span>
        <button class="btn-mini" onclick="sumarCantidad(${item.id})">+</button>
        <button class="btn-mini btn-quitar" onclick="eliminarProducto(${item.id})">Quitar</button>
      </div>
    `;
    listaCarrito.appendChild(li);
  });

  totalTexto.textContent = total;
  contadorCarrito.textContent = totalUnidades;
  localStorage.setItem("carritoAlfred", JSON.stringify(carrito));
}

function actualizarHistorial() {
  contadorHistorial.textContent = historialCompras.length;
  listaHistorial.innerHTML = "";

  if (historialCompras.length === 0) {
    listaHistorial.innerHTML = "<p>Aún no has realizado ninguna compra.</p>";
    return;
  }

  [...historialCompras].reverse().forEach(orden => {
    const div = document.createElement("div");
    div.classList.add("orden-card");

    const listaProductosHTML = orden.items
      .map(i => `<li>• ${i.nombre} (x${i.cantidad}) - $${i.precio * i.cantidad}</li>`)
      .join("");

    div.innerHTML = `
      <div class="orden-cabecera">
        <strong>Orden #${orden.id}</strong>
        <span>${orden.fecha}</span>
      </div>
      <ul class="orden-productos">${listaProductosHTML}</ul>
      <p class="orden-total">Total pagado: $${orden.total}</p>
    `;
    listaHistorial.appendChild(div);
  });
}

btnVaciar.addEventListener("click", () => {
  carrito = [];
  actualizarCarrito();
});

btnComprar.addEventListener("click", () => {
  const productosComprados = carrito.filter(item => item.cantidad > 0);
  const totalPagar = productosComprados.reduce((suma, item) => suma + (item.precio * item.cantidad), 0);

  if (totalPagar === 0) {
    mostrarNotificacion("⚠️ Agrega al menos un producto para comprar", true);
    return;
  }

  const nuevaOrden = {
    id: Math.floor(1000 + Math.random() * 9000),
    fecha: new Date().toLocaleString(),
    items: productosComprados,
    total: totalPagar
  };

  historialCompras.push(nuevaOrden);
  localStorage.setItem("historialAlfred", JSON.stringify(historialCompras));

  mostrarNotificacion(`🎉 ¡Compra #${nuevaOrden.id} exitosa por $${totalPagar}!`);
  carrito = [];
  actualizarCarrito();
  actualizarHistorial();
  cerrarTodo();
});

// Inicializar datos guardados
actualizarCarrito();
actualizarHistorial();
