import bcrypt from 'bcryptjs';
import { getDb } from '../database/db.js';

const SALT_ROUNDS = 10;
const MIN_PASSWORD_LENGTH = 6;

/**
 * Inscrit un nouvel utilisateur.
 * @param {string} username
 * @param {string} email
 * @param {string} motDePasse
 * @returns {{ id, username, email }}
 * @throws {Error} si l'email/username existe déjà ou si le mot de passe est trop court
 */
export async function inscrireUtilisateur(username, email, motDePasse) {
  if (!username || !email || !motDePasse) {
    throw new Error('Tous les champs sont obligatoires.');
  }

  if (motDePasse.length < MIN_PASSWORD_LENGTH) {
    throw new Error('Le mot de passe doit contenir au moins 6 caractères.');
  }

  const db = getDb();

  const existingEmail = db.prepare('SELECT id FROM utilisateurs WHERE email = ?').get(email);
  if (existingEmail) {
    throw new Error('Cet email est déjà utilisé.');
  }

  const existingUsername = db.prepare('SELECT id FROM utilisateurs WHERE username = ?').get(username);
  if (existingUsername) {
    throw new Error("Ce nom d'utilisateur est déjà pris.");
  }

  const hash = await bcrypt.hash(motDePasse, SALT_ROUNDS);

  const stmt = db.prepare(
    'INSERT INTO utilisateurs (username, email, mot_de_passe) VALUES (?, ?, ?)'
  );
  const result = stmt.run(username, email, hash);

  return { id: result.lastInsertRowid, username, email };
}

/**
 * Connecte un utilisateur avec email + mot de passe.
 * @param {string} email
 * @param {string} motDePasse
 * @returns {{ id, username, email } | null}
 */
export async function connecterUtilisateur(email, motDePasse) {
  if (!email || !motDePasse) {
    return null;
  }

  const db = getDb();
  const user = db.prepare('SELECT * FROM utilisateurs WHERE email = ?').get(email);

  if (!user) {
    return null;
  }

  const match = await bcrypt.compare(motDePasse, user.mot_de_passe);
  if (!match) {
    return null;
  }

  return { id: user.id, username: user.username, email: user.email };
}
