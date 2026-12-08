import { chamar } from "./servidor.js";
import { registrarPresenca } from "./presenca.js";
import { icone } from "./icones.js";

const area = document.getElementById("area-checkin");
const btnScanner = document.getElementById("btn-scanner");
const resultado = document.getElementById("resultado-checkin");
const formCodigo = document.getElementById("form-codigo");
const campoCodigo = document.getElementById("codigo-manual");

let scanner = null;
let ocupado = false;

function mostrar(texto, ok) {
  resultado.textContent = texto;
  resultado.className = ok ? "checkin-ok" : "checkin-erro";
  resultado.scrollIntoView({ behavior: "smooth", block: "center" });
  if (navigator.vibrate) navigator.vibrate(ok ? 150 : [100, 60, 100]);
}

async function pararScanner(textoBotao = "Abrir câmera") {
  if (scanner) {
    try {
      await scanner.stop();
      scanner.clear();
    } catch (_) {}
    scanner = null;
  }
  btnScanner.textContent = textoBotao;
  btnScanner.innerHTML = `${icone("camera")} ${textoBotao}`;
}

async function registrar(codigo, veioDaCamera) {
  if (ocupado) return;
  ocupado = true;
  if (veioDaCamera) await pararScanner("Ler próximo");
  resultado.className = "";
  resultado.textContent = "Verificando...";
    try {
    const { checkin } = await chamar("checkin.php", { method: "POST", corpo: { codigo } });
    mostrar(`✓ ${checkin.nome} confirmado(a) em "${checkin.evento}".`, true);
    registrarPresenca(checkin).catch((e) => console.error("Painel não atualizou:", e));
  } catch (e) {
    mostrar(e.message, false);
  } finally {
    ocupado = false;
  }
}

btnScanner.addEventListener("click", async () => {
  if (scanner) {
    await pararScanner();
    return;
  }
  resultado.className = "";
  resultado.textContent = "";
  scanner = new Html5Qrcode("leitor");
  try {
    await scanner.start(
      { facingMode: "environment" },
      { fps: 10, qrbox: { width: 220, height: 220 } },
      (texto) => registrar(texto.trim(), true),
      () => {}
    );
    btnScanner.innerHTML = `${icone("camera")} Fechar câmera`;
  } catch (e) {
    scanner = null;
    mostrar(`Não foi possível abrir a câmera: ${e}`, false);
  }
});

formCodigo.addEventListener("submit", (evento) => {
  evento.preventDefault();
  registrar(campoCodigo.value.trim().toLowerCase(), false);
  campoCodigo.value = "";
});

export function iniciarCheckin(perfil) {
  area.hidden = perfil !== "organizador";
}

export async function limparCheckin() {
  await pararScanner();
  area.hidden = true;
  resultado.className = "";
  resultado.textContent = "";
}

export function pararScannerSeAtivo() {
  if (scanner) return pararScanner();
}