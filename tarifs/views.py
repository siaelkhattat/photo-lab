from rest_framework import viewsets
from .models import Tarif
from .serializers import TarifSerializer

class TarifViewSet(viewsets.ModelViewSet):
    queryset = Tarif.objects.all().order_by('produit', 'format', 'surface')
    serializer_class = TarifSerializer
