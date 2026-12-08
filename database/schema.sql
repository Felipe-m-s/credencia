CREATE DATABASE IF NOT EXISTS credencia
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE credencia;

CREATE TABLE usuarios (
    id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    firebase_uid  VARCHAR(128) NOT NULL UNIQUE,
    nome          VARCHAR(120) NOT NULL,
    email         VARCHAR(190) NOT NULL,
    perfil        ENUM('organizador', 'participante') NOT NULL DEFAULT 'participante',
    criado_em     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE eventos (
    id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    organizador_id  INT UNSIGNED NOT NULL,
    titulo          VARCHAR(150) NOT NULL,
    descricao       TEXT,
    local           VARCHAR(190) NOT NULL,
    data_hora       DATETIME NOT NULL,
    vagas           INT UNSIGNED NOT NULL,
    status          ENUM('ativo', 'cancelado') NOT NULL DEFAULT 'ativo',
    criado_em       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (organizador_id) REFERENCES usuarios(id),
    INDEX idx_eventos_data (data_hora)
) ENGINE=InnoDB;

CREATE TABLE inscricoes (
    id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    evento_id    INT UNSIGNED NOT NULL,
    usuario_id   INT UNSIGNED NOT NULL,
    codigo       CHAR(32) NOT NULL UNIQUE,
    checkin_em   DATETIME NULL,
    criado_em    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_evento_usuario (evento_id, usuario_id),
    FOREIGN KEY (evento_id) REFERENCES eventos(id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
) ENGINE=InnoDB;