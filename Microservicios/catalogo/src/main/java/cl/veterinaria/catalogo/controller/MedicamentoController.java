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

import cl.veterinaria.catalogo.dto.MedicamentoNuevoDTO;
import cl.veterinaria.catalogo.dto.PrecioDTO;
import cl.veterinaria.catalogo.model.Medicamento;
import cl.veterinaria.catalogo.service.MedicamentoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/medicamentos")
@Tag(name = "Medicamentos", description = "Medicamentos de la tienda, precios y stock")
public class MedicamentoController {

    private final MedicamentoService service;

    public MedicamentoController(MedicamentoService service) {
        this.service = service;
    }

    // Ej: GET /api/medicamentos  o  GET /api/medicamentos?idEspecie=2  o  GET /api/medicamentos?incluirInactivos=true
    @GetMapping
    @Operation(summary = "Listar medicamentos", description = "Publico. Devuelve solo los activos; se puede filtrar por especie. Admin > Medicamentos usa incluirInactivos=true")
    @ApiResponse(responseCode = "200", description = "Lista de medicamentos")
    public List<Medicamento> listar(
            @Parameter(description = "Id de la especie a filtrar (opcional)", example = "1")
            @RequestParam(required = false) Long idEspecie,
            @Parameter(description = "true = tambien los desactivados (opcional)", example = "false")
            @RequestParam(defaultValue = "false") boolean incluirInactivos) {
        return service.listar(idEspecie, incluirInactivos);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Buscar un medicamento", description = "Publico. Detalle del medicamento; lo usa ventas para saber precio, stock y si sigue activo")
    @ApiResponse(responseCode = "200", description = "Medicamento encontrado")
    @ApiResponse(responseCode = "404", description = "No existe el medicamento")
    public Medicamento obtener(@PathVariable Long id) {
        return service.obtener(id);
    }

    // Ej: PUT /api/medicamentos/1?idUsuario=1   con   { "precio": 4500 }
    @PutMapping("/{id}")
    @Operation(summary = "Cambiar el precio de un medicamento", description = "Solo Administrador (Admin > Precios)")
    @ApiResponse(responseCode = "200", description = "Precio actualizado")
    @ApiResponse(responseCode = "400", description = "Precio invalido")
    @ApiResponse(responseCode = "403", description = "Quien lo pide no es administrador")
    @ApiResponse(responseCode = "404", description = "No existe el medicamento")
    public ResponseEntity<Medicamento> cambiarPrecio(@PathVariable Long id, @Valid @RequestBody PrecioDTO datos,
            @Parameter(description = "Id del usuario que inicio sesion", example = "1") @RequestParam Long idUsuario) {
        return ResponseEntity.ok(service.cambiarPrecio(id, datos, idUsuario));
    }

    // Ej: PUT /api/medicamentos/3/stock?cantidad=2
    @PutMapping("/{id}/stock")
    @Operation(summary = "Descontar stock", description = "Interno: lo llama ventas al pagar el carrito (ventas ya valido al cliente)")
    @ApiResponse(responseCode = "200", description = "Stock descontado")
    @ApiResponse(responseCode = "400", description = "Cantidad invalida o no hay stock suficiente")
    @ApiResponse(responseCode = "404", description = "No existe el medicamento")
    public ResponseEntity<Medicamento> descontarStock(@PathVariable Long id,
            @Parameter(description = "Unidades a descontar", example = "2") @RequestParam Integer cantidad) {
        return ResponseEntity.ok(service.descontarStock(id, cantidad));
    }

    // Ej: PUT /api/medicamentos/3/reponer?cantidad=50&idUsuario=1
    @PutMapping("/{id}/reponer")
    @Operation(summary = "Reponer stock", description = "Solo Administrador (Admin > Medicamentos). Suma unidades al stock cuando llega mercaderia")
    @ApiResponse(responseCode = "200", description = "Stock repuesto")
    @ApiResponse(responseCode = "400", description = "Cantidad menor a 1 o mayor a 10000")
    @ApiResponse(responseCode = "403", description = "Quien lo pide no es administrador")
    @ApiResponse(responseCode = "404", description = "No existe el medicamento")
    public ResponseEntity<Medicamento> reponerStock(@PathVariable Long id,
            @Parameter(description = "Unidades que llegaron", example = "50") @RequestParam Integer cantidad,
            @Parameter(description = "Id del usuario que inicio sesion", example = "1") @RequestParam Long idUsuario) {
        return ResponseEntity.ok(service.reponerStock(id, cantidad, idUsuario));
    }

    // Ej: POST /api/medicamentos?idUsuario=1
    @PostMapping
    @Operation(summary = "Crear un medicamento", description = "Solo Administrador (Admin > Medicamentos). La categoria tiene que existir en /api/categorias y las especies en /api/especies")
    @ApiResponse(responseCode = "201", description = "Medicamento creado")
    @ApiResponse(responseCode = "400", description = "Datos invalidos, categoria o especie inexistente")
    @ApiResponse(responseCode = "403", description = "Quien lo pide no es administrador")
    @ApiResponse(responseCode = "409", description = "Ya existe un medicamento con ese nombre comercial")
    public ResponseEntity<Medicamento> crear(@Valid @RequestBody MedicamentoNuevoDTO datos,
            @Parameter(description = "Id del usuario que inicio sesion", example = "1") @RequestParam Long idUsuario) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.crear(datos, idUsuario));
    }

    // Ej: PUT /api/medicamentos/5/activo?activo=false&idUsuario=1
    @PutMapping("/{id}/activo")
    @Operation(summary = "Activar o desactivar un medicamento", description = "Solo Administrador (Admin > Medicamentos). Desactivado no aparece en la tienda ni se puede comprar, pero no se borra")
    @ApiResponse(responseCode = "200", description = "Estado actualizado")
    @ApiResponse(responseCode = "400", description = "Falta el parametro activo")
    @ApiResponse(responseCode = "403", description = "Quien lo pide no es administrador")
    @ApiResponse(responseCode = "404", description = "No existe el medicamento")
    public ResponseEntity<Medicamento> cambiarActivo(@PathVariable Long id,
            @Parameter(description = "true = activo, false = desactivado", example = "false") @RequestParam Boolean activo,
            @Parameter(description = "Id del usuario que inicio sesion", example = "1") @RequestParam Long idUsuario) {
        return ResponseEntity.ok(service.cambiarActivo(id, activo, idUsuario));
    }
}
