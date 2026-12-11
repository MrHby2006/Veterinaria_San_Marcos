package cl.veterinaria.catalogo.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import cl.veterinaria.catalogo.dto.CategoriaNuevaDTO;
import cl.veterinaria.catalogo.model.Categoria;
import cl.veterinaria.catalogo.repository.CategoriaRepository;

@Service
public class CategoriaService {

    private final CategoriaRepository repository;
    private final PermisoService permisoService;

    public CategoriaService(CategoriaRepository repository, PermisoService permisoService) {
        this.repository = repository;
        this.permisoService = permisoService;
    }

    // Filtro de Servicios y selects de Admin. Si llega un tipo, solo las de ese tipo
    public List<Categoria> listar(String tipo) {
        if (tipo == null || tipo.isBlank()) {
            return repository.findAllByOrderByIdAsc();
        }
        return repository.findByTipoOrderByIdAsc(tipo);
    }

    // Admin > Categorias y especies. Despues se puede elegir al crear un servicio o un medicamento
    public Categoria crear(CategoriaNuevaDTO datos, Long idUsuario) {
        permisoService.validarAdmin(idUsuario);

        String nombre = datos.getNombre().trim();
        if (repository.existsByNombreIgnoreCaseAndTipo(nombre, datos.getTipo())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe la categoria " + nombre + " para " + datos.getTipo());
        }

        Categoria nueva = new Categoria();
        nueva.setNombre(nombre);
        nueva.setTipo(datos.getTipo());
        return repository.save(nueva);
    }
}
