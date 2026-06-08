from django.db import models

class Tarif(models.Model):
    PRODUIT_CHOICES = [
        ('tirage', 'Tirage'),
        ('album', 'Album'),
        ('developpement', 'Développement'),
    ]
    FORMAT_CHOICES = [
        ('10x15', '10x15'),
        ('20x30', '20x30'),
        ('A4', 'A4'),
        ('A3', 'A3'),
        ('20x20', '20x20'),
    ]
    SURFACE_CHOICES = [
        ('brillant', 'Brillant'),
        ('mat', 'Mat'),
        ('satine', 'Satiné'),
    ]

    produit = models.CharField(max_length=50, choices=PRODUIT_CHOICES)
    format = models.CharField(max_length=50, choices=FORMAT_CHOICES)
    surface = models.CharField(max_length=50, choices=SURFACE_CHOICES)
    prix_unitaire = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['produit', 'format', 'surface'],
                name='unique_produit_format_surface'
            )
        ]

    def __str__(self):
        return f"{self.produit} - {self.format} - {self.surface}: {self.prix_unitaire} DH"
