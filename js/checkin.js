import { chamar } from "./servidor.js";

const area = document.getElementById("area-checkin");
const btnScanner = document.getElementById("btn-scanner");
const resultado = document.getElementById("resultado-checkin");
const formCodigo = document.getElementById("form-codigo");
const campoCodigo = document.getElementById("codigo-manual");

let scanner = null;
let ocupado = false;

async function registrar(codigo) {
  if (ocupado) return;
  ocupado = true;
  try {
    const { checkin } = await chamar("checkin.php", { method: "POST", corpo: { codigo } });
    resultado.textContent = `✓ ${checkin.nome} confirmado(a) em "${checkin.evento}".`;
  } catch (e) {
    resultado.textContent = e.message;
  } finally {
    setTimeout(() => (ocupado = false), 2000);
  }
}

async function pararScanner() {
  if (!scanner) return;
  try {
    await scanner.stop();
    scanner.clear();
  } catch (_) {}
  scanner = null;
  btnScanner.textContent = "Abrir câmera";
}

btnScanner.addEventListener("click", async () => {
  if (scanner) {
    await pararScanner();
    return;
  }
  scanner = new Html5Qrcode("leitor");
  try {
    await scanner.start(
      { facingMode: "environment" },
      { fps: 10, qrbox: { width: 220, height: 220 } },
      (texto) => registrar(texto.trim()),
      () => {}
    );
    btnScanner.textContent = "Fechar câmera";
  } catch (e) {
    scanner = null;
    resultado.textContent = `Não foi possível abrir a câmera: ${e}`;
  }
});

formCodigo.addEventListener("submit", (evento) => {
  evento.preventDefault();
  registrar(campoCodigo.value.trim().toLowerCase());
  campoCodigo.value = "";
});

export function iniciarCheckin(perfil) {
  area.hidden = perfil !== "organizador";
}

export async function limparCheckin() {
  await pararScanner();
  area.hidden = true;
  resultado.textContent = "";
}