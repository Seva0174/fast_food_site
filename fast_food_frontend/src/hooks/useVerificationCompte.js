import { useEffect, useRef, useState } from 'react';
import { verifierCompteApi } from '../api/authApi';

// Etat de l'activation d'un compte depuis le lien de l'email : 'chargement', 'activee' ou 'erreur'.
// Le jeton ne sert qu'une fois : la requete n'est envoyee qu'une seule fois, meme quand React
// rejoue les effets en developpement (StrictMode), sinon le second appel afficherait une erreur.
export const useVerificationCompte = (token) => {
  const [etat, setEtat] = useState(token ? 'chargement' : 'erreur');
  const dejaEnvoye = useRef(false);

  useEffect(() => {
    if (!token || dejaEnvoye.current) return;
    dejaEnvoye.current = true;
    verifierCompteApi(token)
      .then(() => setEtat('activee'))
      .catch(() => setEtat('erreur'));
  }, [token]);

  return etat;
};
