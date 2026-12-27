import api from './axios';

export const loginApi = async (email, mdp) => {
  const response = await api.post('/auth/login', { email, mdp });
  return response.data; // AuthResponse : token, id, email, nom, role
};

export const registerApi = async (nom, email, mdp) => {
  const response = await api.post('/auth/register', { nom, email, mdp });
  return response.data; // Message de confirmation
};
// Active le compte avec le jeton recu par email (lien vers /verification?token=...)
export const verifierCompteApi = async (token) => {
  const response = await api.get('/auth/verify', { params: { token } });
  return response.data; // Message de confirmation
};
