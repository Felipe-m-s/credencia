<?php
declare(strict_types=1);

require __DIR__ . '/../src/helpers.php';
require __DIR__ . '/../src/Database.php';

try {
    $total = Database::conn()->query('SELECT COUNT(*) FROM eventos')->fetchColumn();
    json_response(['ok' => true, 'eventos' => (int) $total]);
} catch (Throwable $e) {
    error_log($e->getMessage());
    json_response(['ok' => false, 'erro' => 'Falha na conexão com o banco'], 500);
}