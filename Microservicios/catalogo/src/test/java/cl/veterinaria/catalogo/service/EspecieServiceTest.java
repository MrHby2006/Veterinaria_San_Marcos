package cl.veterinaria.catalogo.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import cl.veterinaria.catalogo.dto.EspecieNuevaDTO;
import cl.veterinaria.catalogo.model.Especie;
import cl.veterinaria.catalogo.repository.EspecieRepository;

@ExtendWith(MockitoExtension.class)
class EspecieServiceTest {

    @Mock
    private EspecieRepository repository;

    @Mock
    private PermisoService permisoService;

    @InjectMocks
    private EspecieService service;

    private EspecieNuevaDTO datos(String nombre) {
        EspecieNuevaDTO dto = new EspecieNuevaDTO();
        dto.setNombre(nombre);
        return dto;
    }

    @Test
    void obtener_inexistenteLanzaNotFound() {
        when(repository.findById(99L)).thenReturn(Optional.empty());
        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> service.obtener(99L));
        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
    }

    @Test
    void crear_guardaLaEspecie() {
        when(repository.existsByNombreIgnoreCase("Hurón")).thenReturn(false);
        when(repository.save(any(Especie.class))).thenAnswer(invocacion -> invocacion.getArgument(0));

        Especie res = service.crear(datos(" Hurón "), 1L);
        assertEquals("Hurón", res.getNombre());
        verify(permisoService).validarAdmin(1L);
    }

    @Test
    void crear_repetidaLanzaConflict() {
        when(repository.existsByNombreIgnoreCase("Perro")).thenReturn(true);
        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> service.crear(datos("Perro"), 1L));
        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
        verify(repository, never()).save(any());
    }
}
