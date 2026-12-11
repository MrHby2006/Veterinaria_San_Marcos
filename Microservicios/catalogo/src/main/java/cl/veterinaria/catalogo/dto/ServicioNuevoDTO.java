package cl.veterinaria.catalogo.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

// Lo que envia el admin en Admin > Servicios para crear un servicio nuevo.
// No trae id (lo pone la base de datos) ni activo (todo servicio nuevo parte activo)
@Data
public class ServicioNuevoDTO {

    @NotBlank(message = "Debe ingresar el nombre del servicio")
    @Size(max = 100, message = "El nombre no puede tener mas de 100 caracteres")
    @Schema(description = "Nombre del servicio", example = "Limpieza dental")
    private String nombre;

    @NotBlank(message = "Debe ingresar la descripcion del servicio")
    @Size(max = 255, message = "La descripcion no puede tener mas de 255 caracteres")
    @Schema(description = "Que incluye el servicio", example = "Limpieza del sarro con ultrasonido.")
    private String descripcion;

    @NotBlank(message = "Debe elegir una categoria")
    @Schema(description = "Una categoria de tipo Servicio (ver GET /api/categorias?tipo=Servicio)", example = "Otros")
    private String categoria;

    @NotNull(message = "Debe ingresar el precio")
    @Min(value = 1, message = "El precio tiene que ser mayor a 0")
    @Max(value = 10000000, message = "El precio no puede ser mayor a 10000000")
    @Schema(description = "Precio en pesos, sin decimales", example = "30000")
    private Integer precio;

    @NotBlank(message = "Debe elegir una imagen")
    @Size(max = 150, message = "La ruta de la imagen no puede tener mas de 150 caracteres")
    @Schema(description = "Ruta de la imagen en el front", example = "/img/Servicios/consulta.jpg")
    private String imagen;
}
