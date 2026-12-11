package cl.veterinaria.catalogo.dto;

import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

// Lo que envia el admin en Admin > Medicamentos para crear un medicamento nuevo.
// Las especies llegan como una lista de ids (ej: [1, 2] = Perro y Gato)
@Data
public class MedicamentoNuevoDTO {

    @NotBlank(message = "Debe ingresar el nombre comercial")
    @Size(max = 100, message = "El nombre comercial no puede tener mas de 100 caracteres")
    @Schema(description = "Nombre con el que se vende", example = "Simparica 20mg")
    private String nombreComercial;

    @NotBlank(message = "Debe ingresar el principio activo")
    @Size(max = 100, message = "El principio activo no puede tener mas de 100 caracteres")
    @Schema(description = "Principio activo", example = "Sarolaner")
    private String principioActivo;

    @NotBlank(message = "Debe ingresar la presentacion")
    @Size(max = 50, message = "La presentacion no puede tener mas de 50 caracteres")
    @Schema(description = "Presentacion del medicamento", example = "Caja 3 comp.")
    private String presentacion;

    @NotBlank(message = "Debe elegir una categoria")
    @Schema(description = "Una categoria de tipo Medicamento (ver GET /api/categorias?tipo=Medicamento)", example = "Antiparasitarios")
    private String categoria;

    @NotNull(message = "Debe ingresar el precio")
    @Min(value = 1, message = "El precio tiene que ser mayor a 0")
    @Max(value = 10000000, message = "El precio no puede ser mayor a 10000000")
    @Schema(description = "Precio en pesos, sin decimales", example = "32000")
    private Integer precioUnitario;

    @NotNull(message = "Debe ingresar el stock")
    @Min(value = 0, message = "El stock no puede ser negativo")
    @Max(value = 10000, message = "El stock no puede ser mayor a 10000")
    @Schema(description = "Unidades con las que parte", example = "20")
    private Integer stockActual;

    @NotBlank(message = "Debe elegir una imagen")
    @Size(max = 150, message = "La ruta de la imagen no puede tener mas de 150 caracteres")
    @Schema(description = "Ruta de la imagen en el front", example = "/img/Medicamentos/Nexgard.jpg")
    private String imagen;

    @NotEmpty(message = "Debe elegir al menos una especie")
    @Schema(description = "Ids de las especies para las que sirve (ver GET /api/especies)", example = "[1, 2]")
    private List<Long> idEspecies;
}
