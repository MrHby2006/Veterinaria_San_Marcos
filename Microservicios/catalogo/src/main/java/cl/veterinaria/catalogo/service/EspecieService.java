package cl.veterinaria.catalogo.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import cl.veterinaria.catalogo.dto.EspecieNuevaDTO;
import cl.veterinaria.catalogo.model.Especie;
import cl.veterinaria.catalogo.repository.EspecieRepository;

@Service
public class EspecieService {

    private final EspecieRepository repository;
    private final PermisoService permisoService;

    public EspecieService(EspecieRepository repository, PermisoService permisoService) {
        this.repository = repository;
        this.permisoService = permisoService;
    }

    // Select de especies (Reservar hora) y filtro de Medicamentos
    public List<Especie> listar() {
        return repository.findAllByOrderByIdAsc();
    }

    // Lo usa contenido para revisar que la especie de un consejo exista
    public Especie obtener(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No existe la especie " + id));
    }

    // Admin > Categorias y especies: la clinica empieza a atender una especie nueva (ej: Hurón).
    // Aparece sola en Reservar hora, en el filtro de Medicamentos y al crear un medicamento
    public Especie crear(EspecieNuevaDTO datos, Long idUsuario) {
        permisoService.validarAdmin(idUsuario);

        String nombre = datos.getNombre().trim();
        if (repository.existsByNombreIgnoreCase(nombre)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe la especie " + nombre);
        }

        Especie nueva = new Especie();
        nueva.setNombre(nombre);
        return repository.save(nueva);
    }
}
