package cl.veterinaria.catalogo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import cl.veterinaria.catalogo.model.Categoria;

public interface CategoriaRepository extends JpaRepository<Categoria, Long> {

    // Todas las categorias, en el orden en que se crearon
    List<Categoria> findAllByOrderByIdAsc();

    // Solo las de servicios o solo las de medicamentos
    List<Categoria> findByTipoOrderByIdAsc(String tipo);

    // Para no repetir una categoria (ej: "consultas" y "Consultas")
    boolean existsByNombreIgnoreCaseAndTipo(String nombre, String tipo);

    // Para revisar que la categoria de un servicio o medicamento nuevo exista
    boolean existsByNombreAndTipo(String nombre, String tipo);
}
