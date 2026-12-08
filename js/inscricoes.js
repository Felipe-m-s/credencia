import { chamar, formatarData } from "./servidor.js";

const area = document.getElementById("area-inscricoes");
const lista = document.getElementById("lista-inscricoes");
const msg = document.getElementById("msg-inscricoes");

function criarItem(insc) {
  const li = document.createElement("li");

  const titulo = document.createElement("strong");
  titulo.textContent = insc.titulo + (insc.status === "cancelado" ? " (cancelado)" : "");

  const info = document.createElement("div");
  info.className = "meta";
  info.textContent = `${formatarData(insc.data_hora)} · ${insc.local}`;

  li.append(titulo, info);

  const acoes = document.createElement("div");
  acoes.className = "acoes";

  if (insc.checkin_em) {
    const selo = document.createElement("span");
    selo.className = "selo ok";
    selo.textContent = `Presença confirmada em ${formatarData(insc.checkin_em)}`;
    acoes.append(selo);
    li.append(acoes);
  } else if (insc.status === "ativo") {
    const btnQr = document.createElement("button");
    btnQr.className = "secundario";
    btnQr.textContent = "Ver QR Code";

    const btnCancelar = document.createElement("button");
    btnCancelar.className = "perigo";
    btnCancelar.textContent = "Cancelar inscrição";
    btnCancelar.addEventListener("click", () => cancelarInscricao(insc.evento_id));

    acoes.append(btnQr, btnCancelar);

    const caixa = document.createElement("div");
    caixa.className = "qr-caixa";
    caixa.hidden = true;
    let gerado = false;

    btnQr.addEventListener("click", () => {
      caixa.hidden = !caixa.hidden;
      if (!caixa.hidden && !gerado) {
        const alvo = document.createElement("div");
        alvo.className = "qr";
        new QRCode(alvo, { text: insc.codigo, width: 200, height: 200 });

        const codigoTexto = document.createElement("small");
        codigoTexto.textContent = insc.codigo;

        caixa.append(alvo, codigoTexto);
        gerado = true;
      }
      btnQr.textContent = caixa.hidden ? "Ver QR Code" : "Ocultar QR Code";
    });

    li.append(acoes, caixa);
  } else {
    li.append(acoes);
  }
  return li;
}

async function carregarInscricoes() {
  try {
    const { inscricoes } = await chamar("inscricoes.php");
    lista.replaceChildren(...inscricoes.map(criarItem));
    msg.textContent = inscricoes.length ? "" : "Você ainda não se inscreveu em nenhum evento.";
  } catch (e) {
    msg.textContent = e.message;
  }
}

async function cancelarInscricao(eventoId) {
  if (!confirm("Cancelar sua inscrição?")) return;
  try {
    await chamar("inscricoes.php", {
      method: "POST",
      corpo: { acao: "cancelar", evento_id: eventoId },
    });
    document.dispatchEvent(new Event("inscricoes-mudaram"));
  } catch (e) {
    msg.textContent = e.message;
  }
}

document.addEventListener("inscricoes-mudaram", () => {
  if (!area.hidden) carregarInscricoes();
});

export async function iniciarInscricoes() {
  area.hidden = false;
  await carregarInscricoes();
}

export function limparInscricoes() {
  area.hidden = true;
  lista.replaceChildren();
  msg.textContent = "";
}