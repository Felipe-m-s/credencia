<?php
declare(strict_types=1);

require __DIR__ . '/../src/helpers.php';
require __DIR__ . '/../src/Database.php';
require __DIR__ . '/../src/Auth.php';

function validar_evento(array $d): array
{
    $titulo    = trim((string) ($d['titulo'] ?? ''));
    $local     = trim((string) ($d['local'] ?? ''));
    $descricao = trim((string) ($d['descricao'] ?? ''));
    $vagas     = filter_var($d['vagas'] ?? null, FILTER_VALIDATE_INT,
                            ['options' => ['min_range' => 1, 'max_range' => 100000]]);
    $quando    = DateTime::createFromFormat('Y-m-d\TH:i', (string) ($d['data_hora'] ?? ''));

    $erros = [];
    if ($titulo === '' || mb_strlen($titulo) > 150) $erros[] = 'Título obrigatório (até 150 caracteres).';
    if ($local === '' || mb_strlen($local) > 190)   $erros[] = 'Local obrigatório (até 190 caracteres).';
    if ($vagas === false)                           $erros[] = 'Vagas deve ser um número maior que zero.';
    if ($quando === false)                          $erros[] = 'Data e hora inválidas.';
    if ($erros) {
        json_response(['ok' => false, 'erro' => implode(' ', $erros)], 422);
    }

    return [
        'titulo'    => $titulo,
        'descricao' => $descricao !== '' ? $descricao : null,
        'local'     => $local,
        'data_hora' => $quando->format('Y-m-d H:i:s'),
        'vagas'     => $vagas,
    ];
}

function evento_do_organizador(PDO $pdo, int $id, int $usuarioId): array
{
    $st = $pdo->prepare('SELECT * FROM eventos WHERE id = :id');
    $st->execute([':id' => $id]);
    $evento = $st->fetch();
    if (!$evento) {
        json_response(['ok' => false, 'erro' => 'Evento não encontrado'], 404);
    }
    if ((int) $evento['organizador_id'] !== $usuarioId) {
        json_response(['ok' => false, 'erro' => 'Este evento é de outro organizador'], 403);
    }
    return $evento;
}

try {
    $pdo = Database::conn();
    $metodo = $_SERVER['REQUEST_METHOD'];

    if ($metodo === 'GET') {
        $usuario = usuario_logado();
        $busca = '%' . trim((string) ($_GET['q'] ?? '')) . '%';

                $st = $pdo->prepare(
            "SELECT e.id, e.titulo, e.descricao, e.local, e.data_hora, e.vagas,
                    (e.organizador_id = :uid1) AS meu,
                    (SELECT COUNT(*) FROM inscricoes i WHERE i.evento_id = e.id) AS inscritos,
                    (SELECT COUNT(*) FROM inscricoes i2
                        WHERE i2.evento_id = e.id AND i2.usuario_id = :uid2) AS inscrito
            FROM eventos e
            WHERE e.status = 'ativo' AND (e.titulo LIKE :q1 OR e.local LIKE :q2)
            ORDER BY e.data_hora"
        );
        $st->execute([
            ':uid1' => $usuario['id'],
            ':uid2' => $usuario['id'],
            ':q1'   => $busca,
            ':q2'   => $busca,
        ]);
        json_response(['ok' => true, 'eventos' => $st->fetchAll()]);
    }

    if ($metodo === 'POST') {
        $usuario = exigir_organizador();
        $corpo = ler_json();
        $acao = (string) ($corpo['acao'] ?? '');

        if ($acao === 'criar') {
            $d = validar_evento($corpo);
            $pdo->prepare(
                'INSERT INTO eventos (organizador_id, titulo, descricao, local, data_hora, vagas)
                 VALUES (:org, :titulo, :descricao, :local, :data_hora, :vagas)'
            )->execute([
                ':org'       => $usuario['id'],
                ':titulo'    => $d['titulo'],
                ':descricao' => $d['descricao'],
                ':local'     => $d['local'],
                ':data_hora' => $d['data_hora'],
                ':vagas'     => $d['vagas'],
            ]);
            json_response(['ok' => true, 'id' => (int) $pdo->lastInsertId()], 201);
        }

        if ($acao === 'editar') {
            $id = (int) ($corpo['id'] ?? 0);
            evento_do_organizador($pdo, $id, (int) $usuario['id']);
            $d = validar_evento($corpo);

            $st = $pdo->prepare('SELECT COUNT(*) FROM inscricoes WHERE evento_id = :id');
            $st->execute([':id' => $id]);
            if ($d['vagas'] < (int) $st->fetchColumn()) {
                json_response(['ok' => false, 'erro' => 'Vagas não pode ser menor que o número de inscritos.'], 422);
            }

            $pdo->prepare(
                'UPDATE eventos SET titulo = :titulo, descricao = :descricao, local = :local,
                        data_hora = :data_hora, vagas = :vagas WHERE id = :id'
            )->execute([
                ':titulo'    => $d['titulo'],
                ':descricao' => $d['descricao'],
                ':local'     => $d['local'],
                ':data_hora' => $d['data_hora'],
                ':vagas'     => $d['vagas'],
                ':id'        => $id,
            ]);
            json_response(['ok' => true]);
        }

        if ($acao === 'cancelar') {
            $id = (int) ($corpo['id'] ?? 0);
            evento_do_organizador($pdo, $id, (int) $usuario['id']);
            $pdo->prepare("UPDATE eventos SET status = 'cancelado' WHERE id = :id")
                ->execute([':id' => $id]);
            json_response(['ok' => true]);
        }

        json_response(['ok' => false, 'erro' => 'Ação desconhecida'], 400);
    }

    json_response(['ok' => false, 'erro' => 'Método não permitido'], 405);
} catch (Throwable $e) {
    responder_erro($e);
}