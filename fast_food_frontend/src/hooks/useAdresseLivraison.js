import { useState } from 'react';
import { ADRESSE_VIDE, adresseVersCommande, lireAdresseEnregistree } from '../lib/adresse';

// Adresse enregistree de l'utilisateur, au format de la commande, ou l'adresse vide.
const adresseInitiale = (idUser) => {
  const enregistree = idUser ? lireAdresseEnregistree(idUser) : null;
  return enregistree ? adresseVersCommande(enregistree) : ADRESSE_VIDE;
};

// Adresse de livraison saisie a la commande, preremplie avec l'adresse enregistree de l'utilisateur.
// Lue des le premier rendu (localStorage est synchrone) : pas d'effet ni de second rendu.
export const useAdresseLivraison = (idUser) => {
  const [adresse, setAdresse] = useState(() => adresseInitiale(idUser));

  // nom : cpRue, cpVille ou cpCodePostal
  const modifierChamp = (nom, valeur) => setAdresse((prev) => ({ ...prev, [nom]: valeur }));

  return { adresse, modifierChamp };
};