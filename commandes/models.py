from django.db import models
from django.utils import timezone
from decimal import Decimal
from clients.models import Client
from tarifs.models import Tarif

class Commande(models.Model):
    STATUT_CHOICES = [
        ('NOUVELLE', 'Nouvelle'),
        ('EN_ATTENTE', 'En attente'),
        ('EN_COURS', 'En cours'),
        ('CONTROLE_QUALITE', 'Contrôle qualité'),
        ('PRETE', 'Prête'),
        ('LIVREE', 'Livrée'),
        ('ANNULEE', 'Annulée'),
    ]

    PRODUIT_CHOICES = [
        ('tirage', 'Tirage'),
        ('album', 'Album'),
        ('developpement', 'Développement'),
    ]

    FORMAT_CHOICES = [
        ('10x15', '10x15'),
        ('20x30', '20x30'),
        ('A4', 'A4'),
        ('A3', 'A3'),
        ('20x20', '20x20'),
    ]

    SURFACE_CHOICES = [
        ('brillant', 'Brillant'),
        ('mat', 'Mat'),
        ('satine', 'Satiné'),
    ]

    numero = models.CharField(max_length=50, unique=True, blank=True)
    client = models.ForeignKey(Client, on_delete=models.CASCADE, related_name='commandes')
    statut = models.CharField(max_length=50, choices=STATUT_CHOICES, default='NOUVELLE')
    produit = models.CharField(max_length=50, choices=PRODUIT_CHOICES)
    format = models.CharField(max_length=50, choices=FORMAT_CHOICES)
    surface = models.CharField(max_length=50, choices=SURFACE_CHOICES)
    quantite = models.PositiveIntegerField()
    est_express = models.BooleanField(default=False)
    prix_total = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    score_priorite = models.IntegerField(default=0, blank=True)
    date_creation = models.DateTimeField(auto_now_add=True)
    notes = models.TextField(blank=True, null=True)

    def calculate_price(self):
        try:
            tarif_obj = Tarif.objects.get(
                produit=self.produit,
                format=self.format,
                surface=self.surface
            )
            prix_un = tarif_obj.prix_unitaire
        except Tarif.DoesNotExist:
            prix_un = Decimal('0.00')
        
        base_prix = prix_un * Decimal(self.quantite)
        if self.est_express:
            base_prix = base_prix * Decimal('1.3')
        if self.client.est_vip:
            base_prix = base_prix * Decimal('0.9')
        
        return base_prix.quantize(Decimal('0.01'))

    def calculate_priority(self):
        score = 0
        
        # 1. Express surcharge
        if self.est_express:
            score += 50
            
        # 2. Deposit time (earlier in the day = higher, capped at 30)
        # We use timezone.localtime to get the proper time of day
        created_time = self.date_creation if self.date_creation else timezone.now()
        local_created = timezone.localtime(created_time)
        seconds_since_midnight = local_created.hour * 3600 + local_created.minute * 60 + local_created.second
        deposit_score = 30 * (1.0 - (seconds_since_midnight / 86400.0))
        score += int(max(0.0, min(30.0, deposit_score)))
        
        # 3. Waiting time: +1 point per 10 minutes already waiting
        now = timezone.now()
        waiting_duration = now - created_time
        waiting_minutes = waiting_duration.total_seconds() / 60.0
        waiting_points = int(waiting_minutes / 10.0)
        score += max(0, waiting_points)
        
        # 4. Quantity <= 20: +10 points
        if self.quantite <= 20:
            score += 10
            
        # 5. VIP client: +5 points
        if self.client.est_vip:
            score += 5
            
        return score

    def save(self, *args, **kwargs):
        # Generate number if not set
        if not self.numero:
            current_year = timezone.now().year
            prefix = f"CMD-{current_year}-"
            last_commande = Commande.objects.filter(numero__startswith=prefix).order_by('-numero').first()
            if last_commande:
                try:
                    last_num_str = last_commande.numero.split('-')[-1]
                    last_num = int(last_num_str)
                    new_num = last_num + 1
                except (ValueError, IndexError):
                    new_num = 1
            else:
                new_num = 1
            self.numero = f"{prefix}{new_num:04d}"

        # Calculate price
        self.prix_total = self.calculate_price()
        
        # Calculate priority
        self.score_priorite = self.calculate_priority()
        
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.numero} - {self.client.nom} ({self.statut})"
