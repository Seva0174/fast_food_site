import { createContext, useCallback, useEffect, useState } from 'react';
import { loginApi } from '../api/authApi';
import {
  EVENEMENT_SESSION_EXPIREE,
  effacerSession,
  lireToken,
  lireUtilisateur,
  sauvegarderSession,
} from '../lib/session';

// Le contexte est exporte avec son fournisseur : seul le rafraichissement a chaud (dev) en patit.
// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(lireUtilisateur);
  const [token, setToken] = useState(lireToken);
  // Deconnexion volontaire : la page protegee qui etait ouverte ne doit pas devenir la destination
  // du compte suivant (voir ProtectedRoute). La page de connexion l'efface en s'ouvrant : une page
  // protegee demandee plus tard redevient une destination.
  const [deconnecte, setDeconnecte] = useState(false);
  const effacerDeconnexion = useCallback(() => setDeconnecte(false), []);

  // Session refusee par l'API (voir api/axios.js) : on repasse en invite sans recharger la page.
  // Ce n'est pas une deconnexion volontaire : la page protegee ouverte reste la destination apres reconnexion.
  useEffect(() => {
    const surSessionExpiree = () => {
      setUser(null);
      setToken(null);
    };
    window.addEventListener(EVENEMENT_SESSION_EXPIREE, surSessionExpiree);
    return () => window.removeEventListener(EVENEMENT_SESSION_EXPIREE, surSessionExpiree);
  }, []);

  const login = async (email, mdp) => {
    const data = await loginApi(email, mdp);
    const utilisateur = { id: data.id, email: data.email, nom: data.nom, role: data.role };

    sauvegarderSession(data.token, utilisateur);
    setUser(utilisateur);
    setToken(data.token);
    setDeconnecte(false);

    return data;
  };

  const logout = () => {
    effacerSession();
    setUser(null);
    setToken(null);
    setDeconnecte(true);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, deconnecte, effacerDeconnexion, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
};