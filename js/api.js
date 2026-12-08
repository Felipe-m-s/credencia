export async function api(rota, { method = "GET", corpo = null, token = null } = {}) {
  const headers = {};
  if (corpo) headers["Content-Type"] = "application/json";
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const resp = await fetch(`api/${rota}`, {
    method,
    headers,
    body: corpo ? JSON.stringify(corpo) : null,
  });

  const texto = await resp.text();
  let dados;
  try {
    dados = JSON.parse(texto);
  } catch {
    throw new Error(`Resposta inesperada do servidor (HTTP ${resp.status})`);
  }
  if (!resp.ok) throw new Error(dados.detalhe ?? dados.erro ?? "Erro na requisição");
  return dados;
}