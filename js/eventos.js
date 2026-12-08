import { chamar, formatarData } from "./servidor.js";
import { icone } from "./icones.js";
import { mostrarSkeleton } from "./skeleton.js";
import { mostrarToast } from "./toast.js";
import { confirmarAcao } from "./modal.js";
import { criarEstadoVazio } from "./estado-vazio.js";

const area = document.getElementById("area-eventos");
const lista = document.getElementById("lista-eventos");
const form = document.getElementById("form-evento");
const busca = document.getElementById("busca");
const msg = document.getElementById("msg-eventos");

function criarBarraVagas(inscritos, vagas) {
  const total = Math.max(Number(vagas) || 0, 1);
  const ocupadas = Math.max(Number(inscritos) || 0, 0);
  const percentual = Math.min(100, Math.round((ocupadas / total) * 100));

  const wrapper = document.createElement("div");
  wrapper.className = "vagas-barra";

  const topo = document.createElement("div");
  topo.className = "vagas-topo";
  topo.innerHTML = `<span>${ocupadas}/${total} vagas ocupadas</span><span>${percentual}%</span>`;

  const trilho = document.createElement("div");
  trilho.className = "vagas-trilho";
  trilho.setAttribute("role", "progressbar");
  trilho.setAttribute("aria-valuenow", String(percentual));
  trilho.setAttribute("aria-valuemin", "0");
  trilho.setAttribute("aria-valuemax", "100");

  const preenchimento = document.createElement("div");
  preenchimento.className = "vagas-preenchimento";
  if (percentual >= 100) {
    preenchimento.classList.add("cheia");
  } else if (percentual >= 80) {
    preenchimento.classList.add("alerta");
  }
  preenchimento.style.width = `${percentual}%`;

  trilho.append(preenchimento);
  wrapper.append(topo, trilho);
  return wrapper;
}

function criarItem(ev) {
  const li = document.createElement("li");

  const titulo = document.createElement("strong");
  titulo.textContent = ev.titulo;

  const info = document.createElement("div");
  info.className = "meta";
  info.innerHTML = `
    <span class="meta-item">${icone("calendario")} ${formatarData(ev.data_hora)}</span>
    <span class="meta-item">${icone("pin")} ${ev.local}</span>
  `;

  li.append(titulo, info, criarBarraVagas(ev.inscritos, ev.vagas));

  if (ev.descricao) {
    const p = document.createElement("p");
    p.textContent = ev.descricao;
    li.append(p);
  }

  const acoes = document.createElement("div");
  acoes.className = "acoes";

  if (Number(ev.inscrito) === 1) {
    const selo = document.createElement("span");
    selo.className = "selo ok";
    selo.innerHTML = `${icone("check")} Você está inscrito`;
    acoes.append(selo);
  } else if (Number(ev.inscritos) >= Number(ev.vagas)) {
    const selo = document.createElement("span");
    selo.className = "selo lotado";
    selo.textContent = "Lotado";
    acoes.append(selo);
  } else {
    const btn = document.createElement("button");
    btn.textContent = "Inscrever-se";
    btn.addEventListener("click", () => inscrever(ev.id));
    acoes.append(btn);
  }

  if (Number(ev.meu) === 1) {
    const btn = document.createElement("button");
    btn.className = "perigo";
    btn.textContent = "Cancelar evento";
    btn.addEventListener("click", () => cancelarEvento(ev.id));
    acoes.append(btn);
  }

  li.append(acoes);
  return li;
}

async function carregar() {
  msg.textContent = "";
  mostrarSkeleton(lista, 3, true);
  try {
    const termo = busca.value.trim();
    const q = encodeURIComponent(termo);
    const { eventos } = await chamar(`eventos.php?q=${q}`);

    if (!eventos.length) {
      const vazio = criarEstadoVazio({
        nomeIcone: "calendario",
        titulo: termo ? "Nenhum evento encontrado" : "Nenhum evento disponível",
        descricao: termo
          ? `Não encontramos resultados para "${termo}". Tente outro termo ou limpe a busca.`
          : "Assim que novos eventos forem cadastrados, eles aparecerão aqui.",
        textoBotao: termo ? "Limpar busca" : "",
        aoClicarBotao: termo
          ? () => {
              busca.value = "";
              carregar();
            }
          : null,
      });
      lista.replaceChildren(vazio);
      return;
    }

    lista.replaceChildren(...eventos.map(criarItem));
  } catch (e) {
    lista.replaceChildren();
    msg.textContent = e.message;
  }
}

async function inscrever(eventoId) {
  try {
    await chamar("inscricoes.php", {
      method: "POST",
      corpo: { acao: "inscrever", evento_id: eventoId },
    });
    mostrarToast("Inscrição confirmada com sucesso!", "sucesso");
    document.dispatchEvent(new Event("inscricoes-mudaram"));
  } catch (e) {
    mostrarToast(e.message, "erro");
    await carregar();
  }
}

async function cancelarEvento(id) {
  const ok = await confirmarAcao({
    titulo: "Cancelar evento?",
    mensagem: "Os participantes inscritos verão o evento como cancelado e não poderão mais fazer check-in.",
    textoConfirmar: "Sim, cancelar evento",
    textoCancelar: "Manter evento",
  });
  if (!ok) return;

  try {
    await chamar("eventos.php", { method: "POST", corpo: { acao: "cancelar", id } });
    mostrarToast("Evento cancelado.", "info");
    document.dispatchEvent(new Event("inscricoes-mudaram"));
  } catch (e) {
    mostrarToast(e.message, "erro");
  }
}

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  try {
    await chamar("eventos.php", {
      method: "POST",
      corpo: {
        acao: "criar",
        titulo: document.getElementById("ev-titulo").value,
        local: document.getElementById("ev-local").value,
        data_hora: document.getElementById("ev-data").value,
        vagas: document.getElementById("ev-vagas").value,
        descricao: document.getElementById("ev-descricao").value,
      },
    });
    form.reset();
    mostrarToast("Evento criado!", "sucesso");
    await carregar();
  } catch (e) {
    mostrarToast(e.message, "erro");
  }
});

let temporizador;
busca.addEventListener("input", () => {
  clearTimeout(temporizador);
  temporizador = setTimeout(carregar, 300);
});

document.addEventListener("inscricoes-mudaram", () => {
  if (!area.hidden) carregar();
});

export async function iniciarEventos(perfil) {
  area.hidden = false;
  form.hidden = perfil !== "organizador";
  await carregar();
}

export function limparEventos() {
  area.hidden = true;
  lista.replaceChildren();
  msg.textContent = "";
}

export async function atualizarEventos() {
  if (!area.hidden) {
    await carregar();
  }
}