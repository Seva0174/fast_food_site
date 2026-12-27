import { useSearchParams } from 'react-router-dom';
import { PageArret } from '@/components/layout/PageArret';
import { useTitrePage } from '@/hooks/useTitrePage';
import { useVerificationCompte } from '@/hooks/useVerificationCompte';

// Page ouverte par le lien de l'email d'inscription : active le compte puis propose de se connecter.
export const PageVerification = () => {
  const [parametres] = useSearchParams();
  const etat = useVerificationCompte(parametres.get('token'));
  useTitrePage('Activation du compte');

  if (etat === 'chargement') {
    return (
      <p role="status" className="py-16 text-center text-muted-foreground">
        Activation de ton compte…
      </p>
    );
  }

  if (etat === 'activee') {
    return (
      <PageArret
        titre="Compte activé"
        texte="Ton adresse e-mail est confirmée. Tu peux maintenant te connecter et passer commande."
        lien={{ to: '/login', libelle: 'Se connecter' }}
      />
    );
  }

  return (
    <PageArret
      titre="Lien expiré"
      texte="Ce lien d’activation a déjà servi ou n’est plus valide. Si ton compte est déjà activé, connecte-toi."
      lien={{ to: '/login', libelle: 'Se connecter' }}
    />
  );
};
