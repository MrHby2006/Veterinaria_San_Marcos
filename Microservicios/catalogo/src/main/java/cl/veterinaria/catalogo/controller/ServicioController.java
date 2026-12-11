package cl.veterinaria.catalogo.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import cl.veterinaria.catalogo.dto.PrecioDTO;
import cl.veterinaria.catalogo.dto.ServicioNuevoDTO;
import cl.veterinaria.catalogo.model.Servicio;
import cl.veterinaria.catalogo.service.ServicioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/servicios")
@Tag(name = "Servicios", description = "Servicios veterinarios y sus precios")
public class ServicioController {

    private final ServicioService service;

    public ServicioController(ServicioService service) {
        this.service = service;
    }

    // Ej: GET /api/servicios  o  GET /api/servicios?categoria=Cirugía  o  GET /api/servicios?incluirInactivos=true
    @GetMapping
    @Operation(summary = "Listar servicios", description = "Publico. Devuelve solo los activos; se puede filtrar por categoria. Admin > Servicios usa incluirInactivos=true")
    @ApiResponse(responseCode = "200", description = "Lista de servicios")
    public List<Servicio> listar(
            @Parameter(description = "Categoria a filtrar (opcional)", example = "Consultas")
            @RequestParam(required = false) String categoria,
            @Parameter(description = "true = tambien los desactivados (opcional)", example = "false")
            @RequestParam(defaultValue = "false") boolean incluirInactivos) {
        return service.listar(categoria, incluirInactivos);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Buscar un servicio", description = "Publico. Lo usa citas para copiar el precio al reservar y revisar que siga activo")
    @ApiResponse(responseCode = "200", description = "Servicio encontrado")
    @ApiResponse(responseCode = "404", description = "No existe el servicio")
    public Servicio obtener(@PathVariable Long id) {
        return service.obtener(id);
    }

    // Ej: PUT /api/servicios/1?idUsuario=1   con   { "precio": 16000 }
    @PutMapping("/{id}")
    @Operation(summary = "Cambiar el precio de un servicio", description = "Solo Administrador (Admin > Precios)")
    @ApiResponse(responseCode = "200", description = "Precio actualizado")
    @ApiResponse(responseCode = "400", description = "Precio invalido")
    @ApiResponse(responseCode = "403", description = "Quien lo pide no es administrador")
    @ApiResponse(responseCode = "404", description = "No existe el servicio")
    public ResponseEntity<Servicio> cambiarPrecio(@PathVariable Long id, @Valid @RequestBody PrecioDTO datos,
            @Parameter(description = "Id del usuario que inicio sesion", example = "1") @RequestParam Long idUsuario) {
        return ResponseEntity.ok(service.cambiarPrecio(id, datos, idUsuario));
    }

    // Ej: POST /api/servicios?idUsuario=1
    @PostMapping
    @Operation(summary = "Crear un servicio", description = "Solo Administrador (Admin > Servicios). La categoria tiene que existir en /api/categorias")
    @ApiResponse(responseCode = "201", description = "Servicio creado")
    @ApiResponse(responseCode = "400", description = "Datos invalidos o categoria inexistente")
    @ApiResponse(responseCode = "403", description = "Quien lo pide no es administrador")
    @ApiResponse(responseCode = "409", description = "Ya existe un servicio con ese nombre")
    public ResponseEntity<Servicio> crear(@Valid @RequestBody ServicioNuevoDTO datos,
            @Parameter(description = "Id del usuario que inicio sesion", example = "1") @RequestParam Long idUsuario) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.crear(datos, idUsuario));
    }

    // Ej: PUT /api/servicios/5/activo?activo=false&idUsuario=1
    @PutMapping("/{id}/activo")
    @Operation(summary = "Activar o desactivar un servicio", description = "Solo Administrador (Admin > Servicios). Desactivado no aparece en la pagina ni se puede reservar, pero no se borra")
    @ApiResponse(responseCode = "200", description = "Estado actualizado")
    @ApiResponse(responseCode = "400", description = "Falta el parametro activo")
    @ApiResponse(responseCode = "403", description = "Quien lo pide no es administrador")
    @ApiResponse(responseCode = "404", description = "No existe el servicio")
    public ResponseEntity<Servicio> cambiarActivo(@PathVariable Long id,
            @Parameter(description = "true = activo, false = desactivado", example = "false") @RequestParam Boolean activo,
            @Parameter(description = "Id del usuario que inicio sesion", example = "1") @RequestParam Long idUsuario) {
        return ResponseEntity.ok(service.cambiarActivo(id, activo, idUsuario));
    }
}
