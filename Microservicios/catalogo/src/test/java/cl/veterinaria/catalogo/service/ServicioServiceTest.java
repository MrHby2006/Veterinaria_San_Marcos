package cl.veterinaria.catalogo.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import cl.veterinaria.catalogo.dto.PrecioDTO;
import cl.veterinaria.catalogo.dto.ServicioNuevoDTO;
import cl.veterinaria.catalogo.model.Servicio;
import cl.veterinaria.catalogo.repository.CategoriaRepository;
import cl.veterinaria.catalogo.repository.ServicioRepository;

@ExtendWith(MockitoExtension.class)
class ServicioServiceTest {

    @Mock
    private ServicioRepository repository;

    @Mock
    private PermisoService permisoService;

    @Mock
    private CategoriaRepository categoriaRepository;

    @InjectMocks
    private ServicioService service;

    private Servicio servicio;
    private ServicioNuevoDTO nuevo;

    @BeforeEach
    void setUp() {
        servicio = new Servicio();
        servicio.setId(1L);
        servicio.setNombre("Consulta general");
        servicio.setCategoria("Consultas");
        servicio.setPrecio(15000);
        servicio.setActivo(true);

        nuevo = new ServicioNuevoDTO();
        nuevo.setNombre("  Limpieza dental  ");
        nuevo.setDescripcion("Limpieza del sarro");
        nuevo.setCategoria("Otros");
        nuevo.setPrecio(30000);
        nuevo.setImagen("/img/Servicios/consulta.jpg");
    }

    @Test
    void listar_sinCategoriaDevuelveSoloActivos() {
        when(repository.findByActivoTrue()).thenReturn(List.of(servicio));
        List<Servicio> res = service.listar(null, false);
        assertEquals(1, res.size());
        verify(repository).findByActivoTrue();
    }

    @Test
    void listar_conCategoriaFiltraPorCategoriaYActivos() {
        when(repository.findByCategoriaAndActivoTrue("Consultas")).thenReturn(List.of(servicio));
        List<Servicio> res = service.listar("Consultas", false);
        assertEquals(1, res.size());
        verify(repository).findByCategoriaAndActivoTrue("Consultas");
    }

    @Test
    void listar_incluirInactivosDevuelveTodos() {
        when(repository.findAll()).thenReturn(List.of(servicio));
        service.listar(null, true);
        verify(repository).findAll();
        verify(repository, never()).findByActivoTrue();
    }

    @Test
    void cambiarPrecio_actualizaPrecioSiEsAdmin() {
        PrecioDTO dto = new PrecioDTO();
        dto.setPrecio(18000);

        when(repository.findById(1L)).thenReturn(Optional.of(servicio));
        when(repository.save(servicio)).thenReturn(servicio);

        Servicio res = service.cambiarPrecio(1L, dto, 1L);
        assertEquals(18000, res.getPrecio());
        verify(permisoService).validarAdmin(1L);
    }

    @Test
    void obtener_inexistenteLanzaNotFound() {
        when(repository.findById(99L)).thenReturn(Optional.empty());
        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> service.obtener(99L));
        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
    }

    @Test
    void crear_guardaElServicioActivoYSinEspacios() {
        when(repository.existsByNombreIgnoreCase("Limpieza dental")).thenReturn(false);
        when(categoriaRepository.existsByNombreAndTipo("Otros", "Servicio")).thenReturn(true);
        when(repository.save(any(Servicio.class))).thenAnswer(invocacion -> invocacion.getArgument(0));

        Servicio res = service.crear(nuevo, 1L);

        assertEquals("Limpieza dental", res.getNombre());
        assertEquals(30000, res.getPrecio());
        assertTrue(res.getActivo());
        verify(permisoService).validarAdmin(1L);
    }

    @Test
    void crear_nombreRepetidoLanzaConflict() {
        when(repository.existsByNombreIgnoreCase("Limpieza dental")).thenReturn(true);
        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> service.crear(nuevo, 1L));
        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
        verify(repository, never()).save(any());
    }

    @Test
    void crear_categoriaInexistenteLanzaBadRequest() {
        when(repository.existsByNombreIgnoreCase("Limpieza dental")).thenReturn(false);
        when(categoriaRepository.existsByNombreAndTipo("Otros", "Servicio")).thenReturn(false);
        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> service.crear(nuevo, 1L));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        verify(repository, never()).save(any());
    }

    @Test
    void crear_siNoEsAdminNoGuardaNada() {
        doThrow(new ResponseStatusException(HttpStatus.FORBIDDEN)).when(permisoService).validarAdmin(5L);
        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> service.crear(nuevo, 5L));
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
        verify(repository, never()).save(any());
    }

    @Test
    void cambiarActivo_desactivaElServicio() {
        when(repository.findById(1L)).thenReturn(Optional.of(servicio));
        when(repository.save(servicio)).thenReturn(servicio);

        Servicio res = service.cambiarActivo(1L, false, 1L);
        assertFalse(res.getActivo());
        verify(permisoService).validarAdmin(1L);
    }

    @Test
    void cambiarActivo_sinValorLanzaBadRequest() {
        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> service.cambiarActivo(1L, null, 1L));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
    }
}
