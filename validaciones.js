const botonAnterior = document.getElementById("anterior");
const botonSiguiente = document.getElementById("siguiente");
const indicador = document.getElementById("indicador-pagina");
const buscador = document.getElementById("buscador");
const botonFecha = document.getElementById("orden-fecha");
const botonNombreAsc = document.getElementById("orden-nombre-asc");
const botonNombreDesc = document.getElementById("orden-nombre-desc");
let paginaActual = 1;
let busquedaActual = "";
let ordenActual = "fecha";
let temporizadorBusqueda;
let numeroPedido = 0;

function ValidarNombre(unNombre) {
  const limpio = unNombre.trim();
  if (limpio === "") {
    return false;
  }
  const LetrasYEspacios = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü ]+$/;
  return LetrasYEspacios.test(limpio);
}

function ValidarEmail(correo) {
  const limpio = correo.trim();
  if (limpio === "") {
    return false;
  }
  const PatronEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return PatronEmail.test(limpio);
}

function ValidarTelefono(telefono) {
  const limpio = telefono.trim();
  if (limpio === "") {
    return true;
  }
  const PatronTelefono = /^09[0-9]{7}$/;
  return PatronTelefono.test(limpio);
}

function mostrarMensajes(lista) {
  errores.textContent = "";
  if (lista.length === 0) {
    return;
  }
  const alerta = document.createElement("div");
  alerta.className = "alert alert-danger";
  alerta.setAttribute("role", "alert");
  const listaHtml = document.createElement("ul");
  listaHtml.className = "mb-0";
  lista.forEach(function (mensaje) {
    const item = document.createElement("li");
    item.textContent = mensaje;
    listaHtml.appendChild(item);
  });
  alerta.appendChild(listaHtml);
  errores.appendChild(alerta);
}

function mostrarAvisoTabla(cuerpo, texto) {
  cuerpo.textContent = "";
  const fila = document.createElement("div");
  fila.className = "row";
  const celda = document.createElement("div");
  celda.className = "col-12";
  celda.textContent = texto;
  fila.appendChild(celda);
  cuerpo.appendChild(fila);
}

async function cargarRegistros(pagina, texto = busquedaActual, orden = ordenActual) {
  const cuerpo = document.getElementById("cuerpo-registros");
  busquedaActual = texto;
  ordenActual = orden;
  // Cada pedido tiene su número; si llega uno viejo, se descarta
  const pedido = ++numeroPedido;
  try {
    const respuesta = await fetch(
      "listar.php?pagina=" + pagina + "&q=" + encodeURIComponent(texto) +
      "&orden=" + encodeURIComponent(orden)
    );
    const datos = await respuesta.json();
    if (pedido !== numeroPedido) {
      return;
    }
    if (!datos.ok) {
      mostrarAvisoTabla(cuerpo, "No se pudieron cargar los registros");
      botonAnterior.disabled = true;
      botonSiguiente.disabled = true;
      indicador.textContent = "";
      return;
    }
    paginaActual = datos.pagina;
    botonAnterior.disabled = datos.pagina <= 1;
    botonSiguiente.disabled = datos.pagina >= datos.totalPaginas;
    indicador.textContent = "Página " + datos.pagina + " de " + datos.totalPaginas;
    ordenActual = datos.orden;
    [botonFecha, botonNombreAsc, botonNombreDesc].forEach(function (boton) {
      boton.classList.remove("active");
    });
    if (datos.orden === "nombre_asc") {
      botonNombreAsc.classList.add("active");
    } else if (datos.orden === "nombre_desc") {
      botonNombreDesc.classList.add("active");
    } else {
      botonFecha.classList.add("active");
    }
    if (datos.registros.length === 0 && datos.q !== "") {
      mostrarAvisoTabla(cuerpo, "No hay registros que coincidan con la búsqueda");
      return;
    }
    cuerpo.textContent = "";
    datos.registros.forEach(function (registro) {
      const fila = document.createElement("div");
      fila.className = "row border-bottom py-2";
      [registro.nombre, registro.email, registro.telefono, registro.fecha_insercion]
        .forEach(function (valor) {
          const celda = document.createElement("div");
          celda.className = "col-12 col-md";
          celda.textContent = valor ?? "";
          fila.appendChild(celda);
        });
      cuerpo.appendChild(fila);
    });
  } catch (error) {
    if (pedido !== numeroPedido) {
      return;
    }
    mostrarAvisoTabla(cuerpo, "No se pudieron cargar los registros");
    botonAnterior.disabled = true;
    botonSiguiente.disabled = true;
    indicador.textContent = "";
  }
}

const formulario = document.getElementById("formulario");
const errores = document.getElementById("errores");

formulario.addEventListener("submit", async function (evento) {
  evento.preventDefault();
  errores.textContent = "";

  const nombre = document.getElementById("nombre").value;
  const email = document.getElementById("email").value;
  const telefono = document.getElementById("telefono").value;

  const nombreValido = ValidarNombre(nombre);
  const emailValido = ValidarEmail(email);
  const telefonoValido = ValidarTelefono(telefono);

  const mensajes = [];
  if (!nombreValido) {
    mensajes.push("El nombre solo puede tener letras y espacios");
  }
  if (!emailValido) {
    mensajes.push("El correo no tiene un formato válido, por ejemplo nombre@dominio.com");
  }
  if (!telefonoValido) {
    mensajes.push("El teléfono debe tener 9 dígitos y empezar con 09");
  }

  if (mensajes.length > 0) {
    mostrarMensajes(mensajes);
    return;
  }

  try {
    const respuesta = await fetch("guardar.php", {
      method: "POST",
      body: new FormData(formulario)
    });
    const datos = await respuesta.json();

    if (datos.ok) {
      errores.textContent = "";
      const aviso = document.createElement("div");
      aviso.className = "alert alert-success";
      aviso.setAttribute("role", "status");
      aviso.textContent = "Datos guardados correctamente";
      errores.appendChild(aviso);
      formulario.reset();
      // Se vacía el buscador para que el registro nuevo se vea arriba
      clearTimeout(temporizadorBusqueda);
      buscador.value = "";
      cargarRegistros(1, "", "fecha");
    } else {
      mostrarMensajes(datos.errores);
    }
  } catch (error) {
    mostrarMensajes(["No se pudo conectar con el servidor"]);
  }
});

botonAnterior.addEventListener("click", function () {
  cargarRegistros(paginaActual - 1);
});
botonSiguiente.addEventListener("click", function () {
  cargarRegistros(paginaActual + 1);
});

buscador.addEventListener("input", function () {
  clearTimeout(temporizadorBusqueda);
  temporizadorBusqueda = setTimeout(function () {
    cargarRegistros(1, buscador.value.trim());
  }, 300);
});

botonFecha.addEventListener("click", function () {
  clearTimeout(temporizadorBusqueda);
  cargarRegistros(1, buscador.value.trim(), "fecha");
});
botonNombreAsc.addEventListener("click", function () {
  clearTimeout(temporizadorBusqueda);
  cargarRegistros(1, buscador.value.trim(), "nombre_asc");
});
botonNombreDesc.addEventListener("click", function () {
  clearTimeout(temporizadorBusqueda);
  cargarRegistros(1, buscador.value.trim(), "nombre_desc");
});

cargarRegistros(1);