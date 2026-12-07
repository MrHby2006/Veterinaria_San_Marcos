import { Link } from "react-router-dom";
import { obtenerUsuario } from "../../data/sesion";

function Admin() {
    // Solo el administrador puede ver el panel (las demás páginas de admin revisan lo mismo)
    const usuarioSesion = obtenerUsuario();
    const esAdmin = usuarioSesion !== null && usuarioSesion.rol === "Administrador";

    if (!esAdmin) {
        return (
            <div className = "container my-4">
                <h2 className = "fw-bold text-center" style = {{ color: "#2F3E46", fontSize: "40px" }}>⚙️ Panel de administración</h2>
                <p className = "text-center mt-4">Solo el administrador puede ver esta página. <a href = "/login">Iniciar sesión</a></p>
            </div>
        )
    }

    return (
        <div className = "container my-4">
            <h2 className = "fw-bold text-center" style = {{ color: "#2F3E46", fontSize: "40px" }}>⚙️ Panel de administración</h2>

            <h4 className = "mt-3 mb-4 text-center" style = {{ color: "#2F3E46" }}>Desde aquí puedes administrar los servicios, los medicamentos, los usuarios y los médicos del sitio.</h4>

            <div className = "row justify-content-center g-4">

                {/* Tarjeta para ir al mantenedor de precios */}
                <div className = "col-12 col-md-6 col-lg-4">
                    <div className = "card shadow-sm h-100 p-4 text-center">
                        <h3>Precios</h3>
                        <p>Edita los precios de los servicios y medicamentos del catálogo.</p>
                        <Link className = "btn btn-primary mt-auto" to = "/admin/servicios">
                            Ir a precios
                        </Link>
                    </div>
                </div>

                {/* Tarjeta para crear un nuevo servicio */}
                <div className = "col-12 col-md-6 col-lg-4">
                    <div className = "card shadow-sm h-100 p-4 text-center">
                        <h3>Nuevo servicio</h3>
                        <p>Registra un nuevo servicio veterinario en el catálogo.</p>
                        <Link className = "btn btn-primary mt-auto" to = "/admin/crear-servicio">
                            Crear servicio
                        </Link>
                    </div>
                </div>

                {/* Tarjeta para crear un nuevo medicamento */}
                <div className = "col-12 col-md-6 col-lg-4">
                    <div className = "card shadow-sm h-100 p-4 text-center">
                        <h3>Nuevo medicamento</h3>
                        <p>Registra un nuevo medicamento en el catálogo de la tienda.</p>
                        <Link className = "btn btn-primary mt-auto" to = "/admin/crear-medicamento">
                            Crear medicamento
                        </Link>
                    </div>
                </div>

                {/* Tarjeta para ir al mantenedor de usuarios */}
                <div className = "col-12 col-md-6 col-lg-4">
                    <div className = "card shadow-sm h-100 p-4 text-center">
                        <h3>Usuarios</h3>
                        <p>Agrega, edita o elimina usuarios del sistema.</p>
                        <Link className = "btn btn-primary mt-auto" to = "/admin/usuarios">
                            Ir a usuarios
                        </Link>
                    </div>
                </div>

                {/* Tarjeta para ir al mantenedor de médicos */}
                <div className = "col-12 col-md-6 col-lg-4">
                    <div className = "card shadow-sm h-100 p-4 text-center">
                        <h3>Médicos</h3>
                        <p>Agrega, edita o elimina los médicos veterinarios que atienden las citas.</p>
                        <Link className = "btn btn-primary mt-auto" to = "/admin/medicos">
                            Ir a médicos
                        </Link>
                    </div>
                </div>

            </div>
        </div>
    )
}

export default Admin