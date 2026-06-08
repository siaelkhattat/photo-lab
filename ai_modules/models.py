from django.db import models
from commandes.models import Commande

class LogIA(models.Model):
    MODULE_CHOICES = [
        ('correction', 'Correction'),
        ('qualite', 'Qualité'),
    ]

    commande = models.ForeignKey(Commande, on_delete=models.SET_NULL, null=True, blank=True, related_name='ai_logs')
    module = models.CharField(max_length=50, choices=MODULE_CHOICES)
    resultat = models.JSONField()
    score = models.FloatField()
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"LogIA {self.module} - Score: {self.score}% ({self.timestamp})"
