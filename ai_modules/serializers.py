from rest_framework import serializers
from .models import LogIA

class LogIASerializer(serializers.ModelSerializer):
    commande_numero = serializers.ReadOnlyField(source='commande.numero')

    class Meta:
        model = LogIA
        fields = ['id', 'commande', 'commande_numero', 'module', 'resultat', 'score', 'timestamp']
