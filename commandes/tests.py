from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from decimal import Decimal
from clients.models import Client
from tarifs.models import Tarif
from commandes.models import Commande

class CommandeLogicTestCase(TestCase):
    def setUp(self):
        # Create VIP and non-VIP clients
        self.vip_client = Client.objects.create(nom="Karim VIP", telephone="0600000001", est_vip=True)
        self.normal_client = Client.objects.create(nom="Sara Normal", telephone="0600000002", est_vip=False)

        # Create Tarif
        self.tarif = Tarif.objects.create(
            produit="tirage",
            format="10x15",
            surface="brillant",
            prix_unitaire=Decimal("5.00")
        )

    def test_price_calculation_normal(self):
        # Normal client, quantity 10, no express
        cmd = Commande.objects.create(
            client=self.normal_client,
            produit="tirage",
            format="10x15",
            surface="brillant",
            quantite=10,
            est_express=False
        )
        # 10 * 5.00 = 50.00
        self.assertEqual(cmd.prix_total, Decimal("50.00"))

    def test_price_calculation_express(self):
        # Normal client, quantity 10, express
        cmd = Commande.objects.create(
            client=self.normal_client,
            produit="tirage",
            format="10x15",
            surface="brillant",
            quantite=10,
            est_express=True
        )
        # 10 * 5.00 * 1.30 = 65.00
        self.assertEqual(cmd.prix_total, Decimal("65.00"))

    def test_price_calculation_vip(self):
        # VIP client, quantity 10, no express
        cmd = Commande.objects.create(
            client=self.vip_client,
            produit="tirage",
            format="10x15",
            surface="brillant",
            quantite=10,
            est_express=False
        )
        # 10 * 5.00 * 0.90 = 45.00
        self.assertEqual(cmd.prix_total, Decimal("45.00"))

    def test_price_calculation_vip_express(self):
        # VIP client, quantity 10, express
        cmd = Commande.objects.create(
            client=self.vip_client,
            produit="tirage",
            format="10x15",
            surface="brillant",
            quantite=10,
            est_express=True
        )
        # 10 * 5.00 * 1.30 * 0.90 = 58.50
        self.assertEqual(cmd.prix_total, Decimal("58.50"))

    def test_numero_generation(self):
        # Verify automatic numero generation
        cmd1 = Commande.objects.create(
            client=self.normal_client,
            produit="tirage",
            format="10x15",
            surface="brillant",
            quantite=5
        )
        self.assertTrue(cmd1.numero.startswith("CMD-"))
        self.assertEqual(len(cmd1.numero), 13) # "CMD-YYYY-0001" is 13 chars

        cmd2 = Commande.objects.create(
            client=self.normal_client,
            produit="tirage",
            format="10x15",
            surface="brillant",
            quantite=5
        )
        self.assertTrue(cmd2.numero.endswith("0002"))


class CommandeAPITestCase(APITestCase):
    def setUp(self):
        self.client_obj = Client.objects.create(nom="Sara Normal", telephone="0600000002", est_vip=False)
        self.tarif = Tarif.objects.create(
            produit="tirage",
            format="10x15",
            surface="brillant",
            prix_unitaire=Decimal("5.00")
        )

    def test_calculate_price_endpoint(self):
        url = reverse('commande-calculate-price')
        data = {
            'produit': 'tirage',
            'format': '10x15',
            'surface': 'brillant',
            'quantite': 20,
            'est_express': True,
            'client_id': self.client_obj.id
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # 20 * 5.00 * 1.3 = 130.00
        self.assertEqual(response.data['prix_total'], 130.00)
