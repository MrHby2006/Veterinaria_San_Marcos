import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import CampoFormulario from "../molecules/CampoFormulario";
import type { Medicamento } from "../molecules/CardMedicamento";
import type { Categoria } from "../molecules/FiltroCategoria";
import type { Especie } from "../molecules/SelectEspecie";
import { API, leerError } from "../../data/api";
import { obtenerUsuario } from "../../data/sesion";

// Imágenes que ya existen en public/img/Medicamentos
const IMAGENES_MEDICAMENTOS = [
    "/img/Medicamentos/Amoxibay.jpg",
    "/img/Medicamentos/Apoquel.jpg",
    "/img/Medicamentos/Bravecto.jpg",
    "/img/Medicamentos/Carprofen_50mg.jpg",
    "/img/Medicamentos/Clorhexidina.jpg",
    "/img/Medicamentos/Condrovet.jpg",
    "/img/Medicamentos/Drontal_Plus.jpg",
    "/img/Medicamentos/Ernox.jpg",
    "/img/Medicamentos/Felocell.jpg",
    "/img/Medicamentos/Malaseb.jpg",
    "/img/Medicamentos/Meloxicam_1mg.jpg",
    "/img/Medicamentos/Metrobay.jpg",
    "/img/Medicamentos/Milbemax_Gato.jpg",
    "/img/Medicamentos/Nexgard.jpg",
    "/img/Medicamentos/Nobivac.jpg",
    "/img/Medicamentos/Omega.jpg",
    "/img/Medicamentos/Omeprazol_10mg.jpg",
    "/img/Medicamentos/Probifor.jpg",
    "/img/Medicamentos/Rabies.jpg",
    "/img/Medicamentos/Revolution_Plus.jpg",
    "/img/Medicamentos/Tramadol.jpg",
    "/img/Medicamentos/Vetmedin.jpg",
];

