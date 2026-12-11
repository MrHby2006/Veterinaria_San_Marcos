package cl.veterinaria.catalogo.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import cl.veterinaria.catalogo.dto.MedicamentoNuevoDTO;
import cl.veterinaria.catalogo.dto.PrecioDTO;
import cl.veterinaria.catalogo.model.Especie;
import cl.veterinaria.catalogo.model.Medicamento;
import cl.veterinaria.catalogo.repository.CategoriaRepository;
import cl.veterinaria.catalogo.repository.EspecieRepository;
import cl.veterinaria.catalogo.repository.MedicamentoRepository;

@Service
public class MedicamentoService {

    private final MedicamentoRepository repository;
    private final PermisoService permisoService;
    private final EspecieRepository especieRepository;
    private final CategoriaRepository categoriaRepository;

    public MedicamentoService(MedicamentoRepository repository, PermisoService permisoService,
            EspecieRepository especieRepository, CategoriaRepository categoriaRepository) {
        this.repository = repository;
        this.permisoService = permisoService;
        this.especieRepository = especieRepository;
        this.categoriaRepository = categoriaRepository;
    }

    // Pagina Medicamentos: solo los activos. Si llega una especie, solo los que sirven para esa especie.
    // Admin > Medicamentos manda incluirInactivos=true para ver tambien los desactivados
    public List<Medicamento> listar(Long idEspecie, boolean incluirInactivos) {
        if (incluirInactivos) {
            return repository.findAll();
        }
        if (idEspecie == null) {
            return repository.findByActivoTrue();
        }
        return repository.findByEspecies_IdAndActivoTrue(idEspecie);
    }

    // Detalle del medicamento. Tambien lo usa ventas para saber el precio, el stock y si sigue activo.
    // Devuelve tambien los desactivados, para que las compras antiguas muestren su nombre
    public Medicamento obtener(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No existe el medicamento " + id));
    }

    // Admin > Precios. Las compras ya hechas no cambian: ventas guarda una copia del precio
    public Medicamento cambiarPrecio(Long id, PrecioDTO datos, Long idUsuario) {
        permisoService.validarAdmin(idUsuario);
        Medicamento medicamento = obtener(id);
        medicamento.setPrecioUnitario(datos.getPrecio());
        return repository.save(medicamento);
    }

    // Lo llama ventas al pagar el carrito: resta las unidades compradas
    public Medicamento descontarStock(Long id, Integer cantidad) {
        if (cantidad == null || cantidad < 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La cantidad tiene que ser mayor a 0");
        }
        Medicamento medicamento = obtener(id);
        if (medicamento.getStockActual() < cantidad) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "No hay stock suficiente de " + medicamento.getNombreComercial() + " (quedan " + medicamento.getStockActual() + ")");
        }
        medicamento.setStockActual(medicamento.getStockActual() - cantidad);
        return repository.save(medicamento);
    }

    // Admin > Medicamentos > Reponer stock: suma las unidades que llegaron a la clinica
    public Medicamento reponerStock(Long id, Integer cantidad, Long idUsuario) {
        permisoService.validarAdmin(idUsuario);
        if (cantidad == null || cantidad < 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La cantidad a reponer tiene que ser mayor a 0");
        }
        if (cantidad > 10000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No se pueden reponer mas de 10000 unidades de una vez");
        }
        Medicamento medicamento = obtener(id);
        medicamento.setStockActual(medicamento.getStockActual() + cantidad);
        return repository.save(medicamento);
    }

    // Admin > Medicamentos > Agregar medicamento.
    // Los datos vacios, largos o los numeros malos ya los rechazo @Valid en el controller
    public Medicamento crear(MedicamentoNuevoDTO datos, Long idUsuario) {
        permisoService.validarAdmin(idUsuario);

        String nombre = datos.getNombreComercial().trim();
        if (repository.existsByNombreComercialIgnoreCase(nombre)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe un medicamento llamado " + nombre);
        }
        // La categoria tiene que estar creada en Admin > Categorias y especies
        if (!categoriaRepository.existsByNombreAndTipo(datos.getCategoria(), "Medicamento")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No existe la categoria de medicamentos " + datos.getCategoria());
        }

        // Busca cada especie por su id. Si llega el mismo id dos veces, se agrega una sola vez
        List<Especie> especies = new ArrayList<>();
        for (Long idEspecie : datos.getIdEspecies()) {
            Especie especie = especieRepository.findById(idEspecie)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "No existe la especie " + idEspecie));
            if (!especies.contains(especie)) {
                especies.add(especie);
            }
        }

        Medicamento nuevo = new Medicamento();
        nuevo.setNombreComercial(nombre);
        nuevo.setPrincipioActivo(datos.getPrincipioActivo().trim());
        nuevo.setPresentacion(datos.getPresentacion().trim());
        nuevo.setCategoria(datos.getCategoria());
        nuevo.setPrecioUnitario(datos.getPrecioUnitario());
        nuevo.setStockActual(datos.getStockActual());
        nuevo.setImagen(datos.getImagen().trim());
        nuevo.setEspecies(especies);
        nuevo.setActivo(true);
        return repository.save(nuevo);
    }

    // Admin > Medicamentos > Desactivar / Activar.
    // No se borra: las compras antiguas siguen apuntando a este medicamento
    public Medicamento cambiarActivo(Long id, Boolean activo, Long idUsuario) {
        permisoService.validarAdmin(idUsuario);
        if (activo == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Debe indicar si el medicamento queda activo (true) o no (false)");
        }
        Medicamento medicamento = obtener(id);
        medicamento.setActivo(activo);
        return repository.save(medicamento);
    }
}
