# JeLotis - Module d'Estimation

Module d'estimation de division parcellaire standalone, extrait du projet JeLotis.

## 🚀 Installation

```bash
# Installer les dépendances
npm install

# Lancer en développement
npm run dev

# Build pour production
npm run build
```

## 📦 Stack technique

- **React 18** - Framework UI
- **Vite 6** - Build tool ultra-rapide
- **Tailwind CSS 3** - Styling utilitaire
- **Framer Motion** - Animations fluides
- **Leaflet / React-Leaflet** - Carte interactive
- **Lucide React** - Icônes

## 🎨 Fonctionnalités

### Wizard en 8 étapes :

1. **Adresse** - Recherche via API Adresse Gouv (autocomplete)
2. **Carte** - Sélection des parcelles cadastrales (API IGN + Leaflet)
3. **Récap** - Résumé des parcelles avec suppression/ajout
4. **Projet** - Topographie, type de bien, viabilisation, accès
5. **Documents** - Upload (drag & drop)
6. **Contact** - Formulaire avec validation + RGPD
7. **Résumé** - Récap complet avant envoi
8. **Succès** - Confirmation avec numéro de dossier

### Design :

- Palette de couleurs personnalisée (forest green, copper)
- Polices Outfit + Plus Jakarta Sans
- 100% responsive (mobile-first)
- Animations soignées

## 🔌 APIs utilisées

- **API Adresse Gouv** : Autocomplete des adresses françaises
- **API Carto IGN** : Parcelles cadastrales

## 📁 Structure

```
jelotis-estimation-module/
├── src/
│   ├── App.jsx              # Point d'entrée
│   ├── EstimationWizard.jsx # Module complet
│   ├── index.css            # Styles Tailwind
│   └── main.jsx             # Bootstrap React
├── index.html
├── package.json
├── tailwind.config.js
├── postcss.config.js
└── vite.config.js
```

## 🎯 Utilisation

Le module est autonome et peut être intégré dans n'importe quel projet React :

```jsx
import EstimationWizard from './EstimationWizard'

function App() {
  return <EstimationWizard />
}
```

## ⚙️ Personnalisation

Les couleurs sont définies dans `tailwind.config.js` :

- `forest` - Vert principal (7 nuances)
- `copper` - Cuivre accent (7 nuances)
- `cream` - Fond clair

---

Créé avec ❤️ pour JeLotis
