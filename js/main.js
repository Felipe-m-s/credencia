import { loginGoogle, sair, observarUsuario } from "./auth.js";
import { iniciarEventos, limparEventos } from "./eventos.js";
import { iniciarInscricoes, limparInscricoes } from "./inscricoes.js";
import { iniciarCheckin, limparCheckin } from "./checkin.js";
import { iniciarPresenca, limparPresenca } from "./presenca.js";
import { api } from "./api.js";

const status = document.getElementById("status-usuario");
const avatar = document.getElementById("avatar-usuario");
const btnLogin = document.getElementById("btn-login");
const btnSair = document.getElementById("btn-sair");
const boasVindas = document.getElementById("boas-vindas");

btnLogin.addEventListener("click", () => loginGoogle().catch((e) => alert(e.message)));
btnSair.addEventListener("click", sair);

observarUsuario(async (usuario) => {
  boasVindas.hidden = !!usuario;
  btnLogin.hidden = !!usuario;
  btnSair.hidden = !usuario;
  if (!usuario) {
    avatar.hidden = true;
    avatar.removeAttribute("src");
    status.textContent = "Você não está logado.";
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
    status.textContent = `Logado como ${u.nome} (${u.perfil})`;
    await iniciarEventos(u.perfil);
    await iniciarInscricoes({
      nome: u.nome,
      foto: usuario.photoURL || "",
    });
    iniciarCheckin(u.perfil);
    iniciarPresenca(u.perfil);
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