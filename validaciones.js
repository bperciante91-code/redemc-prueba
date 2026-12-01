const botonAnterior = document.getElementById("anterior");
const botonSiguiente = document.getElementById("siguiente");
let paginaActual = 1;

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
  lista.forEach(function (mensaje) {
    const parrafo = document.createElement("p");
    parrafo.textContent = mensaje;
    errores.appendChild(parrafo);
  });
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

async function cargarRegistros(pagina) {
  const cuerpo = document.getElementById("cuerpo-registros");
  try {
    const respuesta = await fetch("listar.php?pagina=" + pagina);
    const datos = await respuesta.json();
    if (!datos.ok) {
      mostrarAvisoTabla(cuerpo, "No se pudieron cargar los registros");
      botonAnterior.disabled = true;
      botonSiguiente.disabled = true;
      return;
    }
    paginaActual = datos.pagina;
    botonAnterior.disabled = datos.pagina <= 1;
    botonSiguiente.disabled = datos.pagina >= datos.totalPaginas;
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
    mostrarAvisoTabla(cuerpo, "No se pudieron cargar los registros");
    botonAnterior.disabled = true;
    botonSiguiente.disabled = true;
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
      const parrafo = document.createElement("p");
      parrafo.textContent = "Datos guardados correctamente";
      errores.appendChild(parrafo);
      formulario.reset();
      cargarRegistros(1);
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

cargarRegistros(1);