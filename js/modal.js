let dialog = null;

function criarDialog() {
  dialog = document.createElement("dialog");
  dialog.className = "modal-confirm";
  dialog.innerHTML = `
    <form method="dialog" class="modal-corpo">
      <h3 class="modal-titulo"></h3>
      <p class="modal-texto"></p>
      <div class="modal-acoes">
        <button type="button" class="secundario" data-acao="nao">Voltar</button>
        <button type="submit" value="sim" class="perigo" data-acao="sim">Confirmar</button>
      </div>
    </form>
  `;

  dialog.querySelector('[data-acao="nao"]').addEventListener("click", () => {
    dialog.close("nao");
  });

  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close("nao");
  });

  document.body.append(dialog);
  return dialog;
}

export function confirmarAcao({
  titulo = "Confirmar ação",
  mensagem = "Deseja continuar?",
  textoConfirmar = "Confirmar",
  textoCancelar = "Voltar",
  perigoso = true,
} = {}) {
  const el = dialog || criarDialog();

  el.querySelector(".modal-titulo").textContent = titulo;
  el.querySelector(".modal-texto").textContent = mensagem;

  const btnNao = el.querySelector('[data-acao="nao"]');
  const btnSim = el.querySelector('[data-acao="sim"]');

  btnNao.textContent = textoCancelar;
  btnSim.textContent = textoConfirmar;
  btnSim.className = perigoso ? "perigo-cheio" : "";

  return new Promise((resolve) => {
    el.addEventListener(
      "close",
      () => resolve(el.returnValue === "sim"),
      { once: true }
    );
    el.showModal();
  });
}