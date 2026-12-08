<?php
declare(strict_types=1);

require __DIR__ . '/../src/helpers.php';
require __DIR__ . '/../src/Database.php';
require __DIR__ . '/../src/Auth.php';

$pdo = null;

try {
    $pdo = Database::conn();
    $usuario = usuario_logado();
    $metodo = $_SERVER['REQUEST_METHOD'];

    if ($metodo === 'GET') {
        $st = $pdo->prepare(
            'SELECT i.codigo, i.checkin_em, e.id AS evento_id, e.titulo, e.local, e.data_hora, e.status
             FROM inscricoes i
             JOIN eventos e ON e.id = i.evento_id
             WHERE i.usuario_id = :uid
             ORDER BY e.data_hora'
        );
        $st->execute([':uid' => $usuario['id']]);
        json_response(['ok' => true, 'inscricoes' => $st->fetchAll()]);
    }

    if ($metodo === 'POST') {
        $corpo = ler_json();
        $acao = (string) ($corpo['acao'] ?? '');
        $eventoId = (int) ($corpo['evento_id'] ?? 0);

        if ($acao === 'inscrever') {
            $pdo->beginTransaction();

            // Trava a linha do evento: inscrições simultâneas ficam em fila
            $st = $pdo->prepare('SELECT vagas, status FROM eventos WHERE id = :id FOR UPDATE');
            $st->execute([':id' => $eventoId]);
            $evento = $st->fetch();
            if (!$evento || $evento['status'] !== 'ativo') {
                $pdo->rollBack();
                json_response(['ok' => false, 'erro' => 'Evento não encontrado'], 404);
            }

            $st = $pdo->prepare('SELECT COUNT(*) FROM inscricoes WHERE evento_id = :id');
            $st->execute([':id' => $eventoId]);
            if ((int) $st->fetchColumn() >= (int) $evento['vagas']) {
                $pdo->rollBack();
                json_response(['ok' => false, 'erro' => 'Evento lotado'], 409);
            }

            $codigo = bin2hex(random_bytes(16));
            try {
                $pdo->prepare(
                    'INSERT INTO inscricoes (evento_id, usuario_id, codigo)
                     VALUES (:evento, :usuario, :codigo)'
                )->execute([
                    ':evento'  => $eventoId,
                    ':usuario' => $usuario['id'],
                    ':codigo'  => $codigo,
                ]);
            } catch (PDOException $e) {
                $pdo->rollBack();
                if ($e->getCode() === '23000') {
                    json_response(['ok' => false, 'erro' => 'Você já está inscrito neste evento'], 409);
                }
                throw $e;
            }

            $pdo->commit();
            json_response(['ok' => true], 201);
        }

        if ($acao === 'cancelar') {
            $st = $pdo->prepare(
                'DELETE FROM inscricoes
                 WHERE evento_id = :evento AND usuario_id = :usuario AND checkin_em IS NULL'
            );
            $st->execute([':evento' => $eventoId, ':usuario' => $usuario['id']]);
            if ($st->rowCount() === 0) {
                json_response(['ok' => false, 'erro' => 'Inscrição não encontrada ou check-in já feito'], 404);
            }
            json_response(['ok' => true]);
        }

        json_response(['ok' => false, 'erro' => 'Ação desconhecida'], 400);
    }

    json_response(['ok' => false, 'erro' => 'Método não permitido'], 405);
} catch (Throwable $e) {
    if ($pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    responder_erro($e);
}