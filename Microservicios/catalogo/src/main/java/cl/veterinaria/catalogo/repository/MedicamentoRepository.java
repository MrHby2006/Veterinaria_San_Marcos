package cl.veterinaria.catalogo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import cl.veterinaria.catalogo.model.Medicamento;

public interface MedicamentoRepository extends JpaRepository<Medicamento, Long> {

    // Pagina Medicamentos: solo los activos
    List<Medicamento> findByActivoTrue();

    // Filtro por especie de la pagina Medicamentos (solo los activos).
    // "Especies_Id" = busca dentro de la lista especies por el id de cada una
    List<Medicamento> findByEspecies_IdAndActivoTrue(Long idEspecie);

    // Para no repetir un medicamento (ej: "bravecto" y "Bravecto")
    boolean existsByNombreComercialIgnoreCase(String nombreComercial);
}
