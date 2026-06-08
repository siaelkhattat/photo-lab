from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from django.db import models
from django.db.models import Sum
from decimal import Decimal

from commandes.models import Commande
from stocks.models import Stock

class DashboardViewSet(viewsets.ViewSet):

    @action(detail=False, methods=['get'], url_path='stats')
    def stats(self, request):
        today = timezone.localdate()
        
        # 1. Commandes aujourd'hui
        commandes_aujourd_hui = Commande.objects.filter(date_creation__date=today).count()
        
        # 2. En cours count
        en_cours = Commande.objects.filter(statut='EN_COURS').count()
        
        # 3. Prêtes count
        pretes = Commande.objects.filter(statut='PRETE').count()
        
        # 4. Alertes stock count (quantite_actuelle < seuil_alerte)
        alertes_stock = Stock.objects.filter(quantite_actuelle__lt=models.F('seuil_alerte')).count()
        
        # 5. Chiffre d'affaires du jour (sum of prix_total for LIVREE commandes created/delivered today)
        chiffre_affaires_jour_query = Commande.objects.filter(
            statut='LIVREE',
            date_creation__date=today
        ).aggregate(total=Sum('prix_total'))
        
        total_revenue = chiffre_affaires_jour_query['total'] or Decimal('0.00')
        
        return Response({
            'commandes_aujourd_hui': commandes_aujourd_hui,
            'en_cours': en_cours,
            'pretes': pretes,
            'alertes_stock': alertes_stock,
            'chiffre_affaires_jour': float(total_revenue)
        }, status=status.HTTP_200_OK)
