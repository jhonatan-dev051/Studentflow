let tareas = [];
let subtareas = [];
let recordatorios = [];

let tipoEditando = null; // "tarea" | "subtarea" | "recordatorio" | null
let itemEditandoId = null;

let paginaActual = 1;
let registrosPorPagina = 10;
let columnaOrden = "titulo";
let direccionOrden = "asc";

async function cargarTareas() {
    const bodyTareas = document.getElementById("table-body-tareas") || document.getElementById("table-body");
    const bodySubtareas = document.getElementById("table-body-subtareas");
    const bodyRecordatorios = document.getElementById("table-body-recordatorios");

    try {
        const [respTareas, respSubtareas, respRecordatorios] = await Promise.all([
            fetch('./datos/tareas.json'),
            fetch('./datos/subtareas.json'),
            fetch('./datos/recordatorios.json')
        ]);

        const datosTareas = await respTareas.json();
        const datosSubtareas = await respSubtareas.json();
        const datosRecordatorios = await respRecordatorios.json();

        tareas = datosTareas.map(tarea => ({
            id: tarea.id,
            materiaId: tarea.materiaId,
            titulo: tarea.titulo,
            descripcion: tarea.descripcion,
            fechaEntrega: tarea.fechaEntrega,
            horaEntrega: tarea.horaEntrega,
            prioridad: tarea.prioridad,
            estado: tarea.estado,

        }));

        subtareas = datosSubtareas.map(sub => ({
            id: sub.id,
            tareaId: sub.tareaId,
            titulo: sub.titulo,
            estado: sub.estado,
            orden: sub.orden
        }));

        recordatorios = datosRecordatorios.map(rec => ({
            id: rec.id,
            tareaId: rec.tareaId,
            mensaje: rec.mensaje,
            fechaHora: rec.fechaHora,
            leido: rec.leido
        }));

        render();
        renderSubtareas();
        renderRecordatorios();
    } catch (error) {
        if (bodyTareas) {
            bodyTareas.innerHTML = '<tr><td class="empty" colspan="5">Error al cargar las tareas.</td></tr>';
        }
        if (bodySubtareas) {
            bodySubtareas.innerHTML = '<tr><td class="empty" colspan="5">Error al cargar las subtareas.</td></tr>';
        }
        if (bodyRecordatorios) {
            bodyRecordatorios.innerHTML = '<tr><td class="empty" colspan="5">Error al cargar los recordatorios.</td></tr>';
        }
    }
}

function resetearEstadoFormulario() {
    const formulario = document.getElementById('formulario');
    const botonGuardar = document.querySelector('.boton-guardar');
    const tituloFormulario = document.getElementById('titulo-formulario');
    const contenedorFormulario = document.getElementById('contenedor-formulario');

    tipoEditando = null;
    itemEditandoId = null;

    if (formulario) formulario.reset();
    if (botonGuardar) botonGuardar.textContent = "Guardar";
    if (tituloFormulario) tituloFormulario.textContent = "Nueva Tarea";
    if (contenedorFormulario) contenedorFormulario.classList.add('oculto');
}

