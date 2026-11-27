# N3 Montage — site vitrine

Site one-page pour une activité de montage de PC sur mesure. HTML, CSS et JavaScript statiques, sans dépendance ni étape de build.

## Lancer le site

Ouvrez `index.html` dans un navigateur, ou servez le dossier :

```bash
python3 -m http.server 8000
```

Hébergement possible tel quel sur GitHub Pages, Netlify, Vercel, etc.

## Fichiers

- `index.html` — contenu des sections (hero, services, configurations, configurateur, méthode, avis, FAQ, contact)
- `styles.css` — thème sombre néon, animations et responsive
- `script.js` — animations (particules, texte tapé, compteurs, apparitions au scroll, tilt 3D), configurateur, slider d'avis, formulaire

## À personnaliser avant la mise en ligne

- **E-mail de contact** : constante `CONTACT_EMAIL` en haut de `script.js` (et le lien dans `index.html`).
- **Avis clients** : les avis de la section `#avis` sont des exemples, remplacez-les par de vrais retours.
- **Chiffres du hero** (PC montés, % de satisfaction) et **prix des configurations** : à ajuster à votre activité.
- **Formulaire** : il ouvre la messagerie du visiteur (`mailto:`). Pour un envoi direct, branchez un service comme Formspree ou Netlify Forms.
