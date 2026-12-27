import { useContext, useLayoutEffect } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { ContextePanier } from '../../context/ContextePanier';
import { BandeauMessage } from '../ui/bandeau';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { ErreurBoundary } from './ErreurBoundary';

// Pages qui gerent elles-memes leur largeur (banniere pleine largeur).
const ROUTES_PLEINE_LARGEUR = ['/'];

export const MainLayout = () => {
  const { pathname } = useLocation();
  const typeNavigation = useNavigationType();
  const { message } = useContext(ContextePanier);

  // Nouvelle page : on repart du haut (sinon la position de defilement de la page precedente
  // est conservee). "Retour" du navigateur (POP) garde sa position. useLayoutEffect passe
  // avant les effets des pages, qui peuvent ensuite defiler vers un element precis
  // (ex : la carte depuis "Panier", la commande suivie sur /user).
  useLayoutEffect(() => {
    if (typeNavigation !== 'POP') window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, typeNavigation]);

  const pleineLargeur = ROUTES_PLEINE_LARGEUR.includes(pathname);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Premier element au clavier : passe les liens de la navbar */}
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-card focus:px-4 focus:py-3 focus:font-semibold"
      >
        Aller au contenu
      </a>
      <Navbar />

      <div className="flex-grow">
        <main
          id="contenu"
          tabIndex={-1}
          className={pleineLargeur ? 'w-full' : 'mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8'}
        >
          <ErreurBoundary key={pathname}>
            <Outlet />
          </ErreurBoundary>
        </main>
      </div>

      <Footer />

      {/* Messages du panier : en bas de l'ecran, au-dessus de la barre du panier mobile
          (bottom-24) et des modales ; le haut est occupe par la navbar et les categories.
          Sur mobile, quand le panier (bottom sheet) ou une modale est ouvert, Radix pose
          data-scroll-locked sur body : le message passe en haut pour ne pas cacher le total. */}
      {message && (
        <div className="pointer-events-none fixed bottom-24 left-1/2 z-[70] w-full max-w-md -translate-x-1/2 px-4 lg:bottom-6 max-lg:[body[data-scroll-locked]_&]:bottom-auto max-lg:[body[data-scroll-locked]_&]:top-4">
          <BandeauMessage
            message={message}
            className="shadow-xl shadow-black/40 animate-in fade-in slide-in-from-bottom-2 duration-200"
          />
        </div>
      )}
    </div>
  );
};