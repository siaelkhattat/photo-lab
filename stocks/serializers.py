from rest_framework import serializers
from .models import Stock

class StockSerializer(serializers.ModelSerializer):
    niveau = serializers.ReadOnlyField()

    class Meta:
        model = Stock
        fields = ['id', 'materiau', 'type_detail', 'quantite_actuelle', 'seuil_alerte', 'unite', 'niveau']
