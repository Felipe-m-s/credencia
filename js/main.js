import { loginGoogle, sair, observarUsuario } from "./auth.js";
import { iniciarEventos, limparEventos, atualizarEventos } from "./eventos.js";
import { iniciarInscricoes, limparInscricoes, atualizarInscricoes } from "./inscricoes.js";
import { iniciarCheckin, limparCheckin, pararScannerSeAtivo } from "./checkin.js";
import { iniciarPresenca, limparPresenca } from "./presenca.js";
import { icone } from "./icones.js";
import { mostrarToast } from "./toast.js";
import { api } from "./api.js";

const status = document.getElementById("status-usuario");
const avatar = document.getElementById("avatar-usuario");
const btnLogin = document.getElementById("btn-login");
const btnSair = document.getElementById("btn-sair");
const boasVindas = document.getElementById("boas-vindas");

const navAbas = document.getElementById("nav-abas");
const botoesAba = [...navAbas.querySelectorAll(".aba-btn")];
const paineis = [...document.querySelectorAll("[data-painel]")];

let perfilAtual = null;
const abasPendentes = new Set();

const iconesPorAba = {
  eventos: "calendario",
  inscricoes: "ingresso",
  checkin: "camera",
  presenca: "usuarios",
};

for (const btn of botoesAba) {
  const nomeIcone = iconesPorAba[btn.dataset.aba];
  const slotIcone = btn.querySelector(".aba-icone");
  if (nomeIcone && slotIcone && !slotIcone.innerHTML) {
    slotIcone.innerHTML = icone(nomeIcone);
  }
}

document.addEventListener("inscricoes-mudaram", () => {
  const painelEventos = document.getElementById("area-eventos");
  const painelInscricoes = document.getElementById("area-inscricoes");

  if (painelEventos?.hidden) abasPendentes.add("eventos");
  if (painelInscricoes?.hidden) abasPendentes.add("inscricoes");
});

async function selecionarAba(nome) {
  if (!perfilAtual) return;

  if (nome !== "checkin" && typeof pararScannerSeAtivo === "function") {
    pararScannerSeAtivo();
  }

  for (const btn of botoesAba) {
    const ativa = btn.dataset.aba === nome;
    btn.classList.toggle("ativa", ativa);
    btn.setAttribute("aria-selected", String(ativa));
  }

  for (const painel of paineis) {
    painel.hidden = painel.dataset.painel !== nome;
  }

  if (nome === "inscricoes") {
    abasPendentes.delete("inscricoes");
    await atualizarInscricoes();
  } else if (nome === "eventos" && abasPendentes.has("eventos")) {
    abasPendentes.delete("eventos");
    await atualizarEventos();
  }
}

for (const btn of botoesAba) {
  btn.addEventListener("click", () => selecionarAba(btn.dataset.aba));
}

function configurarAbas(perfil) {
  perfilAtual = perfil;
  const ehOrg = perfil === "organizador";

  for (const btn of botoesAba) {
    if (btn.hasAttribute("data-apenas-org")) {
      btn.hidden = !ehOrg;
    }
  }
  navAbas.hidden = false;
  selecionarAba("eventos");
}

function ocultarAbas() {
  perfilAtual = null;
  abasPendentes.clear();
  navAbas.hidden = true;
  for (const painel of paineis) {
    painel.hidden = true;
  }
}

function renderizarStatusUsuario(usuarioApi) {
  const nomeFormatado = (usuarioApi.nome || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((parte) => parte.charAt(0).toUpperCase() + parte.slice(1))
    .join(" ");

  status.innerHTML = `
    <span class="usuario-nome"></span>
    <span class="perfil-badge"></span>
  `;
  status.querySelector(".usuario-nome").textContent = nomeFormatado || usuarioApi.nome;
  status.querySelector(".perfil-badge").textContent = usuarioApi.perfil;
}

btnLogin.addEventListener("click", () =>
  loginGoogle().catch((e) => mostrarToast(e.message, "erro"))
);
btnSair.addEventListener("click", sair);

observarUsuario(async (usuario) => {
  boasVindas.hidden = !!usuario;
  btnLogin.hidden = !!usuario;
  btnSair.hidden = !usuario;

  if (!usuario) {
    avatar.hidden = true;
    avatar.removeAttribute("src");
    status.textContent = "Você não está logado.";
    ocultarAbas();
    limparEventos();
    limparInscricoes();
    limparCheckin();
    limparPresenca();
    return;
  }

  if (usuario.photoURL) {
    avatar.src = usuario.photoURL;
    avatar.hidden = false;
  }

  status.textContent = "Verificando sessão...";
  try {
    const token = await usuario.getIdToken();
    const { usuario: u } = await api("sessao.php", { method: "POST", token });
    renderizarStatusUsuario(u);

    await iniciarEventos(u.perfil);
    await iniciarInscricoes({
      nome: u.nome,
      foto: usuario.photoURL || "",
    });
    iniciarCheckin(u.perfil);
    iniciarPresenca(u.perfil);

    configurarAbas(u.perfil);
  } catch (e) {
    status.textContent = `Erro: ${e.message}`;
  }
});

document.getElementById("btn-ping").addEventListener("click", async () => {
  const saida = document.getElementById("saida-ping");
  try {
    saida.textContent = JSON.stringify(await api("ping.php"), null, 2);
  } catch (e) {
    saida.textContent = e.message;
  }
});