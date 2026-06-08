# Rapport de Projet de Fin d'Études
## PhotoLab Manager — Système de Gestion de Laboratoire Photographique avec Intelligence Artificielle

---

**Étudiant :** [Nom de l'étudiant]  
**Établissement :** [Nom de l'établissement]  
**Entreprise d'accueil :** Laboratoire Photographique [Nom]  
**Encadrant pédagogique :** [Nom]  
**Encadrant professionnel :** [Nom]  
**Année universitaire :** 2024 / 2025  

---

## Table des matières

1. [Introduction générale](#1-introduction-générale)
2. [Contexte et problématique](#2-contexte-et-problématique)
3. [Analyse des besoins](#3-analyse-des-besoins)
4. [Architecture globale du système](#4-architecture-globale-du-système)
5. [Modélisation des données](#5-modélisation-des-données)
6. [Conception de l'API REST](#6-conception-de-lapi-rest)
7. [Modules fonctionnels](#7-modules-fonctionnels)
8. [Modules d'Intelligence Artificielle](#8-modules-dintelligence-artificielle)
9. [Interface utilisateur](#9-interface-utilisateur)
10. [Logique métier](#10-logique-métier)
11. [Tests et validation](#11-tests-et-validation)
12. [Conclusion et perspectives](#12-conclusion-et-perspectives)

---

## 1. Introduction générale

Dans le secteur de la photographie professionnelle, la gestion d'un laboratoire de tirage implique une coordination rigoureuse entre la réception des commandes clients, la planification de la production, la gestion des consommables et le contrôle de la qualité des tirages. Ces opérations, souvent réalisées manuellement ou avec des outils génériques non adaptés, exposent les laboratoires à des erreurs, des retards et une perte de productivité.

Ce projet de fin d'études (PFE) a pour objectif de concevoir et développer **PhotoLab Manager**, une application web full-stack qui digitalise et optimise l'ensemble de la chaîne de valeur d'un laboratoire photographique. La solution intègre des modules d'intelligence artificielle pour automatiser la correction des images et le contrôle qualité des tirages, répondant ainsi aux enjeux modernes de productivité et de qualité.

### Objectifs du projet

- Numériser la gestion des commandes clients (création, suivi, facturation)
- Optimiser la file de production par un algorithme de calcul de priorité dynamique
- Intégrer des modules IA pour la correction automatique et le contrôle qualité
- Assurer une gestion en temps réel des stocks de consommables
- Fournir un tableau de bord d'aide à la décision pour le responsable

---

## 2. Contexte et problématique

### 2.1 Présentation du secteur

Les laboratoires photographiques au Maroc traitent quotidiennement des dizaines à plusieurs centaines de commandes de tirages, d'albums et de développements de pellicules. La clientèle est variée : particuliers, photographes professionnels, studios, mariages. Ce contexte implique :

- Une gestion multi-format (10×15, 20×30, A4, A3, etc.)
- Des surfaces de tirage différentes (brillant, mat, satiné)
- Des délais variables selon l'urgence de la commande
- Des clients fidèles bénéficiant de remises (statut VIP)

### 2.2 Problèmes identifiés

L'analyse du contexte opérationnel a permis d'identifier les problèmes suivants :

| Problème | Impact |
|----------|--------|
| Suivi manuel des commandes sur papier ou Excel | Erreurs, pertes, retards |
| Pas de priorisation automatique des travaux | Commandes urgentes traitées en dernier |
| Contrôle qualité entièrement humain | Temps perdu, résultats subjectifs |
| Pas de traçabilité des défauts de tirage | Impossibilité d'analyser les récidives |
| Gestion des stocks non centralisée | Ruptures non détectées à temps |
| Calcul des prix manuel par le personnel | Erreurs de facturation fréquentes |

### 2.3 Solution proposée

**PhotoLab Manager** est une application web monopage (SPA) connectée à une API REST Django. Elle offre une interface intuitive en langue française, adaptée aux pratiques marocaines (Dirham, formats locaux), et intègre des modules IA — conçus pour être remplacés à terme par des modèles CNN PyTorch entraînés sur des données réelles de défauts de tirage.

---

## 3. Analyse des besoins

### 3.1 Besoins fonctionnels

#### Gestion des clients
- Création et consultation des fiches clients
- Attribution d'un statut VIP donnant droit à une remise de 10%
- Consultation de l'historique complet des commandes et du total dépensé

#### Gestion des commandes
- Création d'une commande avec sélection du client, du produit, du format, de la surface, de la quantité et du caractère express
- Attribution automatique d'un numéro au format `CMD-YYYY-NNNN`
- Calcul automatique du prix total selon la grille tarifaire, les majorations et remises
- Suivi du statut selon un workflow défini
- Annulation sans suppression physique (soft-delete)

#### Gestion de la production
- Affichage de la file d'attente triée par score de priorité décroissant
- Recalcul dynamique des scores à chaque consultation
- Avancement manuel du statut par le technicien
- Déclenchement du contrôle qualité IA depuis la file

#### Modules IA
- Analyse automatique d'un tirage photo pour détecter des défauts (module Qualité)
- Correction automatique d'une image avec application de filtres CSS (module Correction)
- Enregistrement de tous les logs d'analyse en base

#### Gestion des stocks
- Suivi des niveaux de consommables (papier, encres)
- Alertes visuelles selon des seuils configurables
- Réapprovisionnement via l'interface

#### Gestion des tarifs
- Configuration de la grille tarifaire (produit × format × surface → prix unitaire)
- Contrainte d'unicité par combinaison
- Simulateur de prix intégré

#### Tableau de bord
- Statistiques en temps réel : commandes du jour, en cours, prêtes, alertes stock, chiffre d'affaires
- Vue rapide de la file de priorité (Top 5)
- Visualisation des stocks en alerte

### 3.2 Besoins non fonctionnels

| Exigence | Détail |
|----------|--------|
| **Langue** | Interface entièrement en français |
| **Devise** | Dirham Marocain (DH) |
| **Réactivité** | SPA sans rechargement de page |
| **Temps de réponse** | API < 200 ms pour les opérations courantes |
| **Maintenabilité** | Architecture modulaire, code commenté |
| **Extensibilité IA** | Modules mockés remplaçables par des CNN PyTorch |
| **Intégrité des données** | Jamais de suppression physique d'une commande |

---

## 4. Architecture globale du système

### 4.1 Architecture en couches

L'application suit une architecture **client-serveur** à trois couches :

```
┌─────────────────────────────────────────┐
│         COUCHE PRÉSENTATION              │
│   React 19 + Vite + Tailwind CSS v4     │
│   SPA — http://localhost:5173            │
└──────────────────┬──────────────────────┘
                   │ HTTP/JSON (proxy Vite)
┌──────────────────▼──────────────────────┐
│           COUCHE MÉTIER / API            │
│    Django 5 + Django REST Framework     │
│    API REST — http://localhost:8000/api  │
└──────────────────┬──────────────────────┘
                   │ ORM Django
┌──────────────────▼──────────────────────┐
│           COUCHE DONNÉES                 │
│           SQLite (développement)         │
│           db.sqlite3                     │
└─────────────────────────────────────────┘
```

### 4.2 Organisation des applications Django

Le projet Django est organisé en six applications distinctes respectant le principe de responsabilité unique :

| Application | Responsabilité |
|-------------|---------------|
| `clients` | Modèle Client, CRUD, endpoint historique |
| `commandes` | Modèle Commande, calcul prix/priorité, workflow, file |
| `tarifs` | Grille tarifaire, unicité contrainte |
| `stocks` | Niveaux de stock, alertes, réapprovisionnement |
| `ai_modules` | Modules IA (correction, qualité), logs |
| `production` | Agrégation des statistiques pour le dashboard |

### 4.3 Flux de données

```
Navigateur
    │
    │  GET/POST/PATCH/DELETE /api/...
    ▼
Vite Dev Proxy (port 5173)
    │  proxy transparent
    ▼
Django REST Framework (port 8000)
    │
    ├── Router → ViewSet → Serializer → Model → SQLite
    │
    └── Response JSON → React → Mise à jour UI
```

---

## 5. Modélisation des données

### 5.1 Diagramme entité-association simplifié

```
Client ──────────< Commande >────────── Tarif
  │                   │
  │ est_vip           │ produit
  │ (remise 10%)      │ format
  │                   │ surface
  │                   │
  │              LogIA >─────────── Commande
  │              module
  │              score
  │
Stock (indépendant)
  materiau
  seuil_alerte
  niveau (calculé)
```

### 5.2 Description détaillée des modèles

#### Modèle `Client`

```python
class Client(models.Model):
    nom              = CharField(max_length=255)
    telephone        = CharField(max_length=20)
    est_vip          = BooleanField(default=False)
    date_inscription = DateTimeField(auto_now_add=True)
```

#### Modèle `Commande`

```python
class Commande(models.Model):
    STATUT_CHOICES = [
        'NOUVELLE', 'EN_ATTENTE', 'EN_COURS',
        'CONTROLE_QUALITE', 'PRETE', 'LIVREE', 'ANNULEE'
    ]
    numero         = CharField(unique=True)   # auto: CMD-YYYY-NNNN
    client         = ForeignKey(Client)
    statut         = CharField(choices=STATUT_CHOICES)
    produit        = CharField(choices=['tirage','album','developpement'])
    format         = CharField(choices=['10x15','20x30','A4','A3','20x20'])
    surface        = CharField(choices=['brillant','mat','satine'])
    quantite       = PositiveIntegerField()
    est_express    = BooleanField(default=False)
    prix_total     = DecimalField(auto-calculé)
    score_priorite = IntegerField(auto-calculé)
    date_creation  = DateTimeField(auto_now_add=True)
    notes          = TextField(blank=True)
```

#### Modèle `Tarif`

```python
class Tarif(models.Model):
    produit       = CharField(choices=PRODUIT_CHOICES)
    format        = CharField(choices=FORMAT_CHOICES)
    surface       = CharField(choices=SURFACE_CHOICES)
    prix_unitaire = DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        constraints = [UniqueConstraint(fields=['produit','format','surface'])]
```

#### Modèle `Stock`

```python
class Stock(models.Model):
    materiau          = CharField()
    type_detail       = CharField()
    quantite_actuelle = FloatField()
    seuil_alerte      = FloatField()
    unite             = CharField()

    @property
    def niveau(self):
        if self.quantite_actuelle < self.seuil_alerte:
            return 'critical'
        elif self.quantite_actuelle <= 2 * self.seuil_alerte:
            return 'low'
        return 'ok'
```

#### Modèle `LogIA`

```python
class LogIA(models.Model):
    commande  = ForeignKey(Commande, null=True)
    module    = CharField(choices=['correction','qualite'])
    resultat  = JSONField()
    score     = FloatField()
    timestamp = DateTimeField(auto_now_add=True)
```

---

## 6. Conception de l'API REST

### 6.1 Choix architectural

L'API est conçue selon les principes REST. Elle utilise le `DefaultRouter` de DRF qui génère automatiquement les routes CRUD standard, complétées par des actions personnalisées (`@action`) pour les opérations spécifiques au métier.

### 6.2 Table des endpoints

| Ressource | Méthode | URL | Description |
|-----------|---------|-----|-------------|
| Clients | GET | `/api/clients/` | Liste paginée |
| | POST | `/api/clients/` | Création |
| | GET/PATCH/DELETE | `/api/clients/{id}/` | Détail/Modification/Suppression |
| | GET | `/api/clients/{id}/commandes/` | Historique commandes |
| Commandes | GET | `/api/commandes/` | Liste (filtrable: statut, recherche) |
| | POST | `/api/commandes/` | Création avec calcul prix auto |
| | DELETE | `/api/commandes/{id}/` | Soft-delete → ANNULEE |
| | GET | `/api/commandes/queue/` | File de priorité recalculée |
| | POST | `/api/commandes/calculate_price/` | Simulation de prix |
| | POST | `/api/commandes/{id}/update_status/` | Transition de statut |
| Tarifs | CRUD | `/api/tarifs/` | Gestion complète |
| Stocks | GET/PATCH | `/api/stocks/` | Consultation + mise à jour quantité |
| IA | POST | `/api/ai/correction/` | Module correction |
| | POST | `/api/ai/qualite/` | Module contrôle qualité |
| | GET | `/api/ai/logs/` | Historique des analyses |
| Dashboard | GET | `/api/dashboard/stats/` | Agrégats temps réel |

### 6.3 Format des réponses

Toutes les réponses sont au format JSON. Exemple de réponse commande :

```json
{
  "id": 1,
  "numero": "CMD-2026-0001",
  "client": {
    "id": 1,
    "nom": "Karim Mansouri",
    "telephone": "0661234567",
    "est_vip": true
  },
  "statut": "EN_COURS",
  "produit": "tirage",
  "format": "10x15",
  "surface": "brillant",
  "quantite": 100,
  "est_express": true,
  "prix_total": "585.00",
  "score_priorite": 73,
  "date_creation": "2026-06-07T13:00:00Z",
  "notes": "Tirage express pour client VIP"
}
```

---

## 7. Modules fonctionnels

### 7.1 Tableau de bord

Le tableau de bord agrège en temps réel les indicateurs clés de l'activité :

- **Commandes du jour** : count des commandes créées aujourd'hui
- **En cours** : count des commandes au statut `EN_COURS`
- **Prêtes** : count des commandes au statut `PRETE`
- **Alertes stock** : count des stocks dont `quantite_actuelle < seuil_alerte`
- **Chiffre d'affaires** : somme des `prix_total` des commandes `LIVREE` du jour
- **File de priorité Top 5** : les 5 commandes avec le score le plus élevé
- **Alertes stocks** : liste des consommables en niveau BAS ou CRITIQUE

### 7.2 Gestion des commandes

Le module commandes implémente le cycle de vie complet d'une commande :

**Création** : L'utilisateur sélectionne un client (avec autocomplétion), choisit les paramètres de la commande, et voit le prix calculé en temps réel avant validation. Le système génère automatiquement le numéro séquentiel.

**Filtrage** : Le tableau de commandes est filtrable par statut et par recherche texte (numéro ou nom client).

**Détail** : Un panneau latéral (slide-in) affiche tous les détails d'une commande sans quitter la liste.

**Annulation** : Appel DELETE qui ne supprime pas en base mais change le statut à `ANNULEE`, préservant ainsi la traçabilité.

### 7.3 File de production

La file de production est le cœur opérationnel de l'application. À chaque consultation :

1. Le système recalcule le score de priorité de chaque commande active
2. Les commandes sont triées par score décroissant
3. Le technicien voit les actions disponibles selon le statut courant
4. Des indicateurs visuels signalent les commandes express et haute priorité

### 7.4 Gestion des tarifs

La grille tarifaire est entièrement configurable via l'interface. Chaque tarif est défini par la combinaison unique `(produit, format, surface)`. Un simulateur intégré permet de calculer le prix d'une commande hypothétique en temps réel, en appliquant les majorations express et remises VIP.

### 7.5 Gestion des stocks

Chaque consommable dispose d'un seuil d'alerte configurable. Le niveau est calculé dynamiquement :

- **CRITIQUE** (rouge pulsant) : quantité < seuil → rupture imminente
- **BAS** (jaune) : quantité ≤ 2× seuil → réapprovisionnement conseillé
- **OK** (vert) : quantité > 2× seuil → niveau satisfaisant

Une barre de progression visuelle et un modal de réapprovisionnement permettent une gestion rapide.

### 7.6 Gestion des clients

Les clients sont gérés avec leur profil complet. Le statut VIP déclenche automatiquement une remise de 10% sur toutes leurs commandes. La fiche client affiche l'historique complet des commandes et le total cumulé dépensé, calculé à la volée en excluant les commandes annulées.

---

## 8. Modules d'Intelligence Artificielle

### 8.1 Philosophie de conception

Les modules IA sont conçus selon une architecture **mockée mais extensible**. Ils simulent le comportement de modèles CNN (Convolutional Neural Networks) entraînés sur des jeux de données de défauts photographiques. Cette approche permet de :

- Valider l'intégration front-back sans dépendance à un modèle entraîné
- Définir les contrats d'API des modules IA une fois pour toutes
- Remplacer la couche mock par un vrai modèle PyTorch sans modifier l'interface

### 8.2 Module Correction IA

**Objectif** : Analyser un tirage photo et appliquer des corrections automatiques pour améliorer sa qualité visuelle.

**Implémentation actuelle (mock)** :
```python
score = random.randint(70, 90)
corrections = [
    'luminosité +15%',
    'contraste +10%',
    'balance des blancs adjusted',
    'réduction bruit applied'
]
filter_css = 'brightness(1.15) contrast(1.10) saturate(1.05)'
```

**Interface frontend** :
- Zone de glisser-déposer pour l'image originale
- Aperçu côte à côte : original | corrigé (avec filtre CSS temps réel)
- Jauge circulaire SVG affichant le score de confiance
- Liste des corrections appliquées
- Boutons Valider / Rejeter avec retour visuel

**Future implémentation** :
Remplacement du mock par un CNN PyTorch (ex: UNet ou ResNet) entraîné sur des paires d'images avant/après correction professionnelle.

### 8.3 Module Contrôle Qualité IA

**Objectif** : Détecter automatiquement les défauts de tirage (rayures, bandes noires, surexposition, sous-exposition) avant livraison.

**Implémentation actuelle (mock)** :
```python
is_success = random.random() < 0.80  # 80% de taux de réussite simulé
if is_success:
    score = random.randint(80, 98)
    verdict = 'valide'
else:
    score = random.randint(40, 70)
    defect_type = random.choice(['Rayure', 'Bande noire', 'Surexposition'])
    verdict = 'defaut'
```

**Intégration workflow** :
- Verdict `valide` → statut commande passe à `PRETE`
- Verdict `defaut` → statut commande repasse à `EN_ATTENTE` (re-impression)

**Interface frontend** :
- Jauge circulaire SVG avec couleur conditionnelle (vert/rouge)
- Bannière verdict avec classification du défaut
- Liste des défauts détectés

### 8.4 Logging des analyses IA

Chaque analyse est enregistrée dans le modèle `LogIA` avec le score, le résultat complet (JSON), le module utilisé, la commande associée (si applicable) et le timestamp. Cela permet un suivi statistique des performances et des défauts récurrents.

---

## 9. Interface utilisateur

### 9.1 Choix de conception

L'interface est développée avec **React 19** et **Tailwind CSS v4**, adoptant un design system cohérent :

- **Navigation** : Sidebar fixe avec fond dégradé marine (`#1e2a4a → #16203a`), icônes Lucide React, état actif mis en évidence
- **Couleurs** : Bleu (`#3b82f6`) pour les actions primaires, vert émeraude pour le succès, rouge pour les alertes, ambre pour VIP
- **Typographie** : Police Inter (Google Fonts) pour un rendu professionnel
- **Animations** : Transitions CSS (`fadeIn`, `slideInRight`) pour une navigation fluide
- **Feedback** : Notifications toast (react-hot-toast) pour chaque action utilisateur

### 9.2 Composants remarquables

**Calcul de prix temps réel** : Lors de la création d'une commande, le prix est recalculé automatiquement (via `useEffect`) à chaque changement de paramètre, en appelant l'API `/calculate_price/`. L'utilisateur voit le prix évoluer instantanément.

**Jauge de score SVG** : Les jauges circulaires sont dessinées en SVG pur avec animation CSS `stroke-dashoffset` pour l'effet de remplissage progressif.

**Panel slide-in** : Les détails de commande et de client s'affichent dans un panneau latéral qui glisse depuis la droite, sans quitter la page courante.

**Barres de stock** : Chaque consommable dispose d'une barre de progression calculée par rapport au double du seuil d'alerte, colorée selon le niveau.

### 9.3 Expérience utilisateur

La SPA garantit une navigation sans rechargement. Axios intercepte les appels API via un proxy Vite (éliminant les problèmes CORS en développement). Les loaders Lucide React indiquent les états de chargement et de traitement.

---

## 10. Logique métier

### 10.1 Génération automatique du numéro de commande

À la sauvegarde, si `numero` est vide :
```python
prefix = f"CMD-{timezone.now().year}-"
last = Commande.objects.filter(numero__startswith=prefix).order_by('-numero').first()
new_num = int(last.numero.split('-')[-1]) + 1 if last else 1
self.numero = f"{prefix}{new_num:04d}"
# Ex: CMD-2026-0001, CMD-2026-0002, ...
```

### 10.2 Calcul du prix total

```python
def calculate_price(self):
    tarif = Tarif.objects.get(produit=self.produit, format=self.format, surface=self.surface)
    prix = tarif.prix_unitaire * Decimal(self.quantite)
    if self.est_express:
        prix *= Decimal('1.3')    # +30% majoration express
    if self.client.est_vip:
        prix *= Decimal('0.9')    # -10% remise VIP
    return prix.quantize(Decimal('0.01'))
```

*Utilisation de `Decimal` (et non `float`) pour éviter les erreurs d'arrondi monétaire.*

### 10.3 Calcul du score de priorité

```python
def calculate_priority(self):
    score = 0
    if self.est_express:
        score += 50                    # Express = priorité maximale

    # Heure de dépôt : 0h = +30 pts, 24h = 0 pt (décroissant linéaire)
    seconds = hour*3600 + minute*60 + second
    score += int(30 * (1.0 - seconds/86400.0))

    # Attente : +1 pt par 10 minutes d'attente
    score += int(waiting_minutes / 10)

    if self.quantite <= 20:
        score += 10                    # Petites quantités = traitement rapide

    if self.client.est_vip:
        score += 5                     # Fidélisation VIP

    return score
```

Le score est **recalculé dynamiquement** à chaque consultation de la file, garantissant que les commandes qui attendent voient leur priorité augmenter avec le temps.

### 10.4 Workflow des statuts

```
NOUVELLE
   │ Mise en attente (technicien)
   ▼
EN_ATTENTE
   │ Démarrage traitement
   ▼
EN_COURS
   │ Lancer contrôle qualité IA
   ▼
CONTROLE_QUALITE
   ├──[Verdict VALIDE]──▶ PRETE
   │                        │ Livraison
   │                        ▼
   │                      LIVREE
   │
   └──[Verdict DEFAUT]──▶ EN_ATTENTE (re-impression)

[Annulation possible depuis tout statut sauf LIVREE]
   ▼
ANNULEE (soft-delete — pas de suppression physique)
```

---

## 11. Tests et validation

### 11.1 Tests backend

**Vérification du système Django** :
```bash
$ python manage.py check
System check identified no issues (0 silenced).
```

**Tests des endpoints API** (résultats réels) :

| Endpoint | Status | Résultat |
|----------|--------|---------|
| `GET /api/dashboard/stats/` | 200 | `{ "commandes_aujourd_hui": 3, "en_cours": 1, "pretes": 1, "alertes_stock": 1, "chiffre_affaires_jour": 0.0 }` |
| `GET /api/commandes/queue/` | 200 | 3 commandes triées par score |
| `POST /api/commandes/calculate_price/` | 200 | `{ "prix_total": 292.5 }` (50 × 5 DH × 1.3 express × 0.9 VIP) |
| `POST /api/ai/qualite/` | 200 | `{ "score": 92, "verdict": "valide" }` |
| `POST /api/ai/correction/` | 200 | corrections + filter_css |

**File de priorité** (vérification de l'algorithme) :
```
#1 CMD-2026-0001 | score=73 | EN_COURS  (express + VIP)
#2 CMD-2026-0002 | score=28 | EN_ATTENTE
#3 CMD-2026-0003 | score=18 | PRETE
```
*La commande express de Karim (VIP) est correctement classée première.*

**Test du calcul de prix** :
- Tirage 10×15 brillant : 5 DH/u × 50 × 1.3 (express) × 0.9 (VIP) = **292.50 DH** ✅

### 11.2 Tests frontend

**Build de production** :
```bash
$ npm run build
✓ 1813 modules transformed.
dist/index.html        0.57 kB
dist/assets/*.css     39.24 kB
dist/assets/*.js     368.58 kB
✓ built in 568ms
```
*Aucun avertissement, aucune erreur.*

### 11.3 Données de test validées

| Entité | Count | Notes |
|--------|-------|-------|
| Clients | 5 | Dont 1 VIP |
| Commandes | 3 | 3 statuts différents |
| Tarifs | 8 | Combinaisons produit/format/surface |
| Stocks | 6 | 1 critique, 2 bas, 3 OK |
| LogIA | Variable | Créé à chaque appel IA |

---

## 12. Conclusion et perspectives

### 12.1 Bilan du projet

PhotoLab Manager répond à l'ensemble des besoins identifiés lors de l'analyse initiale. L'application offre une solution complète, intuitive et maintenable pour la gestion d'un laboratoire photographique :

- **Gain de temps** : Calcul automatique des prix, génération des numéros, file de priorité dynamique
- **Réduction des erreurs** : Validation des données côté API, contraintes d'unicité, soft-delete
- **Aide à la décision** : Dashboard temps réel, alertes stocks proactives
- **Qualité** : Intégration IA pour détecter les défauts avant livraison
- **Traçabilité** : Logging de toutes les analyses IA, historique complet des commandes

### 12.2 Perspectives d'évolution

| Axe | Description |
|-----|-------------|
| **IA réelle** | Entraîner des modèles CNN PyTorch sur des données réelles de défauts photographiques (jeu de données annotées à constituer) |
| **Authentification** | Ajouter JWT (djangorestframework-simplejwt) pour multi-utilisateurs et rôles (technicien, responsable) |
| **Notifications** | Alertes SMS/WhatsApp au client quand sa commande est prête (via API Twilio ou similaire) |
| **Rapports** | Export PDF des bons de commande et rapports d'activité mensuelle |
| **Application mobile** | Version React Native pour les clients (suivi de commande) |
| **Base de production** | Migration vers PostgreSQL + déploiement sur serveur VPS marocain |
| **Statistiques avancées** | Graphiques d'évolution du CA, heatmaps des défauts par type de papier |

### 12.3 Compétences acquises

Ce projet a permis de mettre en pratique et d'approfondir :

- **Architecture logicielle** : Conception d'une API REST modulaire avec DRF
- **React avancé** : Hooks, gestion d'état, routing SPA, composants réutilisables
- **Gestion de projet** : Analyse des besoins, modélisation, implémentation itérative
- **IA appliquée** : Conception d'une architecture extensible pour des modules CNN
- **UX/UI** : Design system cohérent, animations, responsive, accessibilité

---

*Rapport rédigé dans le cadre du Projet de Fin d'Études — 2024/2025*
