package cl.veterinaria.catalogo.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import cl.veterinaria.catalogo.dto.CategoriaNuevaDTO;
import cl.veterinaria.catalogo.model.Categoria;
import cl.veterinaria.catalogo.repository.CategoriaRepository;

@ExtendWith(MockitoExtension.class)
class CategoriaServiceTest {

    @Mock
    private CategoriaRepository repository;

    @Mock
    private PermisoService permisoService;

    @InjectMocks
    private CategoriaService service;

    private CategoriaNuevaDTO datos(String nombre, String tipo) {
        CategoriaNuevaDTO dto = new CategoriaNuevaDTO();
        dto.setNombre(nombre);
        dto.setTipo(tipo);
        return dto;
    }

    @Test
    void listar_sinTipoDevuelveTodas() {
        when(repository.findAllByOrderByIdAsc()).thenReturn(List.of(new Categoria()));
        assertEquals(1, service.listar(null).size());
    }

    @Test
    void listar_conTipoFiltra() {
        service.listar("Servicio");
        verify(repository).findByTipoOrderByIdAsc("Servicio");
    }

    @Test
    void crear_guardaLaCategoriaSinEspacios() {
        when(repository.existsByNombreIgnoreCaseAndTipo("Odontología", "Servicio")).thenReturn(false);
        when(repository.save(any(Categoria.class))).thenAnswer(invocacion -> invocacion.getArgument(0));

        Categoria res = service.crear(datos("  Odontología ", "Servicio"), 1L);
        assertEquals("Odontología", res.getNombre());
        assertEquals("Servicio", res.getTipo());
        verify(permisoService).validarAdmin(1L);
    }

    @Test
    void crear_repetidaLanzaConflict() {
        when(repository.existsByNombreIgnoreCaseAndTipo("Consultas", "Servicio")).thenReturn(true);
        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> service.crear(datos("Consultas", "Servicio"), 1L));
        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
        verify(repository, never()).save(any());
    }

    @Test
    void crear_siNoEsAdminLanzaForbidden() {
        doThrow(new ResponseStatusException(HttpStatus.FORBIDDEN)).when(permisoService).validarAdmin(5L);
        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> service.crear(datos("X", "Servicio"), 5L));
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
    }
}
