# Signature mail ZivRank

Page en ligne : https://sam20054.github.io/zivrank-signature/

1. Choisir « Nouveau membre », tout remplir, cliquer sur « Choisir ma photo » : la page la met en rond
   et l'envoie en ligne toute seule (service Cloudflare dans `worker/`).
2. Cliquer sur **Copier la signature**.
3. Gmail → Paramètres → Général → Signature → coller, choisir la signature par défaut, enregistrer.

Ajouter un membre : mettre sa photo carrée dans `src/equipe/<prenom>.png`, lancer `./rendre.sh`,
ajouter une ligne dans `EQUIPE` en haut du script de `index.html`, puis pousser.
