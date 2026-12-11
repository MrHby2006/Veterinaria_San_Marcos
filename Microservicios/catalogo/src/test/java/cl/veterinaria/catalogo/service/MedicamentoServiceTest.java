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

import cl.veterinaria.catalogo.dto.MedicamentoNuevoDTO;
import cl.veterinaria.catalogo.dto.PrecioDTO;
import cl.veterinaria.catalogo.model.Especie;
import cl.veterinaria.catalogo.model.Medicamento;
import cl.veterinaria.catalogo.repository.CategoriaRepository;
import cl.veterinaria.catalogo.repository.EspecieRepository;
import cl.veterinaria.catalogo.repository.MedicamentoRepository;

@ExtendWith(MockitoExtension.class)
class MedicamentoServiceTest {

    @Mock
    private MedicamentoRepository repository;

    @Mock
    private PermisoService permisoService;

    @Mock
    private EspecieRepository especieRepository;

    @Mock
    private CategoriaRepository categoriaRepository;

    @InjectMocks
    private MedicamentoService service;

    private Medicamento med;
    private MedicamentoNuevoDTO nuevo;
    private Especie perro;

    @BeforeEach
    void setUp() {
        med = new Medicamento();
        med.setId(1L);
        med.setNombreComercial("Amoxibay 250mg");
        med.setPrecioUnitario(4200);
        med.setStockActual(20);
        med.setActivo(true);

        perro = new Especie();
        perro.setId(1L);
        perro.setNombre("Perro");

        nuevo = new MedicamentoNuevoDTO();
        nuevo.setNombreComercial("Simparica 20mg");
        nuevo.setPrincipioActivo("Sarolaner");
        nuevo.setPresentacion("Caja 3 comp.");
        nuevo.setCategoria("Antiparasitarios");
        nuevo.setPrecioUnitario(32000);
        nuevo.setStockActual(20);
        nuevo.setImagen("/img/Medicamentos/Nexgard.jpg");
        nuevo.setIdEspecies(List.of(1L, 1L));
    }

    @Test
    void listar_sinEspecieDevuelveSoloActivos() {
        when(repository.findByActivoTrue()).thenReturn(List.of(med));
        assertEquals(1, service.listar(null, false).size());
        verify(repository).findByActivoTrue();
    }

    @Test
    void listar_conEspecieFiltraPorEspecie() {
        when(repository.findByEspecies_IdAndActivoTrue(1L)).thenReturn(List.of(med));
        List<Medicamento> res = service.listar(1L, false);
        assertEquals(1, res.size());
        verify(repository).findByEspecies_IdAndActivoTrue(1L);
    }

    @Test
    void listar_incluirInactivosDevuelveTodos() {
        when(repository.findAll()).thenReturn(List.of(med));
        service.listar(null, true);
        verify(repository).findAll();
    }

    @Test
    void cambiarPrecio_actualizaPrecioUnitario() {
        PrecioDTO dto = new PrecioDTO();
        dto.setPrecio(5000);
        when(repository.findById(1L)).thenReturn(Optional.of(med));
        when(repository.save(med)).thenReturn(med);

        Medicamento res = service.cambiarPrecio(1L, dto, 1L);
        assertEquals(5000, res.getPrecioUnitario());
        verify(permisoService).validarAdmin(1L);
    }

    @Test
    void descontarStock_restaUnidadesCuandoHayStockSuficiente() {
        when(repository.findById(1L)).thenReturn(Optional.of(med));
        when(repository.save(med)).thenReturn(med);

        Medicamento res = service.descontarStock(1L, 5);
        assertEquals(15, res.getStockActual());
    }

    @Test
    void descontarStock_lanzaBadRequestSiNoHayStockSuficiente() {
        when(repository.findById(1L)).thenReturn(Optional.of(med));

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> service.descontarStock(1L, 50));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
    }

    @Test
    void reponerStock_sumaUnidades() {
        when(repository.findById(1L)).thenReturn(Optional.of(med));
        when(repository.save(med)).thenReturn(med);

        Medicamento res = service.reponerStock(1L, 30, 1L);
        assertEquals(50, res.getStockActual());
        verify(permisoService).validarAdmin(1L);
    }

    @Test
    void reponerStock_cantidadCeroOMuyGrandeLanzaBadRequest() {
        ResponseStatusException cero = assertThrows(ResponseStatusException.class, () -> service.reponerStock(1L, 0, 1L));
        assertEquals(HttpStatus.BAD_REQUEST, cero.getStatusCode());
        ResponseStatusException grande = assertThrows(ResponseStatusException.class, () -> service.reponerStock(1L, 10001, 1L));
        assertEquals(HttpStatus.BAD_REQUEST, grande.getStatusCode());
        verify(repository, never()).save(any());
    }

    @Test
    void reponerStock_siNoEsAdminLanzaForbidden() {
        doThrow(new ResponseStatusException(HttpStatus.FORBIDDEN)).when(permisoService).validarAdmin(5L);
        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> service.reponerStock(1L, 10, 5L));
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
        verify(repository, never()).save(any());
    }

    @Test
    void crear_guardaConLasEspeciesSinRepetir() {
        when(repository.existsByNombreComercialIgnoreCase("Simparica 20mg")).thenReturn(false);
        when(categoriaRepository.existsByNombreAndTipo("Antiparasitarios", "Medicamento")).thenReturn(true);
        when(especieRepository.findById(1L)).thenReturn(Optional.of(perro));
        when(repository.save(any(Medicamento.class))).thenAnswer(invocacion -> invocacion.getArgument(0));

        Medicamento res = service.crear(nuevo, 1L);

        assertEquals("Simparica 20mg", res.getNombreComercial());
        assertEquals(1, res.getEspecies().size());
        assertTrue(res.getActivo());
    }

    @Test
    void crear_especieInexistenteLanzaBadRequest() {
        nuevo.setIdEspecies(List.of(99L));
        when(repository.existsByNombreComercialIgnoreCase("Simparica 20mg")).thenReturn(false);
        when(categoriaRepository.existsByNombreAndTipo("Antiparasitarios", "Medicamento")).thenReturn(true);
        when(especieRepository.findById(99L)).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> service.crear(nuevo, 1L));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        verify(repository, never()).save(any());
    }

    @Test
    void crear_nombreRepetidoLanzaConflict() {
        when(repository.existsByNombreComercialIgnoreCase("Simparica 20mg")).thenReturn(true);
        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> service.crear(nuevo, 1L));
        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
    }

    @Test
    void crear_categoriaDeServicioNoSirveParaMedicamento() {
        nuevo.setCategoria("Consultas");
        when(repository.existsByNombreComercialIgnoreCase("Simparica 20mg")).thenReturn(false);
        when(categoriaRepository.existsByNombreAndTipo("Consultas", "Medicamento")).thenReturn(false);
        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> service.crear(nuevo, 1L));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
    }

    @Test
    void cambiarActivo_desactivaYVuelveAActivar() {
        when(repository.findById(1L)).thenReturn(Optional.of(med));
        when(repository.save(med)).thenReturn(med);

        assertFalse(service.cambiarActivo(1L, false, 1L).getActivo());
        assertTrue(service.cambiarActivo(1L, true, 1L).getActivo());
    }
}
