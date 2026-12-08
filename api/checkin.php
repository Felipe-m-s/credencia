<?php
declare(strict_types=1);

require __DIR__ . '/../src/helpers.php';
require __DIR__ . '/../src/Database.php';
require __DIR__ . '/../src/Auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['ok' => false, 'erro' => 'Método não permitido'], 405);
}

try {
    $organizador = exigir_organizador();
    $codigo = trim((string) (ler_json()['codigo'] ?? ''));

    if (!preg_match('/^[a-f0-9]{32}$/', $codigo)) {
        json_response(['ok' => false, 'erro' => 'QR Code inválido'], 422);
    }

    $pdo = Database::conn();
    $st = $pdo->prepare(
        'SELECT i.id, i.checkin_em, e.id AS evento_id, e.titulo, e.organizador_id, e.status, u.nome
         FROM inscricoes i
         JOIN eventos e ON e.id = i.evento_id
         JOIN usuarios u ON u.id = i.usuario_id
         WHERE i.codigo = :codigo'
    );
    $st->execute([':codigo' => $codigo]);
    $insc = $st->fetch();

    if (!$insc) {
        json_response(['ok' => false, 'erro' => 'Inscrição não encontrada'], 404);
    }
    if ((int) $insc['organizador_id'] !== (int) $organizador['id']) {
        json_response(['ok' => false, 'erro' => 'Este código é de um evento de outro organizador'], 403);
    }
    if ($insc['status'] !== 'ativo') {
        json_response(['ok' => false, 'erro' => 'Evento cancelado'], 409);
    }
    if ($insc['checkin_em'] !== null) {
        json_response([
            'ok'   => false,
            'erro' => "{$insc['nome']} já fez check-in em {$insc['checkin_em']}",
        ], 409);
    }

    $up = $pdo->prepare(
        'UPDATE inscricoes SET checkin_em = NOW() WHERE id = :id AND checkin_em IS NULL'
    );
    $up->execute([':id' => $insc['id']]);
    if ($up->rowCount() === 0) {
        json_response(['ok' => false, 'erro' => 'Check-in já realizado'], 409);
    }

    json_response(['ok' => true, 'checkin' => [
        'inscricao_id' => (int) $insc['id'],
        'evento_id'    => (int) $insc['evento_id'],
        'nome'         => $insc['nome'],
        'evento'       => $insc['titulo'],
    ]]);
} catch (Throwable $e) {
    responder_erro($e);
}