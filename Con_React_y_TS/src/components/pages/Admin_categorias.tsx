import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import CampoFormulario from "../molecules/CampoFormulario";
import type { Categoria } from "../molecules/FiltroCategoria";
import type { Especie } from "../molecules/SelectEspecie";
import { API, leerError } from "../../data/api";
import { obtenerUsuario } from "../../data/sesion";

// Categorías y especies: el admin agrega las opciones que después se eligen en otras páginas.
// - Una categoría nueva aparece en el filtro de Servicios y al crear un servicio o medicamento.
// - Una especie nueva aparece en Reservar hora, en el filtro de Medicamentos y al crear un medicamento.
function Admin_categorias() {
    const usuarioSesion = obtenerUsuario();
    const esAdmin = usuarioSesion !== null && usuarioSesion.rol === "Administrador";

    // Datos que vienen del backend (microservicio catalogo)
    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [especies, setEspecies] = useState<Especie[]>([]);

    // Formulario de categoría
    const [nombreCategoria, setNombreCategoria] = useState("");
    const [tipo, setTipo] = useState("Servicio");

    // Formulario de especie
    const [nombreEspecie, setNombreEspecie] = useState("");

    const [enviando, setEnviando] = useState(false);

    // Consulta las categorías y las especies al abrir la página
    useEffect(() => {
        fetch(API + "/api/categorias")
            .then((respuesta) => {
                if (!respuesta.ok) {
                    throw new Error("Error al consultar las categorías");
                }
                return respuesta.json();
            })
            .then((datos) => setCategorias(datos))
            .catch(() => alert("No se pudieron cargar las categorías"));

        fetch(API + "/api/especies")
            .then((respuesta) => {
                if (!respuesta.ok) {
                    throw new Error("Error al consultar las especies");
                }
                return respuesta.json();
            })
            .then((datos) => setEspecies(datos))
            .catch(() => alert("No se pudieron cargar las especies"));
    }, []);

    // Agrega una categoría de servicios o de medicamentos
    const agregarCategoria = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (nombreCategoria.trim() === "") {
            alert("Debe ingresar el nombre de la categoría");
            return;
        }
        if (nombreCategoria.trim().length > 30) {
            alert("La categoría no puede tener más de 30 caracteres");
            return;
        }

        setEnviando(true);

        try {
            const respuesta = await fetch(API + "/api/categorias?idUsuario=" + usuarioSesion?.id, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    nombre: nombreCategoria.trim(),
                    tipo: tipo,
                }),
            });
            if (!respuesta.ok) {
                alert(await leerError(respuesta));
                return;
            }
            const categoriaCreada: Categoria = await respuesta.json();
            setCategorias(categorias.concat(categoriaCreada));
            alert("Categoría agregada");
            setNombreCategoria("");
        } catch {
            alert("No se pudo conectar con el servidor");
        } finally {
            setEnviando(false);
        }
    };

    // Agrega una especie nueva (ej: Hurón)
    const agregarEspecie = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (nombreEspecie.trim() === "") {
            alert("Debe ingresar el nombre de la especie");
            return;
        }
        if (nombreEspecie.trim().length > 30) {
            alert("La especie no puede tener más de 30 caracteres");
            return;
        }

        setEnviando(true);

        try {
            const respuesta = await fetch(API + "/api/especies?idUsuario=" + usuarioSesion?.id, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    nombre: nombreEspecie.trim(),
                }),
            });
            if (!respuesta.ok) {
                alert(await leerError(respuesta));
                return;
            }
            const especieCreada: Especie = await respuesta.json();
            setEspecies(especies.concat(especieCreada));
            alert("Especie agregada");
            setNombreEspecie("");
        } catch {
            alert("No se pudo conectar con el servidor");
        } finally {
            setEnviando(false);
        }
    };

    // Las categorías se muestran separadas en dos tablas
    const categoriasServicios = categorias.filter((categoria) => categoria.tipo === "Servicio");
    const categoriasMedicamentos = categorias.filter((categoria) => categoria.tipo === "Medicamento");

    if (!esAdmin) {
        return (
            <div className = "container my-4">
                <h2 className = "fw-bold text-center" style = {{ color: "#2F3E46", fontSize: "40px" }}>Categorías y especies</h2>
                <p className = "text-center mt-4">Solo el administrador puede ver esta página. <a href = "/login">Iniciar sesión</a></p>
            </div>
        )
    }

    return (
        <div className = "container my-4">
            <h2 className = "fw-bold text-center" style = {{ color: "#2F3E46", fontSize: "40px" }}>Categorías y especies</h2>

            <h4 className = "mt-3 mb-4 text-center" style = {{ color: "#2F3E46" }}>Agrega nuevas categorías para servicios y medicamentos, o nuevas especies que atiende la clínica.</h4>

            <Link className = "btn btn-primary mb-3" to = "/admin">
                Volver al panel
            </Link>

            {/* En pantallas grandes: categorías a la izquierda y especies a la derecha */}
            <div className = "row g-4 text-start">
                <div className = "col-12 col-lg-6">
                    <div className = "card shadow-sm p-4 mb-4">
                        <h3 className = "fs-4 fw-bold mb-3">Nueva categoría</h3>

                        <form onSubmit = {agregarCategoria} noValidate>
                            <div className = "mb-3">
                                <label className = "form-label fw-bold" htmlFor = "tipo">
                                    Categoría de
                                </label>
                                <select
                                    id = "tipo"
                                    className = "form-select"
                                    value = {tipo}
                                    onChange = {(e) => setTipo(e.target.value)}
                                >
                                    <option value = "Servicio">Servicios</option>
                                    <option value = "Medicamento">Medicamentos</option>
                                </select>
                            </div>

                            <CampoFormulario
                                etiqueta = "Nombre de la categoría"
                                tipo = "text"
                                nombre = "nombreCategoria"
                                valor = {nombreCategoria}
                                alCambiar = {setNombreCategoria}
                            />

                            <div className = "text-center">
                                <button type = "submit" className = "btn btn-primary" disabled = {enviando}>
                                    {enviando ? "Enviando..." : "Agregar categoría"}
                                </button>
                            </div>
                        </form>
                    </div>

                    <div className = "row g-3">
                        <div className = "col-12 col-md-6">
                            <table className = "table table-bordered bg-white">
                                <thead>
                                    <tr>
                                        <th>Categorías de servicios</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {categoriasServicios.map((categoria) => (
                                        <tr key = {categoria.id}>
                                            <td>{categoria.nombre}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className = "col-12 col-md-6">
                            <table className = "table table-bordered bg-white">
                                <thead>
                                    <tr>
                                        <th>Categorías de medicamentos</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {categoriasMedicamentos.map((categoria) => (
                                        <tr key = {categoria.id}>
                                            <td>{categoria.nombre}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className = "col-12 col-lg-6">
                    <div className = "card shadow-sm p-4 mb-4">
                        <h3 className = "fs-4 fw-bold mb-3">Nueva especie</h3>

                        <form onSubmit = {agregarEspecie} noValidate>
                            <CampoFormulario
                                etiqueta = "Nombre de la especie"
                                tipo = "text"
                                nombre = "nombreEspecie"
                                valor = {nombreEspecie}
                                alCambiar = {setNombreEspecie}
                            />

                            <div className = "text-center">
                                <button type = "submit" className = "btn btn-primary" disabled = {enviando}>
                                    {enviando ? "Enviando..." : "Agregar especie"}
                                </button>
                            </div>
                        </form>
                    </div>

                    <table className = "table table-bordered bg-white">
                        <thead>
                            <tr>
                                <th>Especies que atiende la clínica</th>
                            </tr>
                        </thead>
                        <tbody>
                            {especies.map((especie) => (
                                <tr key = {especie.id}>
                                    <td>{especie.nombre}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

export default Admin_categorias
