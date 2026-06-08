# PhotoLab Manager 📷

> Système de gestion de laboratoire photographique avec modules d'intelligence artificielle  
> **Projet de Fin d'Études (PFE)** — 2024/2025

---

## 📋 Présentation

**PhotoLab Manager** est une application web full-stack conçue pour digitaliser et optimiser la gestion d'un laboratoire de tirage photo au Maroc. Elle couvre l'ensemble du cycle de vie d'une commande — de la réception jusqu'à la livraison — tout en intégrant des modules IA pour la correction automatique et le contrôle qualité des tirages.

### Fonctionnalités principales

| Module | Description |
|--------|-------------|
| 🗂️ **Commandes** | Création, suivi, filtrage, annulation (soft-delete), calcul de prix automatique |
| 🏭 **Production** | File de priorité dynamique, workflow statut, contrôle qualité intégré |
| 🤖 **Correction IA** | Analyse et correction automatique de tirages (luminosité, contraste, bruit) |
| ✅ **Qualité IA** | Détection de défauts (rayures, surexposition, bandes) avec score de confiance |
| 📦 **Stocks** | Suivi des consommables avec alertes de seuil et réapprovisionnement |
| 💰 **Tarifs** | Grille tarifaire configurable + simulateur de prix |
| 👥 **Clients** | Gestion des profils avec statut VIP, historique et total dépensé |
| 📊 **Dashboard** | Vue d'ensemble temps réel : stats, file de priorité, alertes stock |

---

## 🏗️ Stack technique

### Backend
- **Python 3.x** + **Django 5.0**
- **Django REST Framework (DRF)** — API REST JSON
- **SQLite** — Base de données de développement
- **django-cors-headers** — Gestion CORS

### Frontend
- **React 19** + **Vite 8**
- **Tailwind CSS v4** — Styling utility-first
- **React Router DOM v7** — Navigation SPA
- **Axios** — Client HTTP
- **Lucide React** — Icônes
- **React Hot Toast** — Notifications

---

## 📁 Structure du projet

```
photolabManager/
│
├── manage.py
├── db.sqlite3                     ← Base SQLite (pré-remplie)
├── README.md
│
├── photolabManager/               ← Configuration du projet Django
│   ├── settings.py
│   ├── urls.py                    ← Routage global + API router
│   ├── wsgi.py
│   └── asgi.py
│
├── clients/                       ← App : gestion des clients
│   ├── models.py                  ← Modèle Client
│   ├── serializers.py
│   └── views.py                   ← ClientViewSet + endpoint commandes
│
├── commandes/                     ← App : commandes (logique métier principale)
│   ├── models.py                  ← Modèle Commande + calcul prix/priorité
│   ├── serializers.py
│   ├── views.py                   ← CRUD + queue + calculate_price + update_status
│   └── management/
│       └── commands/
│           └── seed_data.py       ← Données de test
│
├── tarifs/                        ← App : grille tarifaire
├── stocks/                        ← App : gestion des stocks
├── ai_modules/                    ← App : modules IA mockés
│   ├── models.py                  ← Modèle LogIA
│   └── views.py                   ← AIViewSet (correction + qualité + logs)
│
├── production/                    ← App : statistiques dashboard
│   └── views.py                   ← DashboardViewSet
│
└── frontend/                      ← Application React
    ├── index.html
    ├── package.json
    ├── vite.config.js             ← Config Vite + proxy API
    └── src/
        ├── main.jsx
        ├── App.jsx                ← Routeur + layout principal
        ├── api.js                 ← Client axios centralisé
        ├── index.css              ← Tailwind + animations
        ├── components/
        │   └── Sidebar.jsx        ← Navigation latérale
        └── pages/
            ├── Dashboard.jsx
            ├── Commandes.jsx
            ├── Production.jsx
            ├── CorrectionIA.jsx
            ├── QualiteIA.jsx
            ├── Stocks.jsx
            ├── Tarifs.jsx
            └── Clients.jsx
```

---

## ⚙️ Prérequis

### Système
- Python **3.10+**
- Node.js **18+** et npm **9+**
- Git

### Packages Python nécessaires
```
django
djangorestframework
django-cors-headers
```

---

## 🚀 Installation et lancement

### 1. Cloner / se placer dans le projet
```bash
cd /Users/mac/Downloads/photolabManager
```

### 2. Installer les dépendances Python
```bash
pip install django djangorestframework django-cors-headers
```

### 3. Appliquer les migrations
```bash
python manage.py migrate
```

### 4. Charger les données de test
```bash
python manage.py seed_data
```

### 5. Lancer le serveur Django (Terminal 1)
```bash
python manage.py runserver
# → http://localhost:8000
```

### 6. Installer les dépendances Node.js
```bash
cd frontend
npm install
```

### 7. Lancer le serveur React (Terminal 2)
```bash
npm run dev
# → http://localhost:5173
```

### 8. Ouvrir l'application
```
http://localhost:5173
```

---

## 🔌 API REST — Endpoints

### Clients
| Méthode | URL | Action |
|---------|-----|--------|
| `GET` | `/api/clients/` | Liste tous les clients |
| `POST` | `/api/clients/` | Créer un client |
| `PATCH` | `/api/clients/{id}/` | Modifier (ex: toggle VIP) |
| `GET` | `/api/clients/{id}/commandes/` | Historique commandes du client |

### Commandes
| Méthode | URL | Action |
|---------|-----|--------|
| `GET` | `/api/commandes/` | Liste toutes les commandes |
| `POST` | `/api/commandes/` | Créer une commande |
| `GET` | `/api/commandes/queue/` | File de priorité (recalculée) |
| `POST` | `/api/commandes/calculate_price/` | Calculer le prix en temps réel |
| `POST` | `/api/commandes/{id}/update_status/` | Changer le statut |
| `DELETE` | `/api/commandes/{id}/` | Soft-delete → statut ANNULEE |

