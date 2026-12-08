<?php
declare(strict_types=1);

function json_response(array $dados, int $status = 200)
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($dados, JSON_UNESCAPED_UNICODE);
    exit;
}

function ler_bearer(): ?string
{
    $h = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? null;
    if ($h === null && function_exists('getallheaders')) {
        foreach (getallheaders() as $k => $v) {
            if (strcasecmp($k, 'Authorization') === 0) {
                $h = $v;
                break;
            }
        }
    }
    if ($h !== null && preg_match('/^Bearer\s+(.+)$/i', $h, $m)) {
        return $m[1];
    }
    return null;
}

function responder_erro(Throwable $e, string $mensagem = 'Erro interno no servidor')
{
    error_log($e->getMessage());
    $config = require __DIR__ . '/../config/config.local.php';
    $dados = ['ok' => false, 'erro' => $mensagem];
    if (!empty($config['debug'])) {
        $dados['detalhe'] = $e->getMessage();
    }
    json_response($dados, 500);
}

function ler_json(): array
{
    $dados = json_decode((string) file_get_contents('php://input'), true);
    return is_array($dados) ? $dados : [];
}
