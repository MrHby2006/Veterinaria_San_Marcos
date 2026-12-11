package cl.veterinaria.catalogo.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import cl.veterinaria.catalogo.dto.EspecieNuevaDTO;
import cl.veterinaria.catalogo.model.Especie;
import cl.veterinaria.catalogo.service.EspecieService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/especies")
@Tag(name = "Especies", description = "Especies de mascotas que atiende la clinica")
public class EspecieController {

    private final EspecieService service;

    public EspecieController(EspecieService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Listar especies", description = "Publico. Se usa en Reservar hora, en el filtro de Medicamentos y al crear un medicamento")
    @ApiResponse(responseCode = "200", description = "Lista de especies")
    public List<Especie> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Buscar una especie", description = "Publico. Lo usa contenido para revisar las especies de un consejo")
    @ApiResponse(responseCode = "200", description = "Especie encontrada")
    @ApiResponse(responseCode = "404", description = "No existe la especie")
    public Especie obtener(@PathVariable Long id) {
        return service.obtener(id);
    }

    // Ej: POST /api/especies?idUsuario=1   con   { "nombre": "Hurón" }
    @PostMapping
    @Operation(summary = "Agregar una especie", description = "Solo Administrador (Admin > Categorias y especies)")
    @ApiResponse(responseCode = "201", description = "Especie creada")
    @ApiResponse(responseCode = "400", description = "Nombre vacio o muy largo")
    @ApiResponse(responseCode = "403", description = "Quien lo pide no es administrador")
    @ApiResponse(responseCode = "409", description = "Ya existe esa especie")
    public ResponseEntity<Especie> crear(@Valid @RequestBody EspecieNuevaDTO datos,
            @Parameter(description = "Id del usuario que inicio sesion", example = "1") @RequestParam Long idUsuario) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.crear(datos, idUsuario));
    }
}
