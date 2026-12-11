package cl.veterinaria.catalogo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import cl.veterinaria.catalogo.model.Servicio;

public interface ServicioRepository extends JpaRepository<Servicio, Long> {

    // Pagina Servicios: solo los activos
    List<Servicio> findByActivoTrue();

    // Filtro por categoria de la pagina Servicios (Consultas, Cirugía, etc.), solo los activos
    List<Servicio> findByCategoriaAndActivoTrue(String categoria);

    // Para no repetir un servicio (ej: "consulta general" y "Consulta general")
    boolean existsByNombreIgnoreCase(String nombre);
}
