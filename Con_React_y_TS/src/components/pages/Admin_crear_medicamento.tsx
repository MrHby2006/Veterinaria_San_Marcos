import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import CampoFormulario from "../molecules/CampoFormulario";
import type { Medicamento } from "../molecules/CardMedicamento";
import { API, leerError } from "../../data/api";
import { obtenerUsuario } from "../../data/sesion";

interface EspecieOption {
    id: number;
    nombre: string;
}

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

function Admin_crear_medicamento() {
    const usuarioSesion = obtenerUsuario();
    const esAdmin = usuarioSesion !== null && usuarioSesion.rol === "Administrador";

    const [medicamentos, setMedicamentos] = useState<Medicamento[]>([]);
    const [especiesCatalogo, setEspeciesCatalogo] = useState<EspecieOption[]>([]);

    const [nombreComercial, setNombreComercial] = useState("");
    const [principioActivo, setPrincipioActivo] = useState("");
    const [presentacion, setPresentacion] = useState("");
    const [categoria, setCategoria] = useState("Antibióticos");
    const [precioUnitario, setPrecioUnitario] = useState("");
    const [stockActual, setStockActual] = useState("");
    const [imagen, setImagen] = useState(IMAGENES_MEDICAMENTOS[0]);
    const [especiesIdsTexto, setEspeciesIdsTexto] = useState("1");
    const [enviando, setEnviando] = useState(false);

    useEffect(() => {
        if (!esAdmin) return;

        fetch(API + "/api/medicamentos")
            .then((respuesta) => {
                if (!respuesta.ok) {
                    throw new Error("Error al consultar los medicamentos");
                }
                return respuesta.json();
            })
            .then((datos: Medicamento[]) => setMedicamentos(datos))
            .catch(() => alert("No se pudieron cargar los medicamentos"));

        fetch(API + "/api/especies")
            .then((res) => (res.ok ? res.json() : Promise.reject()))
            .then((datos: EspecieOption[]) => {
                if (Array.isArray(datos) && datos.length > 0) {
                    setEspeciesCatalogo(datos);
                }
            })
            .catch(() => {});
    }, [esAdmin]);

    const limpiarFormulario = () => {
        setNombreComercial("");
        setPrincipioActivo("");
        setPresentacion("");
        setCategoria("Antibióticos");
        setPrecioUnitario("");
        setStockActual("");
        setImagen(IMAGENES_MEDICAMENTOS[0]);
        setEspeciesIdsTexto("1");
    };

    const parsearEspecies = (texto: string) => {
        return texto
            .split(",")
            .map((parte) => Number(parte.trim()))
            .filter((num) => Number.isInteger(num) && num > 0)
            .map((id) => ({ id }));
    };

    const toggleEspecieId = (id: number) => {
        const actuales = especiesIdsTexto
            .split(",")
            .map((p) => Number(p.trim()))
            .filter((n) => Number.isInteger(n) && n > 0);

        if (actuales.includes(id)) {
            setEspeciesIdsTexto(actuales.filter((n) => n !== id).join(", "));
        } else {
            setEspeciesIdsTexto(actuales.concat(id).join(", "));
        }
    };

    const crearMedicamento = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const precioNum = Number(precioUnitario);
        const stockNum = Number(stockActual);
        const especies = parsearEspecies(especiesIdsTexto);

        if (nombreComercial.trim() === "") {
            alert("Debe ingresar el nombre comercial del medicamento");
            return;
        }
        if (principioActivo.trim() === "") {
            alert("Debe ingresar el principio activo");
            return;
        }
        if (presentacion.trim() === "") {
            alert("Debe ingresar la presentación del medicamento");
            return;
        }
        if (categoria.trim() === "") {
            alert("Debe ingresar la categoría del medicamento");
            return;
        }
        if (!Number.isInteger(precioNum) || precioNum <= 0) {
            alert("El precio unitario debe ser un número entero mayor a 0, sin decimales");
            return;
        }
        if (!Number.isInteger(stockNum) || stockNum < 0) {
            alert("El stock actual debe ser un número entero mayor o igual a 0");
            return;
        }
        if (imagen.trim() === "") {
            alert("Debe ingresar o seleccionar una ruta de imagen");
            return;
        }

        setEnviando(true);
        try {
            const respuesta = await fetch(
                API + "/api/medicamentos?idUsuario=" + usuarioSesion?.id,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        nombreComercial: nombreComercial.trim(),
                        principioActivo: principioActivo.trim(),
                        presentacion: presentacion.trim(),
                        categoria: categoria.trim(),
                        precioUnitario: precioNum,
                        stockActual: stockNum,
                        imagen: imagen.trim(),
                        especies,
                    }),
                }
            );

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

    if (!esAdmin) {
        return (
            <div className="container my-4">
                <h2 className="fw-bold text-center" style={{ color: "#2F3E46", fontSize: "40px" }}>
                    Nuevo medicamento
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
                Nuevo medicamento
            </h2>

            <h4 className="mt-3 mb-4 text-center" style={{ color: "#2F3E46" }}>
                Registra un nuevo medicamento en el catálogo de la tienda.
            </h4>

            <div className="row justify-content-center">
                <div className="col-12 col-md-10 col-lg-8">
                    <Link className="btn btn-primary mb-3" to="/admin">
                        Volver al panel
                    </Link>

                    <div className="card shadow-sm p-4 mb-4 text-start">
                        <form onSubmit={crearMedicamento} noValidate>
                            <CampoFormulario
                                etiqueta="Nombre comercial"
                                tipo="text"
                                nombre="nombreComercial"
                                valor={nombreComercial}
                                alCambiar={setNombreComercial}
                            />

                            <CampoFormulario
                                etiqueta="Principio activo"
                                tipo="text"
                                nombre="principioActivo"
                                valor={principioActivo}
                                alCambiar={setPrincipioActivo}
                            />

                            <CampoFormulario
                                etiqueta="Presentación"
                                tipo="text"
                                nombre="presentacion"
                                valor={presentacion}
                                alCambiar={setPresentacion}
                            />

                            <CampoFormulario
                                etiqueta="Categoría"
                                tipo="text"
                                nombre="categoria"
                                valor={categoria}
                                alCambiar={setCategoria}
                            />

                            <CampoFormulario
                                etiqueta="Precio unitario"
                                tipo="number"
                                nombre="precioUnitario"
                                valor={precioUnitario}
                                alCambiar={setPrecioUnitario}
                            />

                            <CampoFormulario
                                etiqueta="Stock actual"
                                tipo="number"
                                nombre="stockActual"
                                valor={stockActual}
                                alCambiar={setStockActual}
                            />

                            <CampoFormulario
                                etiqueta="IDs de especies (separados por coma, ej: 1, 2)"
                                tipo="text"
                                nombre="especiesIdsTexto"
                                valor={especiesIdsTexto}
                                alCambiar={setEspeciesIdsTexto}
                            />

                            {especiesCatalogo.length > 0 && (
                                <div className="mb-3">
                                    <span className="form-label d-block fw-bold">
                                        Especies del catálogo:
                                    </span>
                                    <div className="d-flex flex-wrap gap-3">
                                        {especiesCatalogo.map((esp) => {
                                            const idsActivos = especiesIdsTexto
                                                .split(",")
                                                .map((p) => Number(p.trim()));
                                            return (
                                                <label key={esp.id} className="form-check-label">
                                                    <input
                                                        type="checkbox"
                                                        className="form-check-input me-1"
                                                        checked={idsActivos.includes(esp.id)}
                                                        onChange={() => toggleEspecieId(esp.id)}
                                                    />
                                                    {esp.nombre} (ID {esp.id})
                                                </label>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            <div className="mb-3">
                                <label className="form-label fw-bold" htmlFor="selectorImagenMedicamento">
                                    Imagen disponible
                                </label>
                                <select
                                    id="selectorImagenMedicamento"
                                    className="form-select mb-2"
                                    value={IMAGENES_MEDICAMENTOS.includes(imagen) ? imagen : ""}
                                    onChange={(e) => {
                                        if (e.target.value) setImagen(e.target.value);
                                    }}
                                >
                                    {IMAGENES_MEDICAMENTOS.map((ruta) => (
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
                                    {enviando ? "Enviando..." : "Agregar medicamento"}
                                </button>
                            </div>
                        </form>
                    </div>

                    <div className="table-responsive">
                        <table className="table table-bordered align-middle bg-white">
                            <thead>
                                <tr>
                                    <th>Nombre comercial</th>
                                    <th>Stock</th>
                                    <th>Precio</th>
                                </tr>
                            </thead>
                            <tbody>
                                {medicamentos.map((medicamento) => (
                                    <tr key={medicamento.id}>
                                        <td>{medicamento.nombreComercial}</td>
                                        <td>{medicamento.stockActual}</td>
                                        <td>${medicamento.precioUnitario}</td>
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

export default Admin_crear_medicamento;