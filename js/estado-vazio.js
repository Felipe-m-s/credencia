import { icone } from "./icones.js";

export function criarEstadoVazio({
  nomeIcone = "calendario",
  titulo = "Nada por aqui ainda",
  descricao = "",
  textoBotao = "",
  aoClicarBotao = null,
}) {
  const box = document.createElement("div");
  box.className = "estado-vazio";

  const iconeBox = document.createElement("div");
  iconeBox.className = "estado-vazio-icone";
  iconeBox.setAttribute("aria-hidden", "true");
  iconeBox.innerHTML = icone(nomeIcone);

  const h3 = document.createElement("h3");
  h3.className = "estado-vazio-titulo";
  h3.textContent = titulo;

  box.append(iconeBox, h3);

  if (descricao) {
    const p = document.createElement("p");
    p.className = "estado-vazio-texto";
    p.textContent = descricao;
    box.append(p);
  }

  if (textoBotao && typeof aoClicarBotao === "function") {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "secundario estado-vazio-btn";
    btn.textContent = textoBotao;
    btn.addEventListener("click", aoClicarBotao);
    box.append(btn);
  }

  return box;
}