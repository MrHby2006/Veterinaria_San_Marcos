package cl.veterinaria.catalogo.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

// Lo que envia el admin en Admin > Categorias y especies
@Data
public class CategoriaNuevaDTO {

    @NotBlank(message = "Debe ingresar el nombre de la categoria")
    @Size(max = 30, message = "La categoria no puede tener mas de 30 caracteres")
    @Schema(description = "Nombre de la categoria", example = "Odontología")
    private String nombre;

    // @Pattern revisa que el texto sea exactamente una de las dos opciones
    @NotBlank(message = "Debe elegir si es de servicios o de medicamentos")
    @Pattern(regexp = "Servicio|Medicamento", message = "El tipo tiene que ser Servicio o Medicamento")
    @Schema(description = "Servicio o Medicamento", example = "Servicio")
    private String tipo;
}
