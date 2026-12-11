package cl.veterinaria.catalogo.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

// Categorias que el admin puede elegir al crear un servicio o un medicamento.
// Servicio y Medicamento guardan el nombre de la categoria como texto
// (igual que antes), y el backend revisa que exista en esta tabla.
@Data
@Entity
@Table(name = "categoria")
@Schema(description = "Categoria de servicios o de medicamentos")
public class Categoria {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_categoria")
    @Schema(description = "Id unico de la categoria", example = "1")
    private Long id;

    @Column(nullable = false, length = 30)
    @Schema(description = "Nombre de la categoria", example = "Consultas")
    private String nombre;

    @Column(nullable = false, length = 20)
    @Schema(description = "A que pertenece: Servicio o Medicamento", example = "Servicio")
    private String tipo;
}
