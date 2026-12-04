let materias = [];
let materiaEditandoId = null;
let paginaActual = 1;
let registrosPorPagina = 10;
let columnaOrden = "nombre";
let direccionOrden = "asc";

async function cargarMaterias() {
    try {
        const respuesta = await fetch('./datos/materias.json');
        const datos = await respuesta.json();

        materias = datos.map(materia => ({
            id: materia.id,
            nombre: materia.nombre,
            codigo: materia.codigo,
            color: materia.color
        }));

        render();
    } catch (error) {
        const body = document.getElementById("table-body");
        body.innerHTML = '<tr><td class="empty" colspan="4">Error al cargar las materias.</td></tr>';
    }
}

function iniciarMaterias() {
    cargarMaterias();

    const formulario = document.getElementById('formulario');
    const contenedorFormulario = document.getElementById('contenedor-formulario');
    const tituloFormulario = document.getElementById('titulo-formulario');
    const btnMostrarForm = document.getElementById('btn-mostrar-form');
    const botonGuardar = document.querySelector('.boton-guardar');
    const botonCancelar = document.querySelector('.boton-cancelar');
    const selectPageSize = document.getElementById('page-size');
    const botonesOrden = document.querySelectorAll('.sort-button');

    if (btnMostrarForm) {
        btnMostrarForm.addEventListener('click', () => {
            materiaEditandoId = null;
            if (formulario) formulario.reset();
            if (tituloFormulario) tituloFormulario.textContent = "Nueva Materia";
            if (botonGuardar) botonGuardar.textContent = "Guardar";
            contenedorFormulario.classList.toggle('oculto');
        });
    }

    if (selectPageSize) {
        selectPageSize.addEventListener('change', (e) => {
            registrosPorPagina = Number(e.target.value);
            paginaActual = 1;
            render();
        });
    }

    botonesOrden.forEach(boton => {
        boton.addEventListener('click', () => {
            const columna = boton.dataset.sort;
            if (columnaOrden === columna) {
                direccionOrden = direccionOrden === "asc" ? "desc" : "asc";
            } else {
                columnaOrden = columna;
                direccionOrden = "asc";
            }
            actualizarIconosOrden();
            render();
        });
    });

    if (botonGuardar) {
        botonGuardar.addEventListener('click', () => {
            const nombre = document.getElementById('nombre').value.trim();
            const codigo = document.getElementById('codigo').value.trim();
            const color = document.getElementById('color').value;

            if (!nombre || !codigo) return;

            if (materiaEditandoId !== null) {
                const index = materias.findIndex(m => m.id === materiaEditandoId);
                if (index !== -1) {
                    materias[index] = { id: materiaEditandoId, nombre, codigo, color };
                }
                materiaEditandoId = null;
                botonGuardar.textContent = "Guardar";
                if (tituloFormulario) tituloFormulario.textContent = "Nueva Materia";
            } else {
                materias.push({
                    id: Date.now(),
                    nombre,
                    codigo,
                    color
                });
            }

            render();
            formulario.reset();
            contenedorFormulario.classList.add('oculto');
        });
    }

    if (botonCancelar) {
        botonCancelar.addEventListener('click', () => {
            materiaEditandoId = null;
            if (botonGuardar) botonGuardar.textContent = "Guardar";
            if (tituloFormulario) tituloFormulario.textContent = "Nueva Materia";
            formulario.reset();
            contenedorFormulario.classList.add('oculto');
        });
    }
}

function actualizarIconosOrden() {
    document.querySelectorAll('th[data-sort-column]').forEach(th => {
        if (th.dataset.sortColumn === columnaOrden) {
            th.setAttribute('aria-sort', direccionOrden === 'asc' ? 'ascending' : 'descending');
        } else {
            th.setAttribute('aria-sort', 'none');
        }
    });
}

function editarMateria(id) {
    const materia = materias.find(m => m.id === id);
    if (!materia) return;

    document.getElementById('nombre').value = materia.nombre;
    document.getElementById('codigo').value = materia.codigo;
    document.getElementById('color').value = materia.color;

    materiaEditandoId = id;
    const botonGuardar = document.querySelector('.boton-guardar');
    const tituloFormulario = document.getElementById('titulo-formulario');
    const contenedorFormulario = document.getElementById('contenedor-formulario');

    if (botonGuardar) botonGuardar.textContent = "Actualizar";
    if (tituloFormulario) tituloFormulario.textContent = "Editar Materia";
    if (contenedorFormulario) contenedorFormulario.classList.remove('oculto');
}

