import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import CampoFormulario from "../molecules/CampoFormulario";
import type { Servicio } from "../molecules/CardServicio";
import type { Categoria } from "../molecules/FiltroCategoria";
import { API, leerError } from "../../data/api";
import { obtenerUsuario } from "../../data/sesion";

// Imágenes que ya existen en public/img/Servicios
const IMAGENES_SERVICIOS = [
    "/img/Servicios/consulta.jpg",
    "/img/Servicios/cirugia.jpg",
    "/img/Servicios/vacuna-perro.jpg",
    "/img/Servicios/vacuna-gato.jpg",
    "/img/Servicios/vacuna-cachorro.jpg",
    "/img/Servicios/desparasitacion-perro.jpg",
    "/img/Servicios/desparasitacion-gato.jpg",
    "/img/Servicios/dental.jpg",
    "/img/Servicios/ecografia.jpg",
    "/img/Servicios/radiografia.jpg",
    "/img/Servicios/laboratorio.jpg",
    "/img/Servicios/urgencia.jpg",
    "/img/Servicios/hospitalizacion.jpg",
    "/img/Servicios/postoperatorio.jpg",
    "/img/Servicios/esterilizacion-perro.jpg",
    "/img/Servicios/esterilizacion-gato.jpg",
    "/img/Servicios/cesarea.jpg",
    "/img/Servicios/microchip.jpg",
    "/img/Servicios/pipeta.jpg",
    "/img/Servicios/segunda-opinion.jpg",
    "/img/Servicios/unas.jpg",
    "/img/Servicios/ave-conejo.jpg",
];

