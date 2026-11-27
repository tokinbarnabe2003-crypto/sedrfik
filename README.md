# Fonnou — site vitrine et commandes

Site responsive réalisé en HTML, CSS et JavaScript natifs, sans dépendance externe.

## Fichiers

- `index.html` — structure et contenu du site
- `style.css` — styles desktop, tablette et mobile
- `script.js` — carte filtrable, panier, quantités et préparation de commande
- `images/` — visuels du restaurant et des plats

## Lancer le site

Ouvrez `index.html` dans un navigateur, ou lancez un petit serveur local depuis ce dossier :

```bash
python3 -m http.server 8000
```

Puis ouvrez `http://localhost:8000`.

## À personnaliser avant publication

1. Dans `script.js`, remplacez la valeur vide de `RESTAURANT_WHATSAPP` par le numéro WhatsApp du restaurant, au format international **sans `+`, espaces ni tirets** (ex. `229XXXXXXXX`). Sans ce numéro, le panier fonctionne et le client peut copier le récapitulatif, mais l’envoi direct vers WhatsApp reste désactivé.
2. Les plats, descriptions et tarifs en FCFA dans `menuItems` sont des exemples : adaptez-les à la vraie carte.
3. Ajoutez les coordonnées, horaires, adresse et modalités de livraison réels si vous souhaitez les afficher sur le site.

Le panier est enregistré dans le navigateur du client. Le site ne comporte pas encore de serveur de paiement ni de base de données ; la confirmation de la commande se fait par WhatsApp une fois le numéro configuré.
