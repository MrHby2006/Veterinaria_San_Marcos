-- Escalabilidad: el administrador puede hacer crecer el catalogo sin tocar el codigo

-- 1. Servicios y medicamentos se pueden desactivar (no se borran).
--    Asi las citas y compras antiguas siguen mostrando su nombre.
ALTER TABLE servicio ADD activo BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE medicamento ADD activo BOOLEAN NOT NULL DEFAULT TRUE;

-- 2. Categorias que puede elegir el admin al crear un servicio o un medicamento.
--    tipo = 'Servicio' o 'Medicamento' (una misma palabra puede existir en los dos)
CREATE TABLE categoria(

    id_categoria BIGINT NOT NULL AUTO_INCREMENT,
    nombre VARCHAR (30) NOT NULL,
    tipo VARCHAR (20) NOT NULL,
    PRIMARY KEY (id_categoria),
    CONSTRAINT categoria_nombre_tipo_uk UNIQUE (nombre, tipo)
);

-- Las mismas categorias que ya usan los datos de V2
INSERT INTO categoria (nombre, tipo) VALUES
('Consultas', 'Servicio'),
('Vacunación', 'Servicio'),
('Cirugía', 'Servicio'),
('Desparasitación', 'Servicio'),
('Exámenes', 'Servicio'),
('Otros', 'Servicio'),
('Antibióticos', 'Medicamento'),
('Antiparasitarios', 'Medicamento'),
('Antiinflamatorios', 'Medicamento'),
('Dermatología', 'Medicamento'),
('Digestivo', 'Medicamento'),
('Cardíaco', 'Medicamento'),
('Analgésicos', 'Medicamento'),
('Vacunas', 'Medicamento'),
('Suplementos', 'Medicamento');
