import { auth } from "./firebase-config.js";
import {
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";

export const loginGoogle = () => signInWithPopup(auth, new GoogleAuthProvider());
export const sair = () => signOut(auth);
export const observarUsuario = (callback) => onAuthStateChanged(auth, callback);