### Tarifs
| Méthode | URL | Action |
|---------|-----|--------|
| `GET` | `/api/tarifs/` | Liste des tarifs |
| `POST` | `/api/tarifs/` | Ajouter un tarif |
| `PATCH` | `/api/tarifs/{id}/` | Modifier le prix |
| `DELETE` | `/api/tarifs/{id}/` | Supprimer un tarif |

### Stocks
| Méthode | URL | Action |
|---------|-----|--------|
| `GET` | `/api/stocks/` | Liste des stocks avec niveau |
| `PATCH` | `/api/stocks/{id}/` | Réapprovisionner |

### Modules IA
| Méthode | URL | Action |
|---------|-----|--------|
| `POST` | `/api/ai/correction/` | Analyser et corriger une image |
| `POST` | `/api/ai/qualite/` | Contrôle qualité d'un tirage |
| `GET` | `/api/ai/logs/` | Historique des analyses IA |

### Dashboard
| Méthode | URL | Action |
|---------|-----|--------|
| `GET` | `/api/dashboard/stats/` | Statistiques temps réel |

---

## 💡 Logique métier

### Calcul de prix automatique
```
prix_base = prix_unitaire_tarif × quantite
si express    → prix_base × 1.30  (+30%)
si client VIP → prix_base × 0.90  (-10%)
```

### Score de priorité (recalculé dynamiquement)
```
score = 0
+ 50   si commande express
+ 0-30 selon heure de dépôt (matin = plus prioritaire)
+ 1    par tranche de 10 minutes d'attente
+ 10   si quantité ≤ 20
+ 5    si client VIP
```

### Workflow des statuts
```
NOUVELLE → EN_ATTENTE → EN_COURS → CONTROLE_QUALITE → PRETE → LIVREE
                                                              ↓
                                                         (si défaut IA)
                                                         EN_ATTENTE
```

### Soft-delete
Les commandes ne sont **jamais supprimées** physiquement. La suppression via l'API passe le statut à `ANNULEE`.

### Niveaux de stock
```
quantite_actuelle < seuil_alerte          → CRITIQUE 🔴
quantite_actuelle ≤ 2 × seuil_alerte     → BAS 🟡
quantite_actuelle > 2 × seuil_alerte     → OK ✅
```

---

## 🗃️ Modèles de données

### Client
```python
nom             CharField
telephone       CharField
est_vip         BooleanField (default: False)
date_inscription DateTimeField (auto)
```

### Commande
```python
numero          CharField (auto: CMD-YYYY-NNNN)
client          ForeignKey(Client)
statut          CharField (NOUVELLE | EN_ATTENTE | EN_COURS | ...)
produit         CharField (tirage | album | developpement)
format          CharField (10x15 | 20x30 | A4 | A3 | 20x20)
surface         CharField (brillant | mat | satine)
quantite        PositiveIntegerField
est_express     BooleanField
prix_total      DecimalField (calculé auto)
score_priorite  IntegerField (calculé auto)
date_creation   DateTimeField (auto)
notes           TextField (optionnel)
```

### Tarif
```python
produit         CharField
format          CharField
surface         CharField
prix_unitaire   DecimalField
# Contrainte: unique(produit, format, surface)
```

### Stock
```python
materiau        CharField
type_detail     CharField
quantite_actuelle FloatField
seuil_alerte    FloatField
unite           CharField
# Propriété calculée: niveau (critical | low | ok)
```

### LogIA
```python
commande        ForeignKey(Commande, null=True)
module          CharField (correction | qualite)
resultat        JSONField
score           FloatField
timestamp       DateTimeField (auto)
```

---

## 🧪 Données de test incluses

```
Clients : Karim Mansouri (VIP ⭐), Sara Lahlou, Ahmed Benjelloun,
          Fatima Rachidi, Youssef Kettani

Commandes :
  CMD-2026-0001 | Karim (VIP) | Tirage 10x15 brillant × 100 | EXPRESS | EN_COURS  | 585.00 DH
  CMD-2026-0002 | Sara        | Album 20x20 satiné × 1       |         | EN_ATTENTE| 350.00 DH
  CMD-2026-0003 | Ahmed       | Tirage 20x30 mat × 50        |         | PRETE     |1400.00 DH

Stocks :
  Papier 10x15 brillant  → 500 feuilles  ✅ OK
  Papier 20x30 mat       → 200 feuilles  ✅ OK
  Encre Cyan             → 2 cartouches  🟡 BAS
  Encre Magenta          → 0.8 cartouche 🔴 CRITIQUE
  Encre Jaune            → 3 cartouches  ✅ OK
  Encre Noir             → 2 cartouches  🟡 BAS

Tarifs (8 configurés) :
  Tirage 10x15 brillant →  5 DH/u
  Tirage 10x15 mat      →  6 DH/u
  Tirage 20x30 brillant → 25 DH/u
  Tirage 20x30 mat      → 28 DH/u
  Tirage A4 satiné      → 30 DH/u
  Tirage A3 satiné      → 45 DH/u
  Album 20x20 satiné    → 350 DH/u
  Développement 10x15   → 40 DH/u
```

---

## 🔧 Commandes utiles

```bash
# Vérifier la configuration Django
python manage.py check

# Créer un superutilisateur (panel admin)
python manage.py createsuperuser
# → http://localhost:8000/admin

# Ré-initialiser les données de test
python manage.py seed_data

# Build de production frontend
cd frontend && npm run build
```

---

## 👤 Auteur

Projet PFE — Gestion de laboratoire photographique  
Encadré dans le cadre d'un stage de fin d'études (PFE)  
Maroc — 2024/2025
