from django.db import models

class Stock(models.Model):
    materiau = models.CharField(max_length=255)
    type_detail = models.CharField(max_length=255)
    quantite_actuelle = models.FloatField()
    seuil_alerte = models.FloatField()
    unite = models.CharField(max_length=50)

    @property
    def niveau(self):
        if self.quantite_actuelle < self.seuil_alerte:
            return 'critical'
        elif self.quantite_actuelle <= 2 * self.seuil_alerte:
            return 'low'
        else:
            return 'ok'

    def __str__(self):
        return f"{self.materiau} ({self.type_detail}): {self.quantite_actuelle} {self.unite}"
