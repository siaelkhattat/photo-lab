from django.db import models

class Client(models.Model):
    nom = models.CharField(max_length=255)
    telephone = models.CharField(max_length=50)
    est_vip = models.BooleanField(default=False)
    date_inscription = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.nom
