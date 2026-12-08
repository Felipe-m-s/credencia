<?php
declare(strict_types=1);

require __DIR__ . '/../src/helpers.php';
require __DIR__ . '/../src/Database.php';
require __DIR__ . '/../src/FirebaseAuth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['ok' => false, 'erro' => 'Método não permitido'], 405);
}

$config = require __DIR__ . '/../config/config.local.php';
$token = ler_bearer();
if ($token === null) {
    json_response(['ok' => false, 'erro' => 'Token ausente'], 401);
}

try {
    $claims = FirebaseAuth::verificar($token, $config['firebase_project_id']);

    $email = trim((string) ($claims['email'] ?? ''));
    if ($email === '') {
        json_response(['ok' => false, 'erro' => 'Conta sem e-mail'], 401);
    }
    $nome = trim((string) ($claims['name'] ?? '')) ?: explode('@', $email)[0];

    $organizadores = array_map('strtolower', $config['organizadores'] ?? []);
    $ehOrganizador = !empty($claims['email_verified'])
        && in_array(strtolower($email), $organizadores, true);
    $perfil = $ehOrganizador ? 'organizador' : 'participante';

    $pdo = Database::conn();
    $pdo->prepare(
        "INSERT INTO usuarios (firebase_uid, nome, email, perfil)
         VALUES (:uid, :nome, :email, :perfil)
         ON DUPLICATE KEY UPDATE
            nome = VALUES(nome),
            email = VALUES(email),
            perfil = IF(VALUES(perfil) = 'organizador', 'organizador', perfil)"
    )->execute([
        ':uid'    => $claims['sub'],
        ':nome'   => mb_substr($nome, 0, 120),
        ':email'  => mb_substr($email, 0, 190),
        ':perfil' => $perfil,
    ]);

    $st = $pdo->prepare('SELECT id, nome, email, perfil FROM usuarios WHERE firebase_uid = :uid');
    $st->execute([':uid' => $claims['sub']]);

    json_response(['ok' => true, 'usuario' => $st->fetch()]);
} catch (TokenInvalidoException $e) {
    $dados = ['ok' => false, 'erro' => 'Token inválido'];
    if (!empty($config['debug'])) {
        $dados['detalhe'] = $e->getMessage();
    }
    json_response($dados, 401);
}catch (Throwable $e) {
    responder_erro($e);
}