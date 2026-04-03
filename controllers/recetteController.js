import {
  obtenirToutesRecettes,
  obtenirRecetteParId,
  creerRecette,
  modifierRecette,
  supprimerRecette,
} from '../services/recettes.service.js';

export function getAccueil(req, res) {
  const recettes = obtenirToutesRecettes();
  res.render('accueil', { titre: 'Accueil', recettes });
}

export function getNouvelleRecette(req, res) {
  res.render('recette-form', { titre: 'Nouvelle recette', recette: null, erreurs: [] });
}

export function postNouvelleRecette(req, res) {
  const { titre, description, ingredients, etapes, image_url } = req.body;
  const userId = req.session.utilisateur.id;

  try {
    creerRecette(titre, description, ingredients, etapes, image_url, userId);
    res.redirect('/');
  } catch (err) {
    res.render('recette-form', {
      titre: 'Nouvelle recette',
      recette: { titre, description, ingredients, etapes, image_url },
      erreurs: [err.message],
    });
  }
}

export function getDetailRecette(req, res) {
  const recette = obtenirRecetteParId(Number(req.params.id));
  if (!recette) return res.status(404).render('erreur', { code: 404, message: 'Recette introuvable.' });
  res.render('recette-detail', { titre: recette.titre, recette });
}

export function getModifierRecette(req, res) {
  const recette = obtenirRecetteParId(Number(req.params.id));
  if (!recette) return res.status(404).render('erreur', { code: 404, message: 'Recette introuvable.' });

  const userId = req.session.utilisateur.id;
  if (recette.utilisateur_id !== userId) {
    return res.status(403).render('erreur', { code: 403, message: 'Accès refusé.' });
  }

  res.render('recette-form', { titre: 'Modifier la recette', recette, erreurs: [] });
}

export function postModifierRecette(req, res) {
  const id = Number(req.params.id);
  const { titre, description, ingredients, etapes, image_url } = req.body;
  const userId = req.session.utilisateur.id;

  try {
    modifierRecette(id, titre, description, ingredients, etapes, image_url, userId);
    res.redirect(`/recettes/${id}`);
  } catch (err) {
    const status = err.status || 500;
    if (status === 403 || status === 404) {
      return res.status(status).render('erreur', { code: status, message: err.message });
    }
    const recette = obtenirRecetteParId(id) || { titre, description, ingredients, etapes, image_url };
    res.render('recette-form', { titre: 'Modifier la recette', recette, erreurs: [err.message] });
  }
}

export function postSupprimerRecette(req, res) {
  const id = Number(req.params.id);
  const userId = req.session.utilisateur.id;

  try {
    supprimerRecette(id, userId);
    res.redirect('/');
  } catch (err) {
    const status = err.status || 500;
    res.status(status).render('erreur', { code: status, message: err.message });
  }
}
