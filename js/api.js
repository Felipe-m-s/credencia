export async function api(rota, { method = "GET", corpo = null } = {}) {
  const resp = await fetch(`api/${rota}`, {
    method,
    headers: corpo ? { "Content-Type": "application/json" } : {},
    body: corpo ? JSON.stringify(corpo) : null,
  });
  const dados = await resp.json();
  if (!resp.ok) throw new Error(dados.erro ?? "Erro na requisição");
  return dados;
}