// Mantenedor de servicios: el admin crea servicios nuevos y los activa o desactiva.
// Desactivar no borra: el servicio deja de verse en la página, pero las citas antiguas lo siguen mostrando.
function Admin_crear_servicio() {
    const usuarioSesion = obtenerUsuario();
    const esAdmin = usuarioSesion !== null && usuarioSesion.rol === "Administrador";

    // Todos los servicios (activos y desactivados) y las categorías de servicios, vienen del backend
    const [servicios, setServicios] = useState<Servicio[]>([]);
    const [categorias, setCategorias] = useState<Categoria[]>([]);

    // Estados del formulario
    const [nombre, setNombre] = useState("");
    const [descripcion, setDescripcion] = useState("");
    const [categoria, setCategoria] = useState("");
    const [precio, setPrecio] = useState("");
    const [imagen, setImagen] = useState(IMAGENES_SERVICIOS[0]);
    const [enviando, setEnviando] = useState(false);

    // Consulta los servicios y las categorías al abrir la página
    useEffect(() => {
        // incluirInactivos=true: el admin también ve los desactivados, para poder activarlos otra vez
        fetch(API + "/api/servicios?incluirInactivos=true")
            .then((respuesta) => {
                if (!respuesta.ok) {
                    throw new Error("Error al consultar los servicios");
                }
                return respuesta.json();
            })
            .then((datos) => setServicios(datos))
            .catch(() => alert("No se pudieron cargar los servicios"));

        // Las categorías se crean en Admin > Categorías y especies
        fetch(API + "/api/categorias?tipo=Servicio")
            .then((respuesta) => {
                if (!respuesta.ok) {
                    throw new Error("Error al consultar las categorías");
                }
                return respuesta.json();
            })
            .then((datos) => setCategorias(datos))
            .catch(() => alert("No se pudieron cargar las categorías"));
    }, []);

    // Deja el formulario vacío otra vez
    const limpiarFormulario = () => {
        setNombre("");
        setDescripcion("");
        setCategoria("");
        setPrecio("");
        setImagen(IMAGENES_SERVICIOS[0]);
    };

    // Valida los datos y crea el servicio.
    // Se manda ?idUsuario= para que el backend revise que sea el administrador
    const crearServicio = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        const precioNumero = Number(precio);

        if (nombre.trim() === "") {
            alert("Debe ingresar el nombre del servicio");
            return;
        }
        if (nombre.trim().length > 100) {
            alert("El nombre no puede tener más de 100 caracteres");
            return;
        }
        if (descripcion.trim() === "") {
            alert("Debe ingresar la descripción del servicio");
            return;
        }
        if (descripcion.trim().length > 255) {
            alert("La descripción no puede tener más de 255 caracteres");
            return;
        }
        if (categoria === "") {
            alert("Debe elegir una categoría");
            return;
        }
        if (precio === "" || precioNumero <= 0) {
            alert("El precio debe ser mayor a 0");
            return;
        }
        // Los precios son en pesos, así que no llevan decimales
        if (!Number.isInteger(precioNumero)) {
            alert("El precio debe ser un número entero, sin decimales");
            return;
        }
        if (precioNumero > 10000000) {
            alert("El precio no puede ser mayor a $10000000");
            return;
        }

        setEnviando(true);

        try {
            const respuesta = await fetch(API + "/api/servicios?idUsuario=" + usuarioSesion?.id, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    nombre: nombre.trim(),
                    descripcion: descripcion.trim(),
                    categoria: categoria,
                    precio: precioNumero,
                    imagen: imagen,
                }),
            });
            if (!respuesta.ok) {
                alert(await leerError(respuesta));
                return;
            }
            const servicioCreado: Servicio = await respuesta.json();
            setServicios(servicios.concat(servicioCreado));
            alert("Servicio creado");
            limpiarFormulario();
        } catch {
            alert("No se pudo conectar con el servidor");
        } finally {
            setEnviando(false);
        }
    };

    // Activa o desactiva un servicio (no se borra)
    const cambiarActivo = async (servicio: Servicio) => {
        const nuevoEstado = !servicio.activo;
        if (!nuevoEstado && !confirm("¿Seguro que quiere desactivar " + servicio.nombre + "? Ya no se podrá reservar.")) {
            return;
        }
        try {
            const respuesta = await fetch(API + "/api/servicios/" + servicio.id + "/activo?activo=" + nuevoEstado + "&idUsuario=" + usuarioSesion?.id, { method: "PUT" });
            if (!respuesta.ok) {
                alert(await leerError(respuesta));
                return;
            }
            const servicioGuardado: Servicio = await respuesta.json();
            // Reemplaza en la tabla el servicio que cambió
            setServicios(servicios.map((item) => {
                if (item.id === servicioGuardado.id) {
                    return servicioGuardado;
                }
                return item;
            }));
        } catch {
            alert("No se pudo conectar con el servidor");
        }
    };

    if (!esAdmin) {
        return (
            <div className = "container my-4">
                <h2 className = "fw-bold text-center" style = {{ color: "#2F3E46", fontSize: "40px" }}>Mantenedor de servicios</h2>
                <p className = "text-center mt-4">Solo el administrador puede ver esta página. <a href = "/login">Iniciar sesión</a></p>
            </div>
        )
    }

    return (
        <div className = "container my-4">
            <h2 className = "fw-bold text-center" style = {{ color: "#2F3E46", fontSize: "40px" }}>Mantenedor de servicios</h2>

            <h4 className = "mt-3 mb-4 text-center" style = {{ color: "#2F3E46" }}>Agrega servicios nuevos o desactiva los que la clínica ya no ofrece.</h4>

            <div className = "row justify-content-center">
                <div className = "col-12 col-md-10 col-lg-8">

                    <Link className = "btn btn-primary mb-3" to = "/admin">
                        Volver al panel
                    </Link>

                    <div className = "card shadow-sm p-4 mb-4 text-start">
                        <h3 className = "fs-4 fw-bold mb-3">Nuevo servicio</h3>

                        <form onSubmit = {crearServicio} noValidate>
                            <CampoFormulario
                                etiqueta = "Nombre"
                                tipo = "text"
                                nombre = "nombre"
                                valor = {nombre}
                                alCambiar = {setNombre}
                            />

                            <CampoFormulario
                                etiqueta = "Descripción"
                                tipo = "text"
                                nombre = "descripcion"
                                valor = {descripcion}
                                alCambiar = {setDescripcion}
                            />

                            <div className = "mb-3">
                                <label className = "form-label fw-bold" htmlFor = "categoria">
                                    Categoría
                                </label>
                                <select
                                    id = "categoria"
                                    className = "form-select"
                                    value = {categoria}
                                    onChange = {(e) => setCategoria(e.target.value)}
                                >
                                    <option value = "">Seleccione una categoría</option>
                                    {categorias.map((item) => (
                                        <option key = {item.id} value = {item.nombre}>{item.nombre}</option>
                                    ))}
                                </select>
                            </div>

                            <CampoFormulario
                                etiqueta = "Precio"
                                tipo = "number"
                                nombre = "precio"
                                valor = {precio}
                                alCambiar = {setPrecio}
                            />

                            <div className = "mb-3">
                                <label className = "form-label fw-bold" htmlFor = "imagen">
                                    Imagen
                                </label>
                                <select
                                    id = "imagen"
                                    className = "form-select"
                                    value = {imagen}
                                    onChange = {(e) => setImagen(e.target.value)}
                                >
                                    {IMAGENES_SERVICIOS.map((ruta) => (
                                        <option key = {ruta} value = {ruta}>{ruta}</option>
                                    ))}
                                </select>
                                {/* Vista previa de la imagen elegida */}
                                <img src = {imagen} alt = "Vista previa" className = "mt-2 rounded" style = {{ height: "100px", objectFit: "cover" }} />
                            </div>

                            <div className = "text-center">
                                <button type = "submit" className = "btn btn-primary" disabled = {enviando}>
                                    {enviando ? "Enviando..." : "Agregar servicio"}
                                </button>
                            </div>
                        </form>
                    </div>

                    <div className = "table-responsive">
                        <table className = "table table-bordered align-middle bg-white">
                            <thead>
                                <tr>
                                    <th>Nombre</th>
                                    <th>Categoría</th>
                                    <th>Precio</th>
                                    <th>Estado</th>
                                    <th>Acción</th>
                                </tr>
                            </thead>
                            <tbody>
                                {servicios.map((servicio) => (
                                    <tr key = {servicio.id}>
                                        <td>{servicio.nombre}</td>
                                        <td>{servicio.categoria}</td>
                                        <td>${servicio.precio}</td>
                                        <td>
                                            <span className = {servicio.activo ? "badge bg-success" : "badge bg-secondary"}>
                                                {servicio.activo ? "Activo" : "Desactivado"}
                                            </span>
                                        </td>
                                        <td>
                                            <button className = {servicio.activo ? "btn btn-danger btn-sm" : "btn btn-success btn-sm"} onClick = {() => cambiarActivo(servicio)}>
                                                {servicio.activo ? "Desactivar" : "Activar"}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Admin_crear_servicio