function eliminarMateria(id) {
    materias = materias.filter(m => m.id !== id);

    if (materiaEditandoId === id) {
        materiaEditandoId = null;
        document.getElementById('formulario').reset();
        const botonGuardar = document.querySelector('.boton-guardar');
        const tituloFormulario = document.getElementById('titulo-formulario');
        const contenedorFormulario = document.getElementById('contenedor-formulario');
        if (botonGuardar) botonGuardar.textContent = "Guardar";
        if (tituloFormulario) tituloFormulario.textContent = "Nueva Materia";
        if (contenedorFormulario) contenedorFormulario.classList.add('oculto');
    }

    const totalPaginas = Math.max(1, Math.ceil(materias.length / registrosPorPagina));
    if (paginaActual > totalPaginas) {
        paginaActual = totalPaginas;
    }

    render();
}

function render() {
    const body = document.getElementById("table-body");
    const tableInfo = document.getElementById("table-info");
    const pagination = document.getElementById("pagination");

    body.innerHTML = "";

    if (materias.length === 0) {
        body.innerHTML = '<tr><td class="empty" colspan="4">No hay materias registradas.</td></tr>';
        if (tableInfo) tableInfo.textContent = "Mostrando 0 de 0 registros";
        if (pagination) pagination.innerHTML = "";
        return;
    }

    const materiasOrdenadas = [...materias].sort((a, b) => {
        const valorA = String(a[columnaOrden] ?? "").toLowerCase();
        const valorB = String(b[columnaOrden] ?? "").toLowerCase();
        if (valorA < valorB) return direccionOrden === "asc" ? -1 : 1;
        if (valorA > valorB) return direccionOrden === "asc" ? 1 : -1;
        return 0;
    });

    const totalRegistros = materiasOrdenadas.length;
    const totalPaginas = Math.ceil(totalRegistros / registrosPorPagina);
    const inicio = (paginaActual - 1) * registrosPorPagina;
    const fin = Math.min(inicio + registrosPorPagina, totalRegistros);
    const materiasPagina = materiasOrdenadas.slice(inicio, fin);

    materiasPagina.forEach(materia => {
        const fila = document.createElement("tr");
        [materia.nombre, materia.codigo, materia.color, "acciones"].forEach(value => {
            const columna = document.createElement("td");

            if (value === "acciones") {
                const botonEditar = document.createElement("button");
                botonEditar.classList.add('edit-button');
                botonEditar.type = "button";
                botonEditar.textContent = "Editar";
                botonEditar.addEventListener("click", () => editarMateria(materia.id));

                const botonEliminar = document.createElement("button");
                botonEliminar.classList.add('delete-button')
                botonEliminar.type = "button";
                botonEliminar.textContent = "Eliminar";
                botonEliminar.addEventListener("click", () => eliminarMateria(materia.id));

                columna.append(botonEditar, botonEliminar);
            } else {
                const texto = String(value ?? "");
                if (texto.startsWith("#")) {
                    const circuloColor = document.createElement("div");
                    circuloColor.classList.add("circuloColor");
                    circuloColor.setAttribute("style", "--color: " + texto);
                    columna.append(circuloColor);
                } else {
                    columna.textContent = texto;
                }
            }
            fila.append(columna);
        });
        body.append(fila);
    });

    if (tableInfo) {
        tableInfo.textContent = `Mostrando ${inicio + 1} a ${fin} de ${totalRegistros} registros`;
    }

    if (pagination) {
        pagination.innerHTML = "";
        for (let i = 1; i <= totalPaginas; i++) {
            const btnPagina = document.createElement("button");
            btnPagina.type = "button";
            btnPagina.textContent = i;
            if (i === paginaActual) btnPagina.classList.add("active");
            btnPagina.addEventListener("click", () => {
                paginaActual = i;
                render();
            });
            pagination.append(btnPagina);
        }
    }
}
