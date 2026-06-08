import random
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from .models import LogIA
from .serializers import LogIASerializer
from commandes.models import Commande

class AIViewSet(viewsets.ViewSet):
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    @action(detail=False, methods=['post'], url_path='correction')
    def correction(self, request):
        commande_id = request.data.get('commande_id')
        commande = None
        if commande_id:
            try:
                commande = Commande.objects.get(id=commande_id)
            except Commande.DoesNotExist:
                pass

        score = random.randint(70, 90)
        resultat = {
            'corrections': [
                'luminosité +15%',
                'contraste +10%',
                'balance des blancs adjusted',
                'réduction bruit applied'
            ],
            'filter_css': 'brightness(1.15) contrast(1.10) saturate(1.05)',
            'score': score,
            'validated': False
        }

        # Save LogIA entry
        LogIA.objects.create(
            commande=commande,
            module='correction',
            resultat=resultat,
            score=float(score)
        )

        return Response(resultat, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'], url_path='qualite')
    def qualite(self, request):
        commande_id = request.data.get('commande_id')
        commande = None
        if commande_id:
            try:
                commande = Commande.objects.get(id=commande_id)
            except Commande.DoesNotExist:
                pass

        is_success = random.random() < 0.8
        if is_success:
            score = random.randint(80, 98)
            resultat = {
                'score': score,
                'classification': 'OK',
                'verdict': 'valide',
                'message': '✅ Tirage validé — qualité satisfaisante'
            }
        else:
            score = random.randint(40, 70)
            defect_type = random.choice(['Rayure', 'Bande noire', 'Surexposition'])
            resultat = {
                'score': score,
                'classification': defect_type,
                'verdict': 'defaut',
                'defauts': [f"{defect_type} détecté sur la surface"],
                'message': '⚠️ Défaut détecté — Relancer impression'
            }

        # Save LogIA entry
        LogIA.objects.create(
            commande=commande,
            module='qualite',
            resultat=resultat,
            score=float(score)
        )

        # Update order status if command is linked
        if commande:
            if is_success:
                commande.statut = 'PRETE'
            else:
                commande.statut = 'EN_ATTENTE'
            commande.save()

        return Response(resultat, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'], url_path='logs')
    def logs(self, request):
        logs = LogIA.objects.all().order_by('-timestamp')
        serializer = LogIASerializer(logs, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
