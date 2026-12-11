// Datos de cada categoría que manda el microservicio catalogo (GET /api/categorias)
export interface Categoria {
    id: number;
    nombre: string;
    tipo: string; // Servicio o Medicamento
}

interface FiltroCategoriaProps {
    valor: string; // Categoría elegida
    alCambiar: (valor: string) => void; // Función para actualizar la categoría
    categorias: Categoria[]; // Opciones del select, las consulta la página
}

function FiltroCategoria({valor, alCambiar, categorias}: FiltroCategoriaProps) {
    return (
        <div className = "mb-3">
            <label className = "form-label fw-bold" htmlFor = "filtroCategoria">
                Filtrar por categoría
            </label>

            <select
                id = "filtroCategoria"
                className = "form-select"
                value = {valor}
                onChange = {(e) => alCambiar(e.target.value)}
            >
                <option value = "Todas">Todas</option>
                {/* Una opción por cada categoría: si el admin crea una nueva, aparece sola */}
                {categorias.map((categoria) => (
                    <option key = {categoria.id} value = {categoria.nombre}>{categoria.nombre}</option>
                ))}
            </select>
        </div>
    )
}

export default FiltroCategoria
