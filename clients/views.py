from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Client
from .serializers import ClientSerializer
from commandes.serializers import CommandeSerializer

class ClientViewSet(viewsets.ModelViewSet):
    queryset = Client.objects.all().order_by('-date_inscription')
    serializer_class = ClientSerializer

    @action(detail=True, methods=['get'])
    def commandes(self, request, pk=None):
        client = self.get_object()
        commandes = client.commandes.all().order_by('-date_creation')
        serializer = CommandeSerializer(commandes, many=True)
        return Response(serializer.data)
