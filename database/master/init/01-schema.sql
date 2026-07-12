-- ============================================================================
--  ESQUEMA INICIAL — Sistema de Gestión de Vehículos
--  Se ejecuta automáticamente en la PRIMERA inicialización del master.
--  Al usar GTID + binlog, estas transacciones se replican al slave.
-- ============================================================================

-- El entrypoint oficial ya seleccionó la base MYSQL_DATABASE, pero lo hacemos
-- explícito para que el script sea legible y auto-contenido.
CREATE DATABASE IF NOT EXISTS vehiculos_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE vehiculos_db;

-- ---------------------------------------------------------------------------
--  Tabla de usuarios (roles: admin / cliente)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nombre        VARCHAR(120)  NOT NULL,
  email         VARCHAR(160)  NOT NULL UNIQUE,
  username      VARCHAR(60)   NOT NULL UNIQUE,
  password_hash VARCHAR(255)  NOT NULL,
  rol           ENUM('admin','cliente') NOT NULL DEFAULT 'cliente',
  created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
--  Tabla de vehículos (catálogo/inventario)
--  placa: UNIQUE => doble validación (app + BD) contra duplicados.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS vehiculos (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  placa       VARCHAR(20)   NOT NULL UNIQUE,
  marca       VARCHAR(60)   NOT NULL,
  modelo      VARCHAR(80)   NOT NULL,
  anio        SMALLINT      NOT NULL,
  color       VARCHAR(40)   NOT NULL,
  categoria   ENUM('sedan','suv','camioneta','hatchback','deportivo','motocicleta') NOT NULL,
  precio      DECIMAL(12,2) NOT NULL,
  descripcion TEXT,
  estado      ENUM('disponible','reservado','vendido') NOT NULL DEFAULT 'disponible',
  image_url   VARCHAR(500),
  created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_marca (marca),
  INDEX idx_categoria (categoria),
  INDEX idx_estado (estado),
  INDEX idx_precio (precio)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
--  Carrito / lista de interés del usuario final
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS carritos (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id  INT NOT NULL,
  vehiculo_id INT NOT NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_carrito (usuario_id, vehiculo_id),
  CONSTRAINT fk_carrito_usuario  FOREIGN KEY (usuario_id)  REFERENCES usuarios(id)  ON DELETE CASCADE,
  CONSTRAINT fk_carrito_vehiculo FOREIGN KEY (vehiculo_id) REFERENCES vehiculos(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
--  Reservas / ventas (histórico de operaciones sobre un vehículo)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reservas (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id  INT NOT NULL,
  vehiculo_id INT NOT NULL,
  tipo        ENUM('reserva','compra') NOT NULL,
  estado      ENUM('activa','completada','cancelada') NOT NULL DEFAULT 'activa',
  monto       DECIMAL(12,2) NOT NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_reserva_usuario  FOREIGN KEY (usuario_id)  REFERENCES usuarios(id),
  CONSTRAINT fk_reserva_vehiculo FOREIGN KEY (vehiculo_id) REFERENCES vehiculos(id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
--  Datos semilla: catálogo de vehículos de demostración.
--  (Los usuarios admin/cliente los crea el backend al arrancar, con
--   contraseñas hasheadas mediante bcrypt — ver bootstrap.js.)
-- ---------------------------------------------------------------------------
INSERT INTO vehiculos (placa, marca, modelo, anio, color, categoria, precio, descripcion, estado, image_url) VALUES
('PYE-1001','Toyota','Corolla',2022,'Blanco','sedan',21990.00,'Sedán confiable, bajo consumo, ideal ciudad.','disponible','https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=800&q=60'),
('PYE-1002','Mazda','CX-5',2023,'Rojo','suv',32990.00,'SUV deportiva con tracción integral y gran seguridad.','disponible','https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=60'),
('PYE-1003','Ford','Ranger',2021,'Gris','camioneta',38990.00,'Camioneta 4x4 robusta para trabajo y aventura.','disponible','https://images.unsplash.com/photo-1605893477799-b99a3b8d6a3e?auto=format&fit=crop&w=800&q=60'),
('PYE-1004','Chevrolet','Onix',2023,'Azul','hatchback',18990.00,'Hatchback ágil y moderno con pantalla táctil.','disponible','https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=800&q=60'),
('PYE-1005','BMW','M4',2022,'Negro','deportivo',78990.00,'Coupé deportivo de alto rendimiento, motor biturbo.','disponible','https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=800&q=60'),
('PYE-1006','Honda','CB500F',2023,'Rojo','motocicleta',7290.00,'Motocicleta naked, equilibrio perfecto potencia/peso.','disponible','https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=60'),
('PYE-1007','Volkswagen','Golf GTI',2021,'Blanco','hatchback',34990.00,'Hot-hatch icónico, tracción delantera, muy divertido.','reservado','https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=60'),
('PYE-1008','Nissan','Frontier',2022,'Plata','camioneta',36990.00,'Pick-up doble cabina, capacidad de carga superior.','disponible','https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=800&q=60'),
('PYE-1009','Hyundai','Tucson',2023,'Verde','suv',31990.00,'SUV familiar con amplio espacio y tecnología híbrida.','disponible','https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=800&q=60'),
('PYE-1010','Kia','Rio',2020,'Amarillo','sedan',15990.00,'Sedán económico, perfecto primer auto.','vendido','https://images.unsplash.com/photo-1549927681-0b673b8243ab?auto=format&fit=crop&w=800&q=60'),
('PYE-1011','Audi','Q5',2022,'Gris','suv',49990.00,'SUV premium, interior de lujo y conducción refinada.','disponible','https://images.unsplash.com/photo-1606152421802-db97b9c7a11b?auto=format&fit=crop&w=800&q=60'),
('PYE-1012','Porsche','911 Carrera',2021,'Blanco','deportivo',129990.00,'Deportivo legendario, motor bóxer, pura adrenalina.','disponible','https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=800&q=60');
