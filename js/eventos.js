import { auth } from "./firebase-config.js";
import { api } from "./api.js";

const area = document.getElementById("area-eventos");
const lista = document.getElementById("lista-eventos");
const form = document.getElementById("form-evento");
const busca = document.getElementById("busca");
const msg = document.getElementById("msg-eventos");

async function chamar(rota, opcoes = {}) {
  const token = await auth.currentUser.getIdToken();
  return api(rota, { ...opcoes, token });
}

function formatarData(texto) {
  return new Date(texto.replace(" ", "T")).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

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

  if (Number(ev.meu) === 1) {
    const btn = document.createElement("button");
    btn.textContent = "Cancelar evento";
    btn.addEventListener("click", () => cancelar(ev.id));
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

async function cancelar(id) {
  if (!confirm("Cancelar este evento?")) return;
  try {
    await chamar("eventos.php", { method: "POST", corpo: { acao: "cancelar", id } });
    await carregar();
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