create database appdb;

use appdb;

show databases;

CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    contrasena VARCHAR(255) NOT NULL,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

show tables;

INSERT INTO usuarios(nombre,email,contrasena)
VALUES ('admin','admin@gmail.com','1234');

UPDATE usuarios
SET email = 'admin@gmail.com'
WHERE id = 1;

drop table usuarios;

SELECT * from usuarios;


CREATE TABLE cuentas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    balance DECIMAL(12,2) DEFAULT 0,
    tipo VARCHAR(50) DEFAULT 'banco', -- ahora es string
    moneda VARCHAR(5) DEFAULT 'UYU',
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

INSERT INTO cuentas (usuario_id, nombre, balance, tipo, moneda)
VALUES (1, 'Cuenta Principal', 1200.00, 'banco', 'UYU');

INSERT INTO cuentas (usuario_id, nombre, balance, tipo, moneda)
VALUES (1,'Prueba', 2200.00, 'personal', 'USD');

SELECT * FROM cuentas


CREATE TABLE movimientos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cuenta_id INT NOT NULL,
    descripcion VARCHAR(255) NOT NULL,
    monto DECIMAL(12,2) NOT NULL,
    tipo ENUM('ingreso','gasto') NOT NULL,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cuenta_id) REFERENCES cuentas(id) ON DELETE CASCADE
);


INSERT INTO movimientos (cuenta_id, descripcion, monto, tipo, fecha)
VALUES (1, 'Compra supermercado', 500.00, 'ingreso', NOW());

SELECT * from movimientos

