import { loginGoogle, sair, observarUsuario } from "./auth.js";
import { api } from "./api.js";

const status = document.getElementById("status-usuario");
const btnLogin = document.getElementById("btn-login");
const btnSair = document.getElementById("btn-sair");

btnLogin.addEventListener("click", () => loginGoogle().catch((e) => alert(e.message)));
btnSair.addEventListener("click", sair);

observarUsuario((usuario) => {
  status.textContent = usuario ? `Logado como ${usuario.email}` : "Você não está logado.";
  btnLogin.hidden = !!usuario;
  btnSair.hidden = !usuario;
});

document.getElementById("btn-ping").addEventListener("click", async () => {
  const saida = document.getElementById("saida-ping");
  try {
    saida.textContent = JSON.stringify(await api("ping.php"), null, 2);
  } catch (e) {
    saida.textContent = e.message;
  }
});