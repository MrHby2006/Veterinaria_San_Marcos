package cl.veterinaria.catalogo.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import cl.veterinaria.catalogo.dto.PrecioDTO;
import cl.veterinaria.catalogo.model.Especie;
import cl.veterinaria.catalogo.model.Medicamento;
import cl.veterinaria.catalogo.repository.EspecieRepository;
import cl.veterinaria.catalogo.repository.MedicamentoRepository;

@Service
public class MedicamentoService {

    private final MedicamentoRepository repository;
    private final PermisoService permisoService;
    private final EspecieRepository especieRepository;

    public MedicamentoService(MedicamentoRepository repository, PermisoService permisoService, EspecieRepository especieRepository) {
        this.repository = repository;
        this.permisoService = permisoService;
        this.especieRepository = especieRepository;
    }

    // Pagina Medicamentos. Si llega una especie, solo los que sirven para esa especie
    public List<Medicamento> listar(Long idEspecie) {
        if (idEspecie == null) {
            return repository.findAll();
        }
        return repository.findByEspecies_Id(idEspecie);
    }

    // Detalle del medicamento. Tambien lo usa ventas para saber el precio y el stock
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

    public Medicamento crear(Medicamento datos, Long idUsuario) {
        permisoService.validarAdmin(idUsuario);

        if (datos.getNombreComercial() == null || datos.getNombreComercial().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El nombre comercial es obligatorio");
        }
        if (repository.existsByNombreComercialIgnoreCase(datos.getNombreComercial().trim())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe un medicamento con ese nombre comercial");
        }
        if (datos.getPrecioUnitario() == null || datos.getPrecioUnitario() < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El precio unitario debe ser 0 o mayor");
        }
        if (datos.getStockActual() == null || datos.getStockActual() < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El stock actual debe ser 0 o mayor");
        }

        Medicamento nuevo = new Medicamento();
        nuevo.setNombreComercial(datos.getNombreComercial().trim());
        nuevo.setPrincipioActivo(datos.getPrincipioActivo());
        nuevo.setPresentacion(datos.getPresentacion());
        nuevo.setCategoria(datos.getCategoria());
        nuevo.setPrecioUnitario(datos.getPrecioUnitario());
        nuevo.setStockActual(datos.getStockActual());
        nuevo.setImagen(datos.getImagen());

        if (datos.getEspecies() != null && !datos.getEspecies().isEmpty()) {
            List<Long> idsEspecies = datos.getEspecies().stream()
                    .map(Especie::getId)
                    .toList();
            List<Especie> especiesEncontradas = especieRepository.findAllById(idsEspecies);
            if (especiesEncontradas.size() != idsEspecies.size()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Una o más especies no existen");
            }
            nuevo.setEspecies(especiesEncontradas);
        } else {
            nuevo.setEspecies(List.of());
        }

        return repository.save(nuevo);
    }
}
