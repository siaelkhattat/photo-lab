from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db import models
from django.utils import timezone
from decimal import Decimal
from .models import Commande
from .serializers import CommandeSerializer
from tarifs.models import Tarif
from clients.models import Client

class CommandeViewSet(viewsets.ModelViewSet):
    serializer_class = CommandeSerializer

    def get_queryset(self):
        queryset = Commande.objects.all().order_by('-date_creation')
        
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                models.Q(client__nom__icontains=search) | 
                models.Q(numero__icontains=search)
            )
            
        statut = self.request.query_params.get('statut')
        if statut:
            queryset = queryset.filter(statut=statut)
            
        return queryset

    def destroy(self, request, *args, **kwargs):
        # Soft delete: set status to ANNULEE instead of actual DB deletion
        instance = self.get_object()
        instance.statut = 'ANNULEE'
        instance.save()
        return Response({'status': 'Commande annulée (soft-deleted)'}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        commande = self.get_object()
        new_status = request.data.get('statut')
        if not new_status:
            return Response({'error': 'Statut requis'}, status=status.HTTP_400_BAD_REQUEST)
        
        valid_statuses = [choice[0] for choice in Commande.STATUT_CHOICES]
        if new_status not in valid_statuses:
            return Response({'error': 'Statut invalide'}, status=status.HTTP_400_BAD_REQUEST)

        commande.statut = new_status
        commande.save()
        serializer = self.get_serializer(commande)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def queue(self, request):
        # Recalculate priority scores for all active orders before returning
        active_commandes = Commande.objects.exclude(statut__in=['LIVREE', 'ANNULEE'])
        for cmd in active_commandes:
            cmd.score_priorite = cmd.calculate_priority()
            cmd.save()
            
        # Refetch and order by priority score desc
        active_commandes = Commande.objects.exclude(statut__in=['LIVREE', 'ANNULEE']).order_by('-score_priorite', 'id')
        serializer = self.get_serializer(active_commandes, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['post'])
    def calculate_price(self, request):
        produit = request.data.get('produit')
        format_val = request.data.get('format')
        surface = request.data.get('surface')
        quantite = request.data.get('quantite')
        est_express = request.data.get('est_express', False)
        client_id = request.data.get('client_id')

        if not (produit and format_val and surface and quantite):
            return Response({'error': 'Données manquantes'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            quantite = int(quantite)
        except ValueError:
            return Response({'error': 'Quantité invalide'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            tarif_obj = Tarif.objects.get(produit=produit, format=format_val, surface=surface)
            prix_un = tarif_obj.prix_unitaire
        except Tarif.DoesNotExist:
            prix_un = Decimal('0.00')

        base_prix = prix_un * Decimal(quantite)
        if est_express:
            base_prix = base_prix * Decimal('1.3')

        if client_id:
            try:
                client = Client.objects.get(id=client_id)
                if client.est_vip:
                    base_prix = base_prix * Decimal('0.9')
            except Client.DoesNotExist:
                pass

        prix_total = base_prix.quantize(Decimal('0.01'))
        return Response({'prix_total': float(prix_total)})
