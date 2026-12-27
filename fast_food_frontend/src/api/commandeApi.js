import api from './axios';
import { nettoyerAdresse } from '../lib/adresse';

export const passerCommandeApi = async (typeRetrait, adresse) => {
  const livraison = typeRetrait === 'livraison' ? nettoyerAdresse(adresse) : null;
  const payload = {
    typeRetrait,
    cpRue: livraison?.cpRue ?? null,
    cpVille: livraison?.cpVille ?? null,
    cpCodePostal: livraison?.cpCodePostal ?? null,
  };

  const response = await api.post('/commandes', payload);
  return response.data;
};

// Récupérer toutes les commandes (Réservé admin / employé)
export const getAllCommandesApi = async () => {
  const response = await api.get('/commandes/admin/toutes');
  return response.data;
};

// Changer le statut d'une commande (Réservé admin / employé)
export const changerStatusCommandeApi = async (commandeId, status) => {
  const response = await api.patch(`/commandes/admin/${commandeId}/status`, { status });
  return response.data;
};

// Commandes de l'utilisateur connecte
export const getMesCommandesApi = async () => {
  const response = await api.get('/commandes/mes-commandes');
  return response.data;
};