from django.core.management.base import BaseCommand
from decimal import Decimal
from django.db import models
from clients.models import Client
from tarifs.models import Tarif
from commandes.models import Commande
from stocks.models import Stock

class Command(BaseCommand):
    help = 'Seeds the database with PFE photo lab sample data'

    def handle(self, *args, **options):
        self.stdout.write('Seeding data...')
        
        # 1. Clear existing data to avoid duplicates
        Commande.objects.all().delete()
        Client.objects.all().delete()
        Tarif.objects.all().delete()
        Stock.objects.all().delete()
        
        # 2. Seed Clients
        c_karim = Client.objects.create(nom="Karim Mansouri", telephone="0661234567", est_vip=True)
        c_sara = Client.objects.create(nom="Sara Lahlou", telephone="0662345678", est_vip=False)
        c_ahmed = Client.objects.create(nom="Ahmed Benjelloun", telephone="0663456789", est_vip=False)
        c_fatima = Client.objects.create(nom="Fatima Rachidi", telephone="0664567890", est_vip=False)
        c_youssef = Client.objects.create(nom="Youssef Kettani", telephone="0665678901", est_vip=False)
        self.stdout.write('Created 5 clients')

        # 3. Seed Tarifs
        tarifs_data = [
            ('tirage', '10x15', 'brillant', 5),
            ('tirage', '10x15', 'mat', 6),
            ('tirage', '20x30', 'brillant', 25),
            ('tirage', '20x30', 'mat', 28),
            ('tirage', 'A4', 'satine', 30),
            ('tirage', 'A3', 'satine', 45),
            ('album', '20x20', 'satine', 350),
            ('developpement', '10x15', 'brillant', 40),
        ]
        for prod, fmt, surf, price in tarifs_data:
            Tarif.objects.create(produit=prod, format=fmt, surface=surf, prix_unitaire=Decimal(str(price)))
        self.stdout.write('Created 8 tarifs')

        # 4. Seed Commandes
        cmd1 = Commande.objects.create(
            client=c_karim,
            statut='EN_COURS',
            produit='tirage',
            format='10x15',
            surface='brillant',
            quantite=100,
            est_express=True,
            notes="Tirage express pour client VIP"
        )
        cmd2 = Commande.objects.create(
            client=c_sara,
            statut='EN_ATTENTE',
            produit='album',
            format='20x20',
            surface='satine',
            quantite=1,
            est_express=False,
            notes="Album souvenir de vacances"
        )
        cmd3 = Commande.objects.create(
            client=c_ahmed,
            statut='PRETE',
            produit='tirage',
            format='20x30',
            surface='mat',
            quantite=50,
            est_express=False,
            notes="Tirages expo noir et blanc"
        )
        self.stdout.write(f'Created 3 sample commandes: {cmd1.numero}, {cmd2.numero}, {cmd3.numero}')

        # 5. Seed Stocks
        # Encre Magenta has quantity 0.8 which is less than seuil 1.0 to trigger critical level alert
        stocks_data = [
            ('Papier 10x15 brillant', 'Papier Photo Glossy', 500.0, 100.0, 'feuilles'),
            ('Papier 20x30 mat', 'Papier Photo Matte', 200.0, 50.0, 'feuilles'),
            ('Encre Cyan', 'Cartouche Encre Premium', 2.0, 1.0, 'cartouches'),
            ('Encre Magenta', 'Cartouche Encre Premium', 0.8, 1.0, 'cartouches'),
            ('Encre Jaune', 'Cartouche Encre Premium', 3.0, 1.0, 'cartouches'),
            ('Encre Noir', 'Cartouche Encre Premium', 2.0, 1.0, 'cartouches'),
        ]
        for mat, typ, qty, limit, unit in stocks_data:
            Stock.objects.create(materiau=mat, type_detail=typ, quantite_actuelle=qty, seuil_alerte=limit, unite=unit)
        self.stdout.write('Created 6 stock items')

        self.stdout.write(self.style.SUCCESS('Successfully seeded database.'))
