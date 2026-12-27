import axios from 'axios';
import { EVENEMENT_SESSION_EXPIREE, effacerSession, lireToken } from '../lib/session';

const api = axios.create({
  // VITE_API_URL permet de changer l'adresse de l'API au build (Docker, production)
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = lireToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Token expire ou invalide (401 ou 403) : la session est effacee et l'application repasse en mode invite.
// Une page publique (accueil, mentions legales) reste affichee ; une page protegee renvoie vers /login
// via ProtectedRoute, qui garde la page demandee pour y revenir apres la connexion.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const statut = error.response?.status;
    if ((statut === 401 || statut === 403) && lireToken()) {
      effacerSession();
      window.dispatchEvent(new Event(EVENEMENT_SESSION_EXPIREE));
    }
    return Promise.reject(error);
  }
);

export default api;