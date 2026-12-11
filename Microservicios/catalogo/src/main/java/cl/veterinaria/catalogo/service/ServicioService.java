package cl.veterinaria.catalogo.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import cl.veterinaria.catalogo.dto.PrecioDTO;
import cl.veterinaria.catalogo.dto.ServicioNuevoDTO;
import cl.veterinaria.catalogo.model.Servicio;
import cl.veterinaria.catalogo.repository.CategoriaRepository;
import cl.veterinaria.catalogo.repository.ServicioRepository;

@Service
public class ServicioService {

    private final ServicioRepository repository;
    private final PermisoService permisoService;
    private final CategoriaRepository categoriaRepository;

    public ServicioService(ServicioRepository repository, PermisoService permisoService, CategoriaRepository categoriaRepository) {
        this.repository = repository;
        this.permisoService = permisoService;
        this.categoriaRepository = categoriaRepository;
    }

    // Pagina Servicios: solo los activos. Si llega una categoria, solo devuelve esa.
    // Admin > Servicios manda incluirInactivos=true para ver tambien los desactivados
    public List<Servicio> listar(String categoria, boolean incluirInactivos) {
        if (incluirInactivos) {
            return repository.findAll();
        }
        if (categoria == null || categoria.isBlank()) {
            return repository.findByActivoTrue();
        }
        return repository.findByCategoriaAndActivoTrue(categoria);
    }

    // Lo usa citas para saber el nombre, el precio y si sigue activo al reservar.
    // Tambien devuelve los desactivados, para que las citas antiguas muestren su nombre
    public Servicio obtener(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No existe el servicio " + id));
    }

    // Admin > Precios. Las citas ya reservadas no cambian: citas guarda una copia del precio
    public Servicio cambiarPrecio(Long id, PrecioDTO datos, Long idUsuario) {
        permisoService.validarAdmin(idUsuario);
        Servicio servicio = obtener(id);
        servicio.setPrecio(datos.getPrecio());
        return repository.save(servicio);
    }

    // Admin > Servicios > Agregar servicio.
    // Los datos vacios, largos o el precio malo ya los rechazo @Valid en el controller
    public Servicio crear(ServicioNuevoDTO datos, Long idUsuario) {
        permisoService.validarAdmin(idUsuario);

        String nombre = datos.getNombre().trim();
        if (repository.existsByNombreIgnoreCase(nombre)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe un servicio llamado " + nombre);
        }
        // La categoria tiene que estar creada en Admin > Categorias y especies
        if (!categoriaRepository.existsByNombreAndTipo(datos.getCategoria(), "Servicio")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No existe la categoria de servicios " + datos.getCategoria());
        }

        Servicio nuevo = new Servicio();
        nuevo.setNombre(nombre);
        nuevo.setDescripcion(datos.getDescripcion().trim());
        nuevo.setCategoria(datos.getCategoria());
        nuevo.setPrecio(datos.getPrecio());
        nuevo.setImagen(datos.getImagen().trim());
        nuevo.setActivo(true);
        return repository.save(nuevo);
    }

    // Admin > Servicios > Desactivar / Activar.
    // No se borra: las citas antiguas siguen apuntando a este servicio
    public Servicio cambiarActivo(Long id, Boolean activo, Long idUsuario) {
        permisoService.validarAdmin(idUsuario);
        if (activo == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Debe indicar si el servicio queda activo (true) o no (false)");
        }
        Servicio servicio = obtener(id);
        servicio.setActivo(activo);
        return repository.save(servicio);
    }
}
