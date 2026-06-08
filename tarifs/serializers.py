from rest_framework import serializers
from .models import Tarif

class TarifSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tarif
        fields = ['id', 'produit', 'format', 'surface', 'prix_unitaire']
