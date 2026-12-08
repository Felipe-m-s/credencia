<?php
declare(strict_types=1);

require_once __DIR__ . '/FirebaseAuth.php';
require_once __DIR__ . '/Database.php';

function usuario_logado(): array
{
    $config = require __DIR__ . '/../config/config.local.php';
    $token = ler_bearer();
    if ($token === null) {
        json_response(['ok' => false, 'erro' => 'Token ausente'], 401);
    }
    try {
        $claims = FirebaseAuth::verificar($token, $config['firebase_project_id']);
    } catch (TokenInvalidoException $e) {
        json_response(['ok' => false, 'erro' => 'Token inválido'], 401);
    }

    $st = Database::conn()->prepare(
        'SELECT id, nome, email, perfil FROM usuarios WHERE firebase_uid = :uid'
    );
    $st->execute([':uid' => $claims['sub']]);
    $usuario = $st->fetch();
    if (!$usuario) {
        json_response(['ok' => false, 'erro' => 'Sessão não iniciada'], 401);
    }
    return $usuario;
}

function exigir_organizador(): array
{
    $usuario = usuario_logado();
    if ($usuario['perfil'] !== 'organizador') {
        json_response(['ok' => false, 'erro' => 'Apenas organizadores'], 403);
    }
    return $usuario;
}