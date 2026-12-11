import type { Especie } from "./SelectEspecie";

interface FiltroEspecieProps {
    valor: string; // Especie elegida
    alCambiar: (valor: string) => void; // Función para actualizar la especie
    especies: Especie[]; // Opciones del select, las consulta la página
}

function FiltroEspecie({valor, alCambiar, especies}: FiltroEspecieProps) {
    return (
        <div className = "mb-3">
            <label className = "form-label fw-bold" htmlFor = "filtroEspecie">
                Filtrar por especie
            </label>

            <select
                id = "filtroEspecie"
                className = "form-select"
                value = {valor}
                onChange = {(e) => alCambiar(e.target.value)}
            >
                <option value = "Todas">Todas</option>
                {/* Una opción por cada especie: si el admin agrega una nueva, aparece sola */}
                {especies.map((especie) => (
                    <option key = {especie.id} value = {especie.nombre}>{especie.nombre}</option>
                ))}
            </select>
        </div>
    )
}

export default FiltroEspecie
