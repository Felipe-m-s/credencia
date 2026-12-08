import { chamar, formatarData } from "./servidor.js";

const area = document.getElementById("area-eventos");
const lista = document.getElementById("lista-eventos");
const form = document.getElementById("form-evento");
const busca = document.getElementById("busca");
const msg = document.getElementById("msg-eventos");

function criarItem(ev) {
  const li = document.createElement("li");

  const titulo = document.createElement("strong");
  titulo.textContent = ev.titulo;

  const info = document.createElement("div");
  info.textContent = `${formatarData(ev.data_hora)} · ${ev.local} · ${ev.inscritos}/${ev.vagas} vagas ocupadas`;

  li.append(titulo, info);

  if (ev.descricao) {
    const p = document.createElement("p");
    p.textContent = ev.descricao;
    li.append(p);
  }

  if (Number(ev.inscrito) === 1) {
    const aviso = document.createElement("span");
    aviso.textContent = "Você está inscrito ✓ ";
    li.append(aviso);
  } else if (Number(ev.inscritos) >= Number(ev.vagas)) {
    const aviso = document.createElement("span");
    aviso.textContent = "Lotado ";
    li.append(aviso);
  } else {
    const btn = document.createElement("button");
    btn.textContent = "Inscrever-se";
    btn.addEventListener("click", () => inscrever(ev.id));
    li.append(btn);
  }

  if (Number(ev.meu) === 1) {
    const btn = document.createElement("button");
    btn.textContent = "Cancelar evento";
    btn.addEventListener("click", () => cancelarEvento(ev.id));
    li.append(btn);
  }
  return li;
}

async function carregar() {
  try {
    const q = encodeURIComponent(busca.value.trim());
    const { eventos } = await chamar(`eventos.php?q=${q}`);
    lista.replaceChildren(...eventos.map(criarItem));
    msg.textContent = eventos.length ? "" : "Nenhum evento encontrado.";
  } catch (e) {
    msg.textContent = e.message;
  }
}

async function inscrever(eventoId) {
  try {
    await chamar("inscricoes.php", {
      method: "POST",
      corpo: { acao: "inscrever", evento_id: eventoId },
    });
    document.dispatchEvent(new Event("inscricoes-mudaram"));
  } catch (e) {
    msg.textContent = e.message;
    await carregar();
  }
}

async function cancelarEvento(id) {
  if (!confirm("Cancelar este evento?")) return;
  try {
    await chamar("eventos.php", { method: "POST", corpo: { acao: "cancelar", id } });
    document.dispatchEvent(new Event("inscricoes-mudaram"));
  } catch (e) {
    msg.textContent = e.message;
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
    await carregar();
  } catch (e) {
    msg.textContent = e.message;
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