function iniciarTareas() {
    cargarTareas();

    const formulario = document.getElementById('formulario');
    const contenedorFormulario = document.getElementById('contenedor-formulario');
    const tituloFormulario = document.getElementById('titulo-formulario');
    const btnMostrarForm = document.getElementById('btn-mostrar-form');
    const botonGuardar = document.querySelector('.boton-guardar');
    const botonCancelar = document.querySelector('.boton-cancelar');
    const selectPageSize = document.getElementById('page-size-tareas') || document.getElementById('page-size');
    const botonesOrden = document.querySelectorAll('.sort-button[data-tabla="tareas"], .sort-button');

    if (btnMostrarForm) {
        btnMostrarForm.addEventListener('click', () => {
            const estabaOculto = contenedorFormulario?.classList.contains('oculto');
            resetearEstadoFormulario();
            if (estabaOculto && contenedorFormulario) {
                contenedorFormulario.classList.remove('oculto');
            }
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
            const campo1 = document.getElementById('titulo')?.value.trim() || document.getElementById('titulo-tarea')?.value.trim() || "";
            const campo2 = document.getElementById('descripcion')?.value.trim() || document.getElementById('descripcion-tarea')?.value.trim() || "";
            const fechaEntrega = document.getElementById('fechaEntrega')?.value.trim() || document.getElementById('fecha-entrega')?.value.trim() || "";
            const horaEntrega = document.getElementById('horaEntrega')?.value.trim() || document.getElementById('hora-entrega')?.value.trim() || "23:59:00";
            const prioridad = document.getElementById('prioridad')?.value.trim() || document.getElementById('prioridad-tarea')?.value.trim() || "media";

            if (tipoEditando === "subtarea" && itemEditandoId !== null) {
                const index = subtareas.findIndex(s => s.id === itemEditandoId);
                if (index !== -1) {
                    subtareas[index] = {
                        ...subtareas[index],
                        titulo: campo1 || subtareas[index].titulo,
                        estado: campo2 || subtareas[index].estado
                    };
                }
                resetearEstadoFormulario();
                renderSubtareas();
                return;
            }

            if (tipoEditando === "recordatorio" && itemEditandoId !== null) {
                const index = recordatorios.findIndex(r => r.id === itemEditandoId);
                if (index !== -1) {
                    recordatorios[index] = {
                        ...recordatorios[index],
                        mensaje: campo1 || recordatorios[index].mensaje,
                        fechaHora: campo2 || recordatorios[index].fechaHora
                    };
                }
                resetearEstadoFormulario();
                renderRecordatorios();
                return;
            }

            if (!campo1 || !fechaEntrega) return;

            if (tipoEditando === "tarea" && itemEditandoId !== null) {
                const index = tareas.findIndex(t => t.id === itemEditandoId);
                if (index !== -1) {
                    tareas[index] = {
                        ...tareas[index],
                        id: itemEditandoId,
                        titulo: campo1,
                        descripcion: campo2,
                        fechaEntrega,
                        horaEntrega,
                        prioridad
                    };
                }
            } else {
                tareas.push({
                    id: Date.now(),
                    materiaId: 1,
                    titulo: campo1,
                    descripcion: campo2,
                    fechaEntrega,
                    horaEntrega,
                    prioridad,
                    estado: "pendiente",

                });
            }

            resetearEstadoFormulario();
            render();
        });
    }

    if (botonCancelar) {
        botonCancelar.addEventListener('click', () => {
            resetearEstadoFormulario();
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

function abrirFormularioEdicion(tituloTexto) {
    const botonGuardar = document.querySelector('.boton-guardar');
    const tituloFormulario = document.getElementById('titulo-formulario');
    const contenedorFormulario = document.getElementById('contenedor-formulario');

    if (botonGuardar) botonGuardar.textContent = "Actualizar";
    if (tituloFormulario) tituloFormulario.textContent = tituloTexto;
    if (contenedorFormulario) contenedorFormulario.classList.remove('oculto');
}

function editarTarea(id) {
    const tarea = tareas.find(t => t.id === id);
    if (!tarea) return;

    tipoEditando = "tarea";
    itemEditandoId = id;

    const inputTitulo = document.getElementById('titulo') || document.getElementById('titulo-tarea');
    const inputDescripcion = document.getElementById('descripcion') || document.getElementById('descripcion-tarea');
    const inputFecha = document.getElementById('fechaEntrega') || document.getElementById('fecha-entrega');
    const inputHora = document.getElementById('horaEntrega') || document.getElementById('hora-entrega');
    const inputPrioridad = document.getElementById('prioridad') || document.getElementById('prioridad-tarea');

    if (inputTitulo) inputTitulo.value = tarea.titulo;
    if (inputDescripcion) inputDescripcion.value = tarea.descripcion;
    if (inputFecha) inputFecha.value = tarea.fechaEntrega;
    if (inputHora) inputHora.value = tarea.horaEntrega;
    if (inputPrioridad) inputPrioridad.value = tarea.prioridad;

    abrirFormularioEdicion("Editar Tarea");
}

function editarSubtarea(id) {
    const sub = subtareas.find(s => s.id === id);
    if (!sub) return;

    tipoEditando = "subtarea";
    itemEditandoId = id;

    const inputTitulo = document.getElementById('titulo') || document.getElementById('titulo-tarea');
    const inputDescripcion = document.getElementById('descripcion') || document.getElementById('descripcion-tarea');

    if (inputTitulo) inputTitulo.value = sub.titulo;
    if (inputDescripcion) inputDescripcion.value = sub.estado;

    abrirFormularioEdicion("Editar Subtarea");
}

function editarRecordatorio(id) {
    const rec = recordatorios.find(r => r.id === id);
    if (!rec) return;

    tipoEditando = "recordatorio";
    itemEditandoId = id;

    const inputTitulo = document.getElementById('titulo') || document.getElementById('titulo-tarea');
    const inputDescripcion = document.getElementById('descripcion') || document.getElementById('descripcion-tarea');

    if (inputTitulo) inputTitulo.value = rec.mensaje;
    if (inputDescripcion) inputDescripcion.value = rec.fechaHora;

    abrirFormularioEdicion("Editar Recordatorio");
}

function eliminarTarea(id) {
    tareas = tareas.filter(t => t.id !== id);

    if (tipoEditando === "tarea" && itemEditandoId === id) {
        resetearEstadoFormulario();
    }

    const totalPaginas = Math.max(1, Math.ceil(tareas.length / registrosPorPagina));
    if (paginaActual > totalPaginas) {
        paginaActual = totalPaginas;
    }

    render();
}

function eliminarSubtarea(id) {
    subtareas = subtareas.filter(s => s.id !== id);

    if (tipoEditando === "subtarea" && itemEditandoId === id) {
        resetearEstadoFormulario();
    }

    renderSubtareas();
}

function eliminarRecordatorio(id) {
    recordatorios = recordatorios.filter(r => r.id !== id);

    if (tipoEditando === "recordatorio" && itemEditandoId === id) {
        resetearEstadoFormulario();
    }

    renderRecordatorios();
}

function crearBotonesAccion(onEditar, onEliminar) {
    const columna = document.createElement("td");
    columna.classList.add('row-actions');

    const botonEditar = document.createElement("button");
    botonEditar.classList.add('action-button', 'edit-button');
    botonEditar.type = "button";
    botonEditar.textContent = "Editar";
    if (onEditar) botonEditar.addEventListener("click", onEditar);

    const botonEliminar = document.createElement("button");
    botonEliminar.classList.add('action-button', 'delete-button');
    botonEliminar.type = "button";
    botonEliminar.textContent = "Eliminar";
    if (onEliminar) botonEliminar.addEventListener("click", onEliminar);

    columna.append(botonEditar, botonEliminar);
    return columna;
}

function render() {
    const body = document.getElementById("table-body-tareas") || document.getElementById("table-body");
    const tableInfo = document.getElementById("table-info-tareas") || document.getElementById("table-info");
    const pagination = document.getElementById("pagination-tareas") || document.getElementById("pagination");

    if (!body) return;
    body.innerHTML = "";

    if (tareas.length === 0) {
        body.innerHTML = '<tr><td class="empty" colspan="5">No hay tareas registradas.</td></tr>';
        if (tableInfo) tableInfo.textContent = "Mostrando 0 de 0 registros";
        if (pagination) pagination.innerHTML = "";
        return;
    }

    const tareasOrdenadas = [...tareas].sort((a, b) => {
        const valorA = String(a[columnaOrden] ?? "").toLowerCase();
        const valorB = String(b[columnaOrden] ?? "").toLowerCase();
        if (valorA < valorB) return direccionOrden === "asc" ? -1 : 1;
        if (valorA > valorB) return direccionOrden === "asc" ? 1 : -1;
        return 0;
    });

    const totalRegistros = tareasOrdenadas.length;
    const totalPaginas = Math.ceil(totalRegistros / registrosPorPagina);
    const inicio = (paginaActual - 1) * registrosPorPagina;
    const fin = Math.min(inicio + registrosPorPagina, totalRegistros);
    const tareasPagina = tareasOrdenadas.slice(inicio, fin);

    tareasPagina.forEach(tarea => {
        const fila = document.createElement("tr");
        [
            tarea.titulo,
            tarea.descripcion,
            `${tarea.fechaEntrega} ${tarea.horaEntrega}`,
            tarea.prioridad,
            "acciones"
        ].forEach(value => {
            if (value === "acciones") {
                fila.append(crearBotonesAccion(() => editarTarea(tarea.id), () => eliminarTarea(tarea.id)));
            } else {
                const columna = document.createElement("td");
                columna.textContent = String(value ?? "");
                fila.append(columna);
            }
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

function renderSubtareas() {
    const body = document.getElementById("table-body-subtareas");
    const tableInfo = document.getElementById("table-info-subtareas");
    if (!body) return;
    body.innerHTML = "";

    if (subtareas.length === 0) {
        body.innerHTML = '<tr><td class="empty" colspan="5">No hay subtareas registradas.</td></tr>';
        if (tableInfo) tableInfo.textContent = "Mostrando 0 de 0 registros";
        return;
    }

    subtareas.forEach(sub => {
        const fila = document.createElement("tr");
        [sub.orden, sub.tareaId, sub.titulo, sub.estado, "acciones"].forEach(value => {
            if (value === "acciones") {
                fila.append(crearBotonesAccion(() => editarSubtarea(sub.id), () => eliminarSubtarea(sub.id)));
            } else {
                const columna = document.createElement("td");
                columna.textContent = String(value ?? "");
                fila.append(columna);
            }
        });
        body.append(fila);
    });

    if (tableInfo) {
        tableInfo.textContent = `Mostrando 1 a ${subtareas.length} de ${subtareas.length} registros`;
    }
}

function renderRecordatorios() {
    const body = document.getElementById("table-body-recordatorios");
    const tableInfo = document.getElementById("table-info-recordatorios");
    if (!body) return;
    body.innerHTML = "";

    if (recordatorios.length === 0) {
        body.innerHTML = '<tr><td class="empty" colspan="5">No hay recordatorios registrados.</td></tr>';
        if (tableInfo) tableInfo.textContent = "Mostrando 0 de 0 registros";
        return;
    }

    recordatorios.forEach(rec => {
        const fila = document.createElement("tr");
        [rec.tareaId, rec.mensaje, rec.fechaHora, rec.leido ? "Sí" : "No", "acciones"].forEach(value => {
            if (value === "acciones") {
                fila.append(crearBotonesAccion(() => editarRecordatorio(rec.id), () => eliminarRecordatorio(rec.id)));
            } else {
                const columna = document.createElement("td");
                columna.textContent = String(value ?? "");
                fila.append(columna);
            }
        });
        body.append(fila);
    });

    if (tableInfo) {
        tableInfo.textContent = `Mostrando 1 a ${recordatorios.length} de ${recordatorios.length} registros`;
    }
}
