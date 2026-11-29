# Backlog - Les Loubards

Un ticket est une tâche qu'une personne finit en une séance au plus. Il est fini quand son test passe, que son responsable l'explique sans l'IA et que le journal IA est à jour. Chaque sprint se replanifie au début de sa séance.

## Sprint 1 - le cadrage, jusqu'au mercredi 2 décembre 2026

Objectif : le dépôt prêt, les quatre instances de référence montrées en séance.

- [ ] Le projet TypeScript : package.json, tsconfig, `npm test` (toutes, Louis)
- [ ] L'instance de référence de la brique 1 et son test (1, Louis)
- [ ] L'instance de référence de la brique 2 et son test (2, Louis)
- [ ] Le générateur, échelle petite, graine 2026 : comptes, recherches, minuteries (1 et 2, Louis)
- [ ] Le harness des ateliers repris dans `bench/` (toutes, Alexandre)
- [ ] L'instance de référence de la brique 3 et son test (3, Alexandre)
- [ ] Le générateur, échelle petite : carte et demandes de chemin (3, Alexandre)
- [ ] L'instance de référence de la brique 4 et son test (4, Maxime)
- [ ] Le générateur, échelle petite : coffres de banque et demandes de transfert (4, Maxime)

## Sprint 2 - le POC de bout en bout, décembre et janvier

Objectif : une première version qui va du générateur au tour mesuré, sans chercher à être rapide.

- [ ] Le générateur aux trois échelles, mêmes empreintes à chaque lancement
- [ ] L'approche A de chaque brique, qui passe son instance de référence
- [ ] La boucle des tours dans `src/serveur/` : rejoue les 400 tours et chronomètre chaque tour, brique par brique
- [ ] La commande unique `npm run tout -- petite`, de la génération aux CSV

## Sprint 3 - séance du lundi 8 février 2027

Objectif : les briques 1 et 2 livrées et mesurées avec leur ADR.

- [ ] Brique 1 : approches B et C, mesures aux trois échelles, cas extrêmes, ADR (Louis)
- [ ] Brique 2 : approches B et C, mesures aux trois échelles, cas extrêmes, ADR (Louis)

## Sprint 4 - séance du mardi 9 février 2027

Objectif : les briques 3 et 4 livrées, l'application assemblée et mesurée.

- [ ] Brique 3 : approche B, mesures aux trois échelles, cas extrêmes, ADR (Alexandre)
- [ ] Brique 4 : approches B et C, qualité vérifiée à la petite échelle, mesures, ADR (Maxime)
- [ ] Le tour complet avec les approches retenues : le nombre de joueurs connectés où il dépasse 50 ms (les trois)

## Sprint 5 - le rendu final, jusqu'au lundi 1er mars 2027 à 23h59

- [ ] La réponse chiffrée à la question du client, dans le README
- [ ] Le README final : la commande unique vérifiée sur un autre poste, la machine, les trois échelles
- [ ] Les conversations IA et le journal IA complets
- [ ] La préparation de l'oral et du pitch du 5 mars : chaque responsable explique et modifie sa brique en direct
