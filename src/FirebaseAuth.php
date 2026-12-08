<?php
declare(strict_types=1);

class TokenInvalidoException extends RuntimeException {}

final class FirebaseAuth
{
    private const URL_CERTS =
        'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

    public static function verificar(string $idToken, string $projectId): array
    {
        $partes = explode('.', $idToken);
        if (count($partes) !== 3) {
            throw new TokenInvalidoException('Token malformado');
        }
        [$h64, $p64, $s64] = $partes;

        $header  = json_decode(self::b64urlDecode($h64), true);
        $payload = json_decode(self::b64urlDecode($p64), true);
        $assin   = self::b64urlDecode($s64);

        if (!is_array($header) || !is_array($payload)
            || ($header['alg'] ?? '') !== 'RS256' || empty($header['kid'])) {
            throw new TokenInvalidoException('Cabeçalho inválido');
        }

        $kid = (string) $header['kid'];
        $certs = self::certificados();
        if (!isset($certs[$kid])) {
            $certs = self::certificados(true);
        }
        if (!isset($certs[$kid])) {
            throw new TokenInvalidoException('Chave desconhecida');
        }

        if (openssl_verify("$h64.$p64", $assin, $certs[$kid], OPENSSL_ALGO_SHA256) !== 1) {
            throw new TokenInvalidoException('Assinatura inválida');
        }

                $agora = time();
        if (($payload['aud'] ?? '') !== $projectId) {
            throw new TokenInvalidoException('aud diferente: token=' . ($payload['aud'] ?? '?') . ' / config=' . $projectId);
        }
        if (($payload['iss'] ?? '') !== "https://securetoken.google.com/$projectId") {
            throw new TokenInvalidoException('iss diferente: ' . ($payload['iss'] ?? '?'));
        }
        if (($payload['exp'] ?? 0) < $agora) {
            throw new TokenInvalidoException('token expirado (relógio do PC adiantado?) exp=' . ($payload['exp'] ?? 0) . ' agora=' . $agora);
        }
        if (($payload['iat'] ?? PHP_INT_MAX) > $agora + 300) {
            throw new TokenInvalidoException('token emitido no futuro (relógio do PC atrasado?) iat=' . ($payload['iat'] ?? 0) . ' agora=' . $agora);
        }
        if (empty($payload['sub'])) {
            throw new TokenInvalidoException('sub ausente');
        }

        return $payload;
    }

    private static function b64urlDecode(string $s): string
    {
        $r = base64_decode(strtr($s, '-_', '+/') . str_repeat('=', (4 - strlen($s) % 4) % 4), true);
        if ($r === false) {
            throw new TokenInvalidoException('Token malformado');
        }
        return $r;
    }

    private static function certificados(bool $atualizar = false): array
    {
        $arquivo = __DIR__ . '/../config/google_certs.json';
        $cache = is_file($arquivo) ? json_decode((string) file_get_contents($arquivo), true) : null;

        if (!$atualizar && is_array($cache) && ($cache['expira'] ?? 0) > time()) {
            return $cache['certs'];
        }

        $json  = self::baixar(self::URL_CERTS);
        $certs = $json !== null ? json_decode($json, true) : null;

        if (is_array($certs) && $certs) {
            @file_put_contents($arquivo, json_encode(['expira' => time() + 3600, 'certs' => $certs]));
            return $certs;
        }
        if (is_array($cache) && !empty($cache['certs'])) {
            return $cache['certs'];
        }
        throw new RuntimeException('Não foi possível obter as chaves públicas do Google');
    }

    private static function baixar(string $url): ?string
    {
        if (function_exists('curl_init')) {
            $ch = curl_init($url);
            curl_setopt_array($ch, [
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_TIMEOUT => 5,
                CURLOPT_CONNECTTIMEOUT => 5,
            ]);
            $r = curl_exec($ch);
            $codigo = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            curl_close($ch);
            return ($r !== false && $codigo === 200) ? $r : null;
        }
        $r = @file_get_contents($url, false, stream_context_create(['http' => ['timeout' => 5]]));
        return $r === false ? null : $r;
    }
}