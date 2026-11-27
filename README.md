# N3 Montage — site vitrine

Site multi-pages pour une activité de montage de PC sur mesure. HTML, CSS et JavaScript statiques, sans dépendance ni étape de build.

## Pages

| Fichier | Contenu |
| --- | --- |
| `index.html` | Accueil : présentation, engagements, services, gammes, méthode, avis |
| `services.html` | Détail des 6 services avec tarifs indicatifs |
| `configurations.html` | Gammes Essentiel / Performance / Ultime, comparatif, configurateur |
| `a-propos.html` | Histoire, valeurs, méthode de travail, engagements |
| `contact.html` | Formulaire de devis, coordonnées, FAQ |
| `mentions-legales.html` | Mentions légales et confidentialité (à compléter) |

Styles communs : `assets/css/style.css`. Scripts communs : `assets/js/main.js`.

## Logo et images

| Fichier | Usage |
| --- | --- |
| `assets/img/logo-n3-original.webp` | Logo d'origine fourni |
| `assets/img/logo-n3.svg` | Version vectorielle du logo (icône d'onglet, netteté à toutes les tailles) |
| `assets/img/logo-n3-512.png` | Logo PNG 512 px, fond transparent |
| `assets/img/apple-touch-icon.png` | Icône pour l'écran d'accueil iPhone / iPad |
| `assets/img/og-image.png` | Aperçu affiché lors d'un partage sur les réseaux sociaux |

Le logo de l'en-tête et du pied de page est intégré directement dans le HTML pour permettre son animation (broches qui s'allument). Les couleurs du site reprennent celles du logo : bleu `#00a3ff` et bleu nuit `#0b1220` (variables en haut de `style.css`).

## Lancer le site

Ouvrez `index.html` dans un navigateur, ou servez le dossier :

```bash
python3 -m http.server 8000
```

Hébergement possible tel quel sur GitHub Pages, Netlify, Vercel, etc.

## À personnaliser avant la mise en ligne

- **E-mail de contact** : constante `CONTACT_EMAIL` en haut de `assets/js/main.js` (elle remplace automatiquement l'adresse sur toutes les pages).
- **Avis clients** (`index.html`) : ce sont des exemples, remplacez-les par de vrais retours.
- **Histoire de l'entreprise** (`a-propos.html`) : texte générique à adapter.
- **Prix** des gammes et des services, **délais** et **garantie** : à ajuster à votre offre réelle.
- **Mentions légales** (`mentions-legales.html`) : complétez chaque élément surligné entre crochets (SIRET, adresse, hébergeur…). Elles sont obligatoires pour un site professionnel en France.
- **Formulaire** : il ouvre la messagerie du visiteur (`mailto:`). Pour recevoir les demandes directement, branchez un service comme Formspree ou Netlify Forms.
- **Aperçu réseaux sociaux** : une fois le nom de domaine connu, remplacez `assets/img/og-image.png` par l'adresse complète (`https://votre-domaine.fr/assets/img/og-image.png`) dans la balise `og:image` de chaque page.
- **Photos** : des photos de vos propres montages renforceront beaucoup la crédibilité du site.

L'en-tête et le pied de page sont identiques sur chaque page : pensez à reporter une modification dans les six fichiers.
