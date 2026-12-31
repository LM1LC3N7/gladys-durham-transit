# Durham Transit (DRT)

Les **prochains passages des bus Durham Region Transit (DRT)** en temps réel
près de chez vous, dans Gladys : Pickering, Ajax, Whitby, Oshawa, Clarington
et le nord de la Région, lignes PULSE comprises.

Intégration non officielle : elle n’est ni affiliée à Durham Region Transit ni
à la Municipalité régionale de Durham, ni approuvée par elles. Elle n’affiche
aucun logo DRT ni de la Région : la licence de données ouvertes de la Région
de Durham ne couvre pas les logos, marques, slogans et armoiries des
organismes publics.

Elle a été essayée sur le vrai flux DRT, jamais testée dans une vraie maison :
dites-nous sur le forum Gladys comment elle se comporte chez vous.

## Démarrer en 3 étapes

Aucune connaissance technique ni aucun compte : il n’y a **rien à créer,
aucune clé**.

1. **Vérifiez l’adresse de votre maison dans Gladys** : _Paramètres →
   Maisons_. La maison doit avoir une position sur la carte. L’intégration
   s’en sert pour trouver les arrêts proches. La position reste dans votre
   Gladys.
2. **Installez l’intégration** depuis le catalogue, et acceptez l’accès à la
   position de la maison. Ouvrez sa page de configuration et cliquez sur
   **Enregistrer**, sans rien remplir.
3. Ouvrez l’onglet **Découverte** de l’intégration. Les 3 arrêts les plus
   proches de chez vous y sont proposés, avec leur nom et la direction de
   leurs lignes, ex. « DRT – Bayly Eastbound @ Pickering Station (917 →
   Oshawa Centre Terminal) ». Cliquez sur **Ajouter** sur ceux que vous
   voulez.

C’est tout. Vous avez maintenant les **prochains passages** à chaque arrêt.

Le message en haut de la page de configuration vous dit quoi faire ensuite.
Par exemple : « Prêt : 3 arrêts à ajouter. Ouvrez l’onglet Découverte… ».

Les noms des appareils commencent par **DRT –** : faciles à retrouver dans la
liste des appareils de Gladys. Vous pouvez les renommer librement dans
Gladys.

### Afficher les passages sur le tableau de bord

1. Ouvrez le tableau de bord, puis cliquez sur **Modifier**.
2. Ajoutez un widget et choisissez **Passages DRT**.
3. Choisissez l’arrêt, puis enregistrez.

Les passages suivis en temps réel sont en vert. Les horaires prévus portent
un **~** et sont gris : « ~12 min » veut dire « prévu dans 12 minutes ».

## Pas d’état des lignes

DRT ne publie pas d’alertes de service en direct : le fichier « GTFS-RT
Service Alerts » listé sur le portail de données ouvertes de la Région n’a
pas changé depuis août 2023. Un état des lignes lu dedans serait toujours
inconnu : cette intégration n’a donc ni appareil, ni widget, ni scène sur les
lignes. Ils viendront si la Région remet ce fichier à jour.

## D’où viennent les passages

- **Bus** : les prédictions temps réel DRT (GTFS-Realtime, ouvertes, sans
  clé), lues une fois par minute pour tous vos arrêts d’un coup.
  En régime normal, l’intégration ne les lit pas plus d’une fois toutes les 30 secondes (un redémarrage ou l’enregistrement d’un réglage modifié déclenche une lecture immédiate).
- **Directions et descriptions des arrêts** : Transitous, un service
  communautaire gratuit, interrogé environ une fois par jour et par arrêt (un
  redémarrage de l’intégration redemande).

Quand le serveur DRT répond par une erreur, est surchargé (HTTP 429, 5xx) ou ne
répond pas, l’intégration le laisse tranquille une minute, puis 2, 4… jusqu’à 6
heures, ou plus si le serveur le demande (`Retry-After`, plafonné à 6 heures).
Cette pause survit à un redémarrage de l’intégration. Une lecture ratée ne
change rien sur les appareils ; après environ 3 minutes d’échecs (au moins 3
lectures ratées d’affilée), ils affichent 999, une ligne vide et « Pas de
données pour l’instant » dans le résumé, et la ligne d’état de l’intégration dit
quand a lieu le prochain essai, jusqu’à la prochaine bonne lecture. Les widgets
et les actions de scène le disent aussi.

## Surveiller d’autres arrêts (travail, école…)

Pour un arrêt loin de chez vous :

1. En bas de la page de configuration, cliquez sur **Chercher un arrêt**.
   Tapez une rue, un terminus ou le numéro de l’arrêt, ex. « Oshawa Centre
   Terminal » ou « Bayly Liverpool ».
