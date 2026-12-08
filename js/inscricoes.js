import { chamar, formatarData } from "./servidor.js";
import { icone } from "./icones.js";
import { mostrarSkeleton } from "./skeleton.js";
import { mostrarToast } from "./toast.js";
import { confirmarAcao } from "./modal.js";
import { criarEstadoVazio } from "./estado-vazio.js";

const area = document.getElementById("area-inscricoes");
const lista = document.getElementById("lista-inscricoes");
const msg = document.getElementById("msg-inscricoes");

let participanteAtual = { nome: "", foto: "" };

function criarBlocoParticipante() {
  const box = document.createElement("div");
  box.className = "ingresso-participante";

  if (participanteAtual.foto) {
    const img = document.createElement("img");
    img.className = "ingresso-avatar";
    img.src = participanteAtual.foto;
    img.alt = participanteAtual.nome || "Participante";
    img.referrerPolicy = "no-referrer";
    box.append(img);
  } else {
    const inicial = document.createElement("span");
    inicial.className = "ingresso-avatar ingresso-iniciais";
    inicial.textContent = (participanteAtual.nome || "P").trim().charAt(0).toUpperCase();
    box.append(inicial);
  }

  const dados = document.createElement("div");
  dados.className = "ingresso-dados";

  const nome = document.createElement("strong");
  nome.textContent = participanteAtual.nome || "Participante";

  const status = document.createElement("span");
  status.className = "ingresso-status";
  status.textContent = "Inscrição Confirmada";

  dados.append(nome, status);
  box.append(dados);
  return box;
}

function criarItem(insc) {
  const li = document.createElement("li");

  const titulo = document.createElement("strong");
  titulo.textContent = insc.titulo + (insc.status === "cancelado" ? " (cancelado)" : "");

  const info = document.createElement("div");
  info.className = "meta";
  info.innerHTML = `
    <span class="meta-item">${icone("calendario")} ${formatarData(insc.data_hora)}</span>
    <span class="meta-item">${icone("pin")} ${insc.local}</span>
  `;

  li.append(titulo, info);

  const acoes = document.createElement("div");
  acoes.className = "acoes";

  if (insc.checkin_em) {
    const selo = document.createElement("span");
    selo.className = "selo ok";
    selo.innerHTML = `${icone("check")} Presença confirmada em ${formatarData(insc.checkin_em)}`;
    acoes.append(selo);
    li.append(acoes);
  } else if (insc.status === "ativo") {
    const btnQr = document.createElement("button");
    btnQr.className = "secundario";
    btnQr.innerHTML = `${icone("qrcode")} Ver ingresso`;

    const btnCancelar = document.createElement("button");
    btnCancelar.className = "perigo";
    btnCancelar.textContent = "Cancelar inscrição";
    btnCancelar.addEventListener("click", () => cancelarInscricao(insc.evento_id));

    acoes.append(btnQr, btnCancelar);

    const caixa = document.createElement("div");
    caixa.className = "qr-caixa ingresso-card";
    caixa.hidden = true;
    let gerado = false;

    btnQr.addEventListener("click", () => {
      caixa.hidden = !caixa.hidden;
      if (!caixa.hidden && !gerado) {
        const cabecalho = document.createElement("div");
        cabecalho.className = "ingresso-topo";

        const rotulo = document.createElement("span");
        rotulo.className = "ingresso-rotulo";
        rotulo.textContent = "Credencial de acesso";

        const tituloEvento = document.createElement("strong");
        tituloEvento.textContent = insc.titulo;

        cabecalho.append(rotulo, tituloEvento);

        const participanteBox = criarBlocoParticipante();

        const alvo = document.createElement("div");
        alvo.className = "qr";
        new QRCode(alvo, { text: insc.codigo, width: 200, height: 200 });

        const instrucao = document.createElement("span");
        instrucao.className = "ingresso-dica";
        instrucao.textContent = "Apresente este QR Code na entrada para check-in";

        const codigoTexto = document.createElement("small");
        codigoTexto.className = "ingresso-codigo";
        codigoTexto.textContent = insc.codigo;

        const btnCopiar = document.createElement("button");
        btnCopiar.type = "button";
        btnCopiar.className = "secundario ingresso-copiar";
        btnCopiar.textContent = "Copiar código";
        btnCopiar.addEventListener("click", async () => {
          try {
            await navigator.clipboard.writeText(insc.codigo);
            mostrarToast("Código copiado para a área de transferência!", "sucesso");
          } catch {
            mostrarToast("Não foi possível copiar automaticamente.", "erro");
          }
        });

        caixa.append(cabecalho, participanteBox, alvo, instrucao, codigoTexto, btnCopiar);
        gerado = true;
      }

      btnQr.innerHTML = caixa.hidden
        ? `${icone("qrcode")} Ver ingresso`
        : `${icone("qrcode")} Ocultar ingresso`;
    });

    li.append(acoes, caixa);
  } else {
    li.append(acoes);
  }
  return li;
}

async function carregarInscricoes() {
  msg.textContent = "";
  mostrarSkeleton(lista, 2, false);
  try {
    const { inscricoes } = await chamar(`inscricoes.php?_=${Date.now()}`);

    if (!inscricoes.length) {
      const vazio = criarEstadoVazio({
        nomeIcone: "ingresso",
        titulo: "Você ainda não tem ingressos",
        descricao: "Inscreva-se em um evento para gerar seu QR Code de credenciamento.",
        textoBotao: "Explorar eventos",
        aoClicarBotao: () => {
          document.querySelector('.aba-btn[data-aba="eventos"]')?.click();
        },
      });
      lista.replaceChildren(vazio);
      return;
    }

    lista.replaceChildren(...inscricoes.map(criarItem));
  } catch (e) {
    lista.replaceChildren();
    msg.textContent = e.message;
  }
}

async function cancelarInscricao(eventoId) {
  const ok = await confirmarAcao({
    titulo: "Cancelar inscrição?",
    mensagem: "Sua vaga será liberada para outro participante e o seu QR Code atual perderá a validade.",
    textoConfirmar: "Sim, cancelar",
    textoCancelar: "Manter inscrição",
  });
  if (!ok) return;

  try {
    await chamar("inscricoes.php", {
      method: "POST",
      corpo: { acao: "cancelar", evento_id: eventoId },
    });
    mostrarToast("Inscrição cancelada.", "info");
    document.dispatchEvent(new Event("inscricoes-mudaram"));
  } catch (e) {
    mostrarToast(e.message, "erro");
  }
}

document.addEventListener("inscricoes-mudaram", () => {
  if (!area.hidden) carregarInscricoes();
});

export async function iniciarInscricoes(participante = {}) {
  participanteAtual = {
    nome: participante.nome || "",
    foto: participante.foto || "",
  };
  area.hidden = false;
  await carregarInscricoes();
}

export function limparInscricoes() {
  participanteAtual = { nome: "", foto: "" };
  area.hidden = true;
  lista.replaceChildren();
  msg.textContent = "";
}

export async function atualizarInscricoes() {
  if (!area.hidden) {
    await carregarInscricoes();
  }
}