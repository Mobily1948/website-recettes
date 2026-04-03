import { getDb } from '../database/db.js';

const SEL = 'SELECT r.*, u.username AS auteur FROM recettes r JOIN utilisateurs u ON u.id = r.utilisateur_id';

export function obtenirToutesRecettes() {
  return getDb().prepare(SEL + ' ORDER BY r.cree_le DESC').all();
}

export function obtenirRecetteParId(id) {
  return getDb().prepare(SEL + ' WHERE r.id = ?').get(id) || null;
}

export function obtenirRecettesParUtilisateur(userId) {
  return getDb().prepare(SEL + ' WHERE r.utilisateur_id = ? ORDER BY r.cree_le DESC').all(userId);
}

export function creerRecette(titre, description, ingredients, etapes, imageUrl, userId) {
  valider(titre, ingredients, etapes);
  const result = getDb().prepare(
    'INSERT INTO recettes (titre, description, ingredients, etapes, image_url, utilisateur_id) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(titre.trim(), description || '', ingredients.trim(), etapes.trim(), imageUrl || null, userId);
  return obtenirRecetteParId(result.lastInsertRowid);
}

export function modifierRecette(id, titre, description, ingredients, etapes, imageUrl, userId) {
  valider(titre, ingredients, etapes);
  const db = getDb();
  const rec = db.prepare('SELECT utilisateur_id FROM recettes WHERE id = ?').get(id);
  if (!rec) { const e = new Error('Recette introuvable.'); e.status = 404; throw e; }
  if (rec.utilisateur_id !== userId) { const e = new Error('Acces refuse.'); e.status = 403; throw e; }
  db.prepare(
    'UPDATE recettes SET titre=?, description=?, ingredients=?, etapes=?, image_url=?, modifie_le=CURRENT_TIMESTAMP WHERE id=?'
  ).run(titre.trim(), description || '', ingredients.trim(), etapes.trim(), imageUrl || null, id);
  return obtenirRecetteParId(id);
}

export function supprimerRecette(id, userId) {
  const db = getDb();
  const rec = db.prepare('SELECT utilisateur_id FROM recettes WHERE id = ?').get(id);
  if (!rec) { const e = new Error('Recette introuvable.'); e.status = 404; throw e; }
  if (rec.utilisateur_id !== userId) { const e = new Error('Acces refuse.'); e.status = 403; throw e; }
  db.prepare('DELETE FROM recettes WHERE id = ?').run(id);
  return true;
}

function valider(titre, ingredients, etapes) {
  if (!titre || !titre.trim()) { const e = new Error('Le titre est obligatoire.'); e.status = 400; throw e; }
  if (!ingredients || !ingredients.trim()) { const e = new Error('Les ingredients sont obligatoires.'); e.status = 400; throw e; }
  if (!etapes || !etapes.trim()) { const e = new Error('Les etapes sont obligatoires.'); e.status = 400; throw e; }
}
