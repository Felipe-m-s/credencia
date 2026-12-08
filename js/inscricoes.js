import { chamar, formatarData } from "./servidor.js";

const area = document.getElementById("area-inscricoes");
const lista = document.getElementById("lista-inscricoes");
const msg = document.getElementById("msg-inscricoes");

function criarItem(insc) {
  const li = document.createElement("li");

  const titulo = document.createElement("strong");
  titulo.textContent = insc.titulo + (insc.status === "cancelado" ? " (cancelado)" : "");

  const info = document.createElement("div");
  info.textContent = `${formatarData(insc.data_hora)} · ${insc.local}`;

  li.append(titulo, info);

  if (insc.checkin_em) {
    const p = document.createElement("p");
    p.textContent = `Presença confirmada em ${formatarData(insc.checkin_em)}`;
    li.append(p);
  } else if (insc.status === "ativo") {
    const btnQr = document.createElement("button");
    btnQr.textContent = "Ver QR Code";

    const btnCancelar = document.createElement("button");
    btnCancelar.textContent = "Cancelar inscrição";
    btnCancelar.addEventListener("click", () => cancelarInscricao(insc.evento_id));

    const caixa = document.createElement("div");
    caixa.hidden = true;
    let gerado = false;

    btnQr.addEventListener("click", () => {
      caixa.hidden = !caixa.hidden;
      if (!caixa.hidden && !gerado) {
        new QRCode(caixa, { text: insc.codigo, width: 200, height: 200 });
        const codigoTexto = document.createElement("small");
        codigoTexto.textContent = insc.codigo;
        caixa.append(codigoTexto);
        gerado = true;
      }
      btnQr.textContent = caixa.hidden ? "Ver QR Code" : "Ocultar QR Code";
    });

    li.append(btnQr, btnCancelar, caixa);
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