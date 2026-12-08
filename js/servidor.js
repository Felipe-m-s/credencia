import { auth } from "./firebase-config.js";
import { api } from "./api.js";

export async function chamar(rota, opcoes = {}) {
  const token = await auth.currentUser.getIdToken();
  return api(rota, { ...opcoes, token });
}

export function formatarData(texto) {
  return new Date(texto.replace(" ", "T")).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}