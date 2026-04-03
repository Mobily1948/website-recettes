import { getDb } from '../database/db.js';
import { obtenirToutesRecettes } from './recettes.service.js';

export function rechercherRecettes(motCle) {
  if (!motCle || !motCle.trim()) {
    return obtenirToutesRecettes();
  }
  const pattern = '%' + motCle.trim() + '%';
  return getDb().prepare(
    'SELECT r.*, u.username AS auteur FROM recettes r JOIN utilisateurs u ON u.id = r.utilisateur_id WHERE LOWER(r.titre) LIKE LOWER(?) OR LOWER(r.description) LIKE LOWER(?) ORDER BY r.cree_le DESC'
  ).all(pattern, pattern);
}
