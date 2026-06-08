from rest_framework import serializers
from .models import Commande
from clients.serializers import ClientSerializer
from clients.models import Client

class CommandeSerializer(serializers.ModelSerializer):
    client_id = serializers.PrimaryKeyRelatedField(
        queryset=Client.objects.all(),
        source='client',
        write_only=True
    )
    client = ClientSerializer(read_only=True)

    class Meta:
        model = Commande
        fields = [
            'id', 'numero', 'client', 'client_id', 'statut', 'produit',
            'format', 'surface', 'quantite', 'est_express', 'prix_total',
            'score_priorite', 'date_creation', 'notes'
        ]
        read_only_fields = ['numero', 'prix_total', 'score_priorite', 'date_creation']
