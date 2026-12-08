import { db } from "./firebase-config.js";
import {
  collection,
  doc,
  setDoc,
  serverTimestamp,
  query,
  orderBy,
  limit,
  onSnapshot,
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const area = document.getElementById("area-presenca");
const lista = document.getElementById("lista-presencas");
const total = document.getElementById("total-presencas");
const msg = document.getElementById("msg-presenca");

let parar = null;

export function registrarPresenca(checkin) {
  return setDoc(doc(db, "presencas", String(checkin.inscricao_id)), {
    eventoId: checkin.evento_id,
    evento: checkin.evento,
    nome: checkin.nome,
    horario: serverTimestamp(),
  });
}

function criarItem(dados) {
  const li = document.createElement("li");
  const quando = dados.horario
    ? dados.horario.toDate().toLocaleTimeString("pt-BR", { timeStyle: "short" })
    : "agora";
  li.textContent = `${quando} · ${dados.nome} — ${dados.evento}`;
  return li;
}

export function iniciarPresenca(perfil) {
  if (perfil !== "organizador") return;
  area.hidden = false;

  const consulta = query(collection(db, "presencas"), orderBy("horario", "desc"), limit(50));
  parar = onSnapshot(
    consulta,
    (snap) => {
      lista.replaceChildren(...snap.docs.map((d) => criarItem(d.data())));
      total.textContent = snap.size >= 50 ? "50+" : String(snap.size);
      msg.textContent = snap.empty ? "Nenhum check-in ainda." : "";
    },
    (erro) => {
      msg.textContent = `Não foi possível ler o painel: ${erro.message}`;
    }
  );
}

export function limparPresenca() {
  if (parar) parar();
  parar = null;
  area.hidden = true;
  lista.replaceChildren();
  msg.textContent = "";
}