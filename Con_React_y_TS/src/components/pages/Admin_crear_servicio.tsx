import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import CampoFormulario from "../molecules/CampoFormulario";
import type { Servicio } from "../molecules/CardServicio";
import { API, leerError } from "../../data/api";
import { obtenerUsuario } from "../../data/sesion";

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

function Admin_crear_servicio() {
    const usuarioSesion = obtenerUsuario();
    const esAdmin = usuarioSesion !== null && usuarioSesion.rol === "Administrador";

    const [servicios, setServicios] = useState<Servicio[]>([]);
    const [nombre, setNombre] = useState("");
    const [descripcion, setDescripcion] = useState("");
    const [categoria, setCategoria] = useState("Consultas");
    const [precio, setPrecio] = useState("");
    const [imagen, setImagen] = useState(IMAGENES_SERVICIOS[0]);
    const [enviando, setEnviando] = useState(false);

    useEffect(() => {
        if (!esAdmin) return;

        fetch(API + "/api/servicios")
            .then((respuesta) => {
                if (!respuesta.ok) {
                    throw new Error("Error al consultar los servicios");
                }
                return respuesta.json();
            })
            .then((datos: Servicio[]) => setServicios(datos))
            .catch(() => alert("No se pudieron cargar los servicios"));
    }, [esAdmin]);

    const limpiarFormulario = () => {
        setNombre("");
        setDescripcion("");
        setCategoria("Consultas");
        setPrecio("");
        setImagen(IMAGENES_SERVICIOS[0]);
    };

    const crearServicio = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const precioNum = Number(precio);

        if (nombre.trim() === "") {
            alert("Debe ingresar el nombre del servicio");
            return;
        }
        if (descripcion.trim() === "") {
            alert("Debe ingresar la descripción del servicio");
            return;
        }
        if (categoria.trim() === "") {
            alert("Debe ingresar la categoría del servicio");
            return;
        }
        if (!Number.isInteger(precioNum) || precioNum <= 0) {
            alert("El precio debe ser un número entero mayor a 0, sin decimales");
            return;
        }
        if (imagen.trim() === "") {
            alert("Debe ingresar o seleccionar una ruta de imagen");
            return;
        }

        setEnviando(true);
        try {
            const respuesta = await fetch(
                API + "/api/servicios?idUsuario=" + usuarioSesion?.id,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        nombre: nombre.trim(),
                        descripcion: descripcion.trim(),
                        categoria: categoria.trim(),
                        precio: precioNum,
                        imagen: imagen.trim(),
                    }),
                }
            );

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

    if (!esAdmin) {
        return (
            <div className="container my-4">
                <h2 className="fw-bold text-center" style={{ color: "#2F3E46", fontSize: "40px" }}>
                    Nuevo servicio
                </h2>
                <p className="text-center mt-4">
                    Solo el administrador puede ver esta página. <a href="/login">Iniciar sesión</a>
                </p>
            </div>
        );
    }

    return (
        <div className="container my-4">
            <h2 className="fw-bold text-center" style={{ color: "#2F3E46", fontSize: "40px" }}>
                Nuevo servicio
            </h2>

            <h4 className="mt-3 mb-4 text-center" style={{ color: "#2F3E46" }}>
                Registra un nuevo servicio veterinario en el catálogo.
            </h4>

            <div className="row justify-content-center">
                <div className="col-12 col-md-10 col-lg-8">
                    <Link className="btn btn-primary mb-3" to="/admin">
                        Volver al panel
                    </Link>

                    <div className="card shadow-sm p-4 mb-4 text-start">
                        <form onSubmit={crearServicio} noValidate>
                            <CampoFormulario
                                etiqueta="Nombre"
                                tipo="text"
                                nombre="nombre"
                                valor={nombre}
                                alCambiar={setNombre}
                            />

                            <CampoFormulario
                                etiqueta="Descripción"
                                tipo="text"
                                nombre="descripcion"
                                valor={descripcion}
                                alCambiar={setDescripcion}
                            />

                            <CampoFormulario
                                etiqueta="Categoría"
                                tipo="text"
                                nombre="categoria"
                                valor={categoria}
                                alCambiar={setCategoria}
                            />

                            <CampoFormulario
                                etiqueta="Precio"
                                tipo="number"
                                nombre="precio"
                                valor={precio}
                                alCambiar={setPrecio}
                            />

                            <div className="mb-3">
                                <label className="form-label fw-bold" htmlFor="selectorImagenServicio">
                                    Imagen disponible
                                </label>
                                <select
                                    id="selectorImagenServicio"
                                    className="form-select mb-2"
                                    value={IMAGENES_SERVICIOS.includes(imagen) ? imagen : ""}
                                    onChange={(e) => {
                                        if (e.target.value) setImagen(e.target.value);
                                    }}
                                >
                                    {IMAGENES_SERVICIOS.map((ruta) => (
                                        <option key={ruta} value={ruta}>
                                            {ruta}
                                        </option>
                                    ))}
                                </select>

                                <CampoFormulario
                                    etiqueta="Ruta de imagen"
                                    tipo="text"
                                    nombre="imagen"
                                    valor={imagen}
                                    alCambiar={setImagen}
                                />
                            </div>

                            <div className="text-center">
                                <button type="submit" className="btn btn-primary" disabled={enviando}>
                                    {enviando ? "Enviando..." : "Agregar servicio"}
                                </button>
                            </div>
                        </form>
                    </div>

                    <div className="table-responsive">
                        <table className="table table-bordered align-middle bg-white">
                            <thead>
                                <tr>
                                    <th>Nombre</th>
                                    <th>Categoría</th>
                                    <th>Precio</th>
                                </tr>
                            </thead>
                            <tbody>
                                {servicios.map((servicio) => (
                                    <tr key={servicio.id}>
                                        <td>{servicio.nombre}</td>
                                        <td>{servicio.categoria}</td>
                                        <td>${servicio.precio}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Admin_crear_servicio;