2. La réponse liste les arrêts avec leur numéro et la direction de leurs
   lignes, ex. `2595 — Oshawa Centre Terminal (917 → …)`.
3. Copiez le numéro (`2595`) dans **Arrêts**, enregistrez, puis ajoutez
   l’arrêt dans l’onglet **Découverte**.

Le numéro est celui inscrit sur le panneau de l’arrêt DRT, de `10` à
`99999` (`10`, `1695`, `93112`), tapé tel quel, sans zéro devant. Chaque
quai d’un terminus peut avoir son numéro (Pickering Parkway Terminal Platform B12 est `93112`).

### Pour aller plus loin

Le champ **Arrêts** accepte plusieurs numéros séparés par des virgules, un
filtre de lignes après `@` et un nom après `:`.

| Saisie                    | Signification                                |
| ------------------------- | -------------------------------------------- |
| `2595`                    | toutes les lignes qui passent à l’arrêt 2595 |
| `2595@917`                | la ligne 917 seulement                       |
| `2595@917\|901`           | les lignes 917 et 901                        |
| `2595@917:Bus du travail` | la ligne 917, affichée « Bus du travail »    |
| `93112@900`               | la PULSE 900, Pickering Parkway Terminal B12 |

Les lignes sont désignées par leur numéro, comme sur les panneaux : `917`,
`900`, `N1`.

## Ce que contient chaque appareil

**Arrêt :**

- **Prochain passage**, **Passage 2**… : les minutes d’attente. 999 veut dire
  qu’aucun passage n’arrive, ou qu’il n’y a pas de données pour l’instant.
- **Ligne du prochain passage**… : la ligne (« 917 », « 900 »).
- **Prochains passages** : un résumé, ex. `917 3 min · 901 11 min`.

## Scènes

**Déclencheur :**

- **Passage imminent** : un passage passe sous 1, 2, 3, 5, 10 ou 15 minutes.
  Exemple : « quand le 917 est à 5 minutes, allumer la lumière de l’entrée ».
  999 sur un appareil peut aussi vouloir dire « pas de données pour
  l’instant ».

**Action :**

- **Lire les prochains passages** : ex. un message chaque matin « Votre 917
  passe dans {{minutes}} minutes ».

## Dépannage

| Message ou symptôme                                              | Que faire                                                                                               |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| « renseignez l’adresse de votre maison »                         | _Paramètres → Maisons_ : placez la maison sur la carte, puis enregistrez de nouveau la configuration.   |
| « Gladys n’a pas partagé la position de votre maison »           | Réinstallez l’intégration en acceptant l’accès à la position, ou tapez des numéros d’arrêt.             |
| Rien dans l’onglet Découverte                                    | Lisez le message de la page de configuration : il dit ce qui manque.                                    |
| « L’arrêt … n’est pas dans la liste des arrêts DRT »             | Vérifiez le numéro sur le panneau. Un arrêt tout neuf arrive avec la version suivante de l’intégration. |
| « DRT a mal répondu ces derniers temps : prochain essai dans … » | Rien à faire : l’intégration réessaie d’elle-même à ce moment-là ; les appareils affichent 999.         |
| Un arrêt reste à 999                                             | Aucun passage à venir (la nuit), ou un filtre de lignes qui ne correspond à aucune ligne de l’arrêt.    |

## Vie privée, données et licences

- La position de la maison sert seulement à chercher les arrêts proches, dans
  la liste d’arrêts livrée avec l’intégration : elle n’est envoyée nulle part.
- Contient des informations du secteur public mises à disposition sous la
  [licence de données ouvertes](https://www.durham.ca/en/regional-government/open-data.aspx)
  de la Municipalité régionale de Durham (« Contains public sector
  information made available under The Regional Municipality of Durham's Open
  Data Licence ») : le GTFS statique DRT (la liste des arrêts, mise à jour à
  chaque version) et le temps réel DRT, listés sur
  [opendata.durham.ca](https://opendata.durham.ca/). Les données sont
  fournies « telles quelles », sans garantie de la Région, et leur usage ici
  ne suggère aucun statut officiel ni approbation.
- Durham Region Transit, DRT, PULSE et leurs logos sont des marques de la
  Municipalité régionale de Durham ; cette intégration est non officielle, ni
  affiliée à la Région ni approuvée par elle.
- Directions et descriptions des arrêts :
  [Transitous](https://transitous.org/sources/), un service communautaire
  gratuit, à partir des données DRT.
- Code de l’intégration : licence Apache 2.0.
