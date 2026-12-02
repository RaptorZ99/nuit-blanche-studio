// La boucle des tours et le chargement des données (issue #11).
// Responsable : Maxime Caville.
//
// Ce fichier ne fait qu'exposer, sous les noms du contrat (ChargerDonnees et
// RejouerTours dans src/contrat.ts), les deux pièces du serveur :
// - chargement.ts lit et vérifie les fichiers JSON d'un dossier data/<échelle>/ ;
// - boucle.ts rejoue les tours et chronomètre chaque brique.
// Les autres fichiers (commande unique, tests) n'importent que d'ici.

export { rejouerTours } from "./boucle.ts";
export { chargerDonnees } from "./chargement.ts";
