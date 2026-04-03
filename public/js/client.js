/**
 * client.js — Routage côté client avec Page.js + interactions UI
 * Utilise classList pour toutes les manipulations CSS (pas de style inline).
 */

/* =========================================================
   1. INDICATEUR DE CHARGEMENT
   ========================================================= */

const loader = document.createElement('div');
loader.id = 'page-loader';
loader.setAttribute('aria-hidden', 'true');
loader.setAttribute('role', 'status');
document.body.appendChild(loader);

function showLoader() {
  document.body.classList.add('is-loading');
  loader.classList.add('active');
}

function hideLoader() {
  document.body.classList.remove('is-loading');
  loader.classList.remove('active');
}

/* =========================================================
   2. NAVIGATION SPA AVEC PAGE.JS
   ========================================================= */

(function () {
  if (typeof page === 'undefined') return;

  const contentArea = document.querySelector('#main-content');

  /**
   * Charge une URL via fetch et remplace le contenu de <main>.
   * @param {string} url
   */
  async function navigate(url) {
    showLoader();
    try {
      const res = await fetch(url, {
        headers: { 'X-Requested-With': 'XMLHttpRequest' }
      });

      if (!res.ok) {
        window.location.href = url;
        return;
      }

      const html = await res.text();
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      const newMain = doc.querySelector('#main-content');
      const newTitle = doc.querySelector('title');

      if (newMain && contentArea) {
        contentArea.innerHTML = newMain.innerHTML;
        // Réattacher les listeners après injection du nouveau contenu
        attachDynamicListeners();
      }
      if (newTitle) {
        document.title = newTitle.textContent;
      }

      // Scroll en haut de page
      window.scrollTo({ top: 0, behavior: 'smooth' });

    } catch {
      window.location.href = url;
    } finally {
      hideLoader();
    }
  }

  // Routes Page.js
  page('/', (ctx) => navigate(ctx.path));
  page('/recettes/:id', (ctx) => navigate(ctx.path));
  page('/recherche', (ctx) => {
    const url = ctx.path + (ctx.querystring ? '?' + ctx.querystring : '');
    navigate(url);
  });

  // Intercepter la barre de recherche navbar
  document.addEventListener('submit', (e) => {
    const form = e.target.closest('form[action="/recherche"]');
    if (!form) return;
    e.preventDefault();
    const q = form.querySelector('input[name="q"]').value.trim();
    page('/recherche?' + new URLSearchParams({ q }));
  });

  page({ hashbang: false });
})();

/* =========================================================
   3. CONFIRMATION DE SUPPRESSION (classList, pas onclick inline)
   ========================================================= */

function attachDynamicListeners() {
  // Bouton supprimer — confirmation avant soumission du formulaire
  const btnSupprimer = document.getElementById('btn-supprimer');
  if (btnSupprimer) {
    btnSupprimer.addEventListener('click', handleSuppression);
  }

  // Validation visuelle des formulaires
  attachFormValidation();
}

function handleSuppression(e) {
  const btn = e.currentTarget;
  const titre = btn.dataset.recetteTitre || 'cette recette';
  const confirmed = window.confirm(`Supprimer « ${titre} » ? Cette action est irréversible.`);

  if (confirmed) {
    const form = document.getElementById('form-supprimer');
    if (form) form.submit();
  }
}

/* =========================================================
   4. VALIDATION VISUELLE DES FORMULAIRES (classList)
   ========================================================= */

function attachFormValidation() {
  const forms = document.querySelectorAll('form[novalidate]');

  forms.forEach(form => {
    // Validation en temps réel sur chaque champ
    form.querySelectorAll('input, textarea').forEach(field => {
      field.addEventListener('blur', () => validateField(field));
      field.addEventListener('input', () => {
        if (field.classList.contains('is-invalid')) {
          validateField(field);
        }
      });
    });

    // Validation à la soumission
    form.addEventListener('submit', (e) => {
      let valid = true;
      form.querySelectorAll('[required]').forEach(field => {
        if (!validateField(field)) valid = false;
      });
      if (!valid) {
        e.preventDefault();
        // Focus sur le premier champ invalide
        const firstInvalid = form.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
      }
    });
  });
}

/**
 * Valide un champ et applique les classes Bootstrap is-valid / is-invalid.
 * @param {HTMLElement} field
 * @returns {boolean}
 */
function validateField(field) {
  const isValid = field.checkValidity();

  field.classList.remove('is-valid', 'is-invalid');
  field.classList.add(isValid ? 'is-valid' : 'is-invalid');

  // Gérer le message d'erreur associé
  let feedback = field.nextElementSibling;
  if (!feedback || !feedback.classList.contains('invalid-feedback')) {
    feedback = document.createElement('div');
    feedback.classList.add('invalid-feedback');
    field.insertAdjacentElement('afterend', feedback);
  }
  feedback.textContent = isValid ? '' : (field.validationMessage || 'Ce champ est invalide.');

  return isValid;
}

/* =========================================================
   5. NAVBAR — lien actif via classList
   ========================================================= */

function setActiveNavLink() {
  const currentPath = window.location.pathname;
  document.querySelectorAll('.navbar-nav .nav-link').forEach(link => {
    const href = link.getAttribute('href');
    link.classList.remove('active');
    link.removeAttribute('aria-current');
    if (href && (href === currentPath || (href !== '/' && currentPath.startsWith(href)))) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });
}

/* =========================================================
   6. TOGGLE MOT DE PASSE (classList)
   ========================================================= */

function attachPasswordToggle() {
  document.querySelectorAll('input[type="password"]').forEach(input => {
    const wrapper = input.parentElement;
    if (wrapper.querySelector('.btn-toggle-pwd')) return; // déjà attaché

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.classList.add('btn', 'btn-outline-secondary', 'btn-toggle-pwd');
    btn.setAttribute('aria-label', 'Afficher/masquer le mot de passe');
    btn.textContent = '👁';

    // Wrapper en input-group si pas déjà fait
    if (!wrapper.classList.contains('input-group')) {
      wrapper.classList.add('input-group');
    }
    input.insertAdjacentElement('afterend', btn);

    btn.addEventListener('click', () => {
      const isPassword = input.type === 'password';
      input.type = isPassword ? 'text' : 'password';
      btn.classList.toggle('active', isPassword);
      btn.setAttribute('aria-pressed', String(isPassword));
    });
  });
}

/* =========================================================
   7. INITIALISATION
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  setActiveNavLink();
  attachDynamicListeners();
  attachPasswordToggle();
});
