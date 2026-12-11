package cl.veterinaria.catalogo.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import cl.veterinaria.catalogo.dto.CategoriaNuevaDTO;
import cl.veterinaria.catalogo.model.Categoria;
import cl.veterinaria.catalogo.service.CategoriaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/categorias")
@Tag(name = "Categorias", description = "Categorias de servicios y de medicamentos")
public class CategoriaController {

    private final CategoriaService service;

    public CategoriaController(CategoriaService service) {
        this.service = service;
    }

    // Ej: GET /api/categorias  o  GET /api/categorias?tipo=Servicio
    @GetMapping
    @Operation(summary = "Listar categorias", description = "Publico. Se usa en el filtro de Servicios y en los formularios del admin")
    @ApiResponse(responseCode = "200", description = "Lista de categorias")
    public List<Categoria> listar(
            @Parameter(description = "Servicio o Medicamento (opcional)", example = "Servicio")
            @RequestParam(required = false) String tipo) {
        return service.listar(tipo);
    }

    // Ej: POST /api/categorias?idUsuario=1   con   { "nombre": "Odontología", "tipo": "Servicio" }
    @PostMapping
    @Operation(summary = "Agregar una categoria", description = "Solo Administrador (Admin > Categorias y especies)")
    @ApiResponse(responseCode = "201", description = "Categoria creada")
    @ApiResponse(responseCode = "400", description = "Nombre vacio, muy largo o tipo invalido")
    @ApiResponse(responseCode = "403", description = "Quien lo pide no es administrador")
    @ApiResponse(responseCode = "409", description = "Ya existe esa categoria para ese tipo")
    public ResponseEntity<Categoria> crear(@Valid @RequestBody CategoriaNuevaDTO datos,
            @Parameter(description = "Id del usuario que inicio sesion", example = "1") @RequestParam Long idUsuario) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.crear(datos, idUsuario));
    }
}
