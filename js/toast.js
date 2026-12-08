import { icone } from "./icones.js";

let container = null;

function obterContainer() {
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.className = "toast-container";
    container.setAttribute("aria-live", "polite");
    container.setAttribute("aria-atomic", "false");
    document.body.append(container);
  }
  return container;
}

export function mostrarToast(mensagem, tipo = "info", duracao = 3400) {
  if (!mensagem) return;

  const alvo = obterContainer();
  while (alvo.children.length >= 3) {
    alvo.firstElementChild.remove();
  }

  const toast = document.createElement("div");
  toast.className = `toast toast-${tipo}`;
  toast.setAttribute("role", tipo === "erro" ? "alert" : "status");

  const simbolo = tipo === "sucesso" ? icone("check") : "";
  toast.innerHTML = `
    ${simbolo ? `<span class="toast-icone">${simbolo}</span>` : ""}
    <span class="toast-texto"></span>
  `;
  toast.querySelector(".toast-texto").textContent = mensagem;

  alvo.append(toast);

  requestAnimationFrame(() => {
    toast.classList.add("visivel");
  });

  window.setTimeout(() => {
    toast.classList.remove("visivel");
    toast.addEventListener("transitionend", () => toast.remove(), { once: true });
    window.setTimeout(() => toast.remove(), 350);
  }, duracao);
}