// Mantenedor de medicamentos: el admin crea medicamentos nuevos, repone stock y los activa o desactiva.
// Desactivar no borra: deja de verse en la tienda, pero las compras antiguas lo siguen mostrando.
function Admin_crear_medicamento() {
    const usuarioSesion = obtenerUsuario();
    const esAdmin = usuarioSesion !== null && usuarioSesion.rol === "Administrador";

    // Datos que vienen del backend
    const [medicamentos, setMedicamentos] = useState<Medicamento[]>([]);
    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [especies, setEspecies] = useState<Especie[]>([]);

    // Estados del formulario de nuevo medicamento
    const [nombreComercial, setNombreComercial] = useState("");
    const [principioActivo, setPrincipioActivo] = useState("");
    const [presentacion, setPresentacion] = useState("");
    const [categoria, setCategoria] = useState("");
    const [precio, setPrecio] = useState("");
    const [stock, setStock] = useState("");
    const [imagen, setImagen] = useState(IMAGENES_MEDICAMENTOS[0]);
    const [especiesElegidas, setEspeciesElegidas] = useState<number[]>([]); // ids de las especies marcadas
    const [enviando, setEnviando] = useState(false);

    // Estados del formulario de reponer stock
    const [idReponer, setIdReponer] = useState("");
    const [cantidadReponer, setCantidadReponer] = useState("");

    // Consulta los medicamentos, las categorías y las especies al abrir la página
    useEffect(() => {
        // incluirInactivos=true: el admin también ve los desactivados, para poder activarlos otra vez
        fetch(API + "/api/medicamentos?incluirInactivos=true")
            .then((respuesta) => {
                if (!respuesta.ok) {
                    throw new Error("Error al consultar los medicamentos");
                }
                return respuesta.json();
            })
            .then((datos) => setMedicamentos(datos))
            .catch(() => alert("No se pudieron cargar los medicamentos"));

        // Las categorías y especies se crean en Admin > Categorías y especies
        fetch(API + "/api/categorias?tipo=Medicamento")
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

    // Marca o desmarca una especie en los checkbox
    const marcarEspecie = (id: number) => {
        if (especiesElegidas.includes(id)) {
            setEspeciesElegidas(especiesElegidas.filter((idEspecie) => idEspecie !== id));
        } else {
            setEspeciesElegidas(especiesElegidas.concat(id));
        }
    };

    // Reemplaza en la tabla el medicamento que cambió (stock o estado)
    const actualizarEnTabla = (medicamentoGuardado: Medicamento) => {
        setMedicamentos(medicamentos.map((item) => {
            if (item.id === medicamentoGuardado.id) {
                return medicamentoGuardado;
            }
            return item;
        }));
    };

    // Deja el formulario vacío otra vez
    const limpiarFormulario = () => {
        setNombreComercial("");
        setPrincipioActivo("");
        setPresentacion("");
        setCategoria("");
        setPrecio("");
        setStock("");
        setImagen(IMAGENES_MEDICAMENTOS[0]);
        setEspeciesElegidas([]);
    };

    // Valida los datos y crea el medicamento.
    // Se manda ?idUsuario= para que el backend revise que sea el administrador
    const crearMedicamento = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        const precioNumero = Number(precio);
        const stockNumero = Number(stock);

        if (nombreComercial.trim() === "") {
            alert("Debe ingresar el nombre comercial");
            return;
        }
        if (nombreComercial.trim().length > 100) {
            alert("El nombre comercial no puede tener más de 100 caracteres");
            return;
        }
        if (principioActivo.trim() === "") {
            alert("Debe ingresar el principio activo");
            return;
        }
        if (principioActivo.trim().length > 100) {
            alert("El principio activo no puede tener más de 100 caracteres");
            return;
        }
        if (presentacion.trim() === "") {
            alert("Debe ingresar la presentación (ej: Caja 3 comp.)");
            return;
        }
        if (presentacion.trim().length > 50) {
            alert("La presentación no puede tener más de 50 caracteres");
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
        if (stock === "" || stockNumero < 0 || !Number.isInteger(stockNumero)) {
            alert("El stock debe ser un número entero, 0 o mayor");
            return;
        }
        if (stockNumero > 10000) {
            alert("El stock no puede ser mayor a 10000");
            return;
        }
        if (especiesElegidas.length === 0) {
            alert("Debe marcar al menos una especie");
            return;
        }

        setEnviando(true);

        try {
            const respuesta = await fetch(API + "/api/medicamentos?idUsuario=" + usuarioSesion?.id, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    nombreComercial: nombreComercial.trim(),
                    principioActivo: principioActivo.trim(),
                    presentacion: presentacion.trim(),
                    categoria: categoria,
                    precioUnitario: precioNumero,
                    stockActual: stockNumero,
                    imagen: imagen,
                    idEspecies: especiesElegidas,
                }),
            });
            if (!respuesta.ok) {
                alert(await leerError(respuesta));
                return;
            }
            const medicamentoCreado: Medicamento = await respuesta.json();
            setMedicamentos(medicamentos.concat(medicamentoCreado));
            alert("Medicamento creado");
            limpiarFormulario();
        } catch {
            alert("No se pudo conectar con el servidor");
        } finally {
            setEnviando(false);
        }
    };

    // Suma unidades al stock cuando llega mercadería
    const reponerStock = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        const cantidadNumero = Number(cantidadReponer);

        if (idReponer === "") {
            alert("Debe elegir un medicamento");
            return;
        }
        if (cantidadReponer === "" || cantidadNumero <= 0 || !Number.isInteger(cantidadNumero)) {
            alert("La cantidad debe ser un número entero mayor a 0");
            return;
        }
        if (cantidadNumero > 10000) {
            alert("No se pueden reponer más de 10000 unidades de una vez");
            return;
        }

        try {
            const respuesta = await fetch(API + "/api/medicamentos/" + idReponer + "/reponer?cantidad=" + cantidadNumero + "&idUsuario=" + usuarioSesion?.id, { method: "PUT" });
            if (!respuesta.ok) {
                alert(await leerError(respuesta));
                return;
            }
            const medicamentoGuardado: Medicamento = await respuesta.json();
            actualizarEnTabla(medicamentoGuardado);
            alert("Stock repuesto. " + medicamentoGuardado.nombreComercial + " ahora tiene " + medicamentoGuardado.stockActual + " unidades");
            setIdReponer("");
            setCantidadReponer("");
        } catch {
            alert("No se pudo conectar con el servidor");
        }
    };

    // Activa o desactiva un medicamento (no se borra)
    const cambiarActivo = async (medicamento: Medicamento) => {
        const nuevoEstado = !medicamento.activo;
        if (!nuevoEstado && !confirm("¿Seguro que quiere desactivar " + medicamento.nombreComercial + "? Ya no se podrá comprar.")) {
            return;
        }
        try {
            const respuesta = await fetch(API + "/api/medicamentos/" + medicamento.id + "/activo?activo=" + nuevoEstado + "&idUsuario=" + usuarioSesion?.id, { method: "PUT" });
            if (!respuesta.ok) {
                alert(await leerError(respuesta));
                return;
            }
            actualizarEnTabla(await respuesta.json());
        } catch {
            alert("No se pudo conectar con el servidor");
        }
    };

    if (!esAdmin) {
        return (
            <div className = "container my-4">
                <h2 className = "fw-bold text-center" style = {{ color: "#2F3E46", fontSize: "40px" }}>Mantenedor de medicamentos</h2>
                <p className = "text-center mt-4">Solo el administrador puede ver esta página. <a href = "/login">Iniciar sesión</a></p>
            </div>
        )
    }

    return (
        <div className = "container my-4">
            <h2 className = "fw-bold text-center" style = {{ color: "#2F3E46", fontSize: "40px" }}>Mantenedor de medicamentos</h2>

            <h4 className = "mt-3 mb-4 text-center" style = {{ color: "#2F3E46" }}>Agrega medicamentos nuevos, repone el stock o desactiva los que ya no se venden.</h4>

            <div className = "row justify-content-center">
                <div className = "col-12 col-md-10 col-lg-8">

                    <Link className = "btn btn-primary mb-3" to = "/admin">
                        Volver al panel
                    </Link>

                    <div className = "card shadow-sm p-4 mb-4 text-start">
                        <h3 className = "fs-4 fw-bold mb-3">Nuevo medicamento</h3>

                        <form onSubmit = {crearMedicamento} noValidate>
                            <CampoFormulario
                                etiqueta = "Nombre comercial"
                                tipo = "text"
                                nombre = "nombreComercial"
                                valor = {nombreComercial}
                                alCambiar = {setNombreComercial}
                            />

                            <CampoFormulario
                                etiqueta = "Principio activo"
                                tipo = "text"
                                nombre = "principioActivo"
                                valor = {principioActivo}
                                alCambiar = {setPrincipioActivo}
                            />

                            <CampoFormulario
                                etiqueta = "Presentación"
                                tipo = "text"
                                nombre = "presentacion"
                                valor = {presentacion}
                                alCambiar = {setPresentacion}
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

                            <CampoFormulario
                                etiqueta = "Stock inicial"
                                tipo = "number"
                                nombre = "stock"
                                valor = {stock}
                                alCambiar = {setStock}
                            />

                            {/* Un checkbox por cada especie: un medicamento puede servir para varias */}
                            <div className = "mb-3">
                                <span className = "form-label fw-bold d-block">Especies</span>
                                {especies.map((especie) => (
                                    <div className = "form-check form-check-inline" key = {especie.id}>
                                        <input
                                            type = "checkbox"
                                            className = "form-check-input"
                                            id = {"especie" + especie.id}
                                            checked = {especiesElegidas.includes(especie.id)}
                                            onChange = {() => marcarEspecie(especie.id)}
                                        />
                                        <label className = "form-check-label" htmlFor = {"especie" + especie.id}>{especie.nombre}</label>
                                    </div>
                                ))}
                            </div>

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
                                    {IMAGENES_MEDICAMENTOS.map((ruta) => (
                                        <option key = {ruta} value = {ruta}>{ruta}</option>
                                    ))}
                                </select>
                                {/* Vista previa de la imagen elegida */}
                                <img src = {imagen} alt = "Vista previa" className = "mt-2 rounded" style = {{ height: "100px", objectFit: "contain" }} />
                            </div>

                            <div className = "text-center">
                                <button type = "submit" className = "btn btn-primary" disabled = {enviando}>
                                    {enviando ? "Enviando..." : "Agregar medicamento"}
                                </button>
                            </div>
                        </form>
                    </div>

                    <div className = "card shadow-sm p-4 mb-4 text-start">
                        <h3 className = "fs-4 fw-bold mb-3">Reponer stock</h3>

                        <form onSubmit = {reponerStock} noValidate>
                            <div className = "mb-3">
                                <label className = "form-label fw-bold" htmlFor = "medicamentoReponer">
                                    Medicamento
                                </label>
                                <select
                                    id = "medicamentoReponer"
                                    className = "form-select"
                                    value = {idReponer}
                                    onChange = {(e) => setIdReponer(e.target.value)}
                                >
                                    <option value = "">Seleccione un medicamento</option>
                                    {medicamentos.map((medicamento) => (
                                        <option key = {medicamento.id} value = {medicamento.id}>
                                            {medicamento.nombreComercial} (quedan {medicamento.stockActual})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <CampoFormulario
                                etiqueta = "Unidades que llegaron"
                                tipo = "number"
                                nombre = "cantidadReponer"
                                valor = {cantidadReponer}
                                alCambiar = {setCantidadReponer}
                            />

                            <div className = "text-center">
                                <button type = "submit" className = "btn btn-primary">Reponer</button>
                            </div>
                        </form>
                    </div>

                    <div className = "table-responsive">
                        <table className = "table table-bordered align-middle bg-white">
                            <thead>
                                <tr>
                                    <th>Nombre comercial</th>
                                    <th>Categoría</th>
                                    <th>Stock</th>
                                    <th>Precio</th>
                                    <th>Estado</th>
                                    <th>Acción</th>
                                </tr>
                            </thead>
                            <tbody>
                                {medicamentos.map((medicamento) => (
                                    <tr key = {medicamento.id}>
                                        <td>{medicamento.nombreComercial}</td>
                                        <td>{medicamento.categoria}</td>
                                        <td>{medicamento.stockActual}</td>
                                        <td>${medicamento.precioUnitario}</td>
                                        <td>
                                            <span className = {medicamento.activo ? "badge bg-success" : "badge bg-secondary"}>
                                                {medicamento.activo ? "Activo" : "Desactivado"}
                                            </span>
                                        </td>
                                        <td>
                                            <button className = {medicamento.activo ? "btn btn-danger btn-sm" : "btn btn-success btn-sm"} onClick = {() => cambiarActivo(medicamento)}>
                                                {medicamento.activo ? "Desactivar" : "Activar"}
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

export default Admin_crear_medicamento
