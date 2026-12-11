package cl.veterinaria.catalogo.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

// Lo que envia el admin en Admin > Categorias y especies
@Data
public class EspecieNuevaDTO {

    @NotBlank(message = "Debe ingresar el nombre de la especie")
    @Size(max = 30, message = "La especie no puede tener mas de 30 caracteres")
    @Schema(description = "Nombre de la especie", example = "Hurón")
    private String nombre;
}
