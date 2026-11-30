from django.db import models
from account.models import CustomUser
# Create your models here.

import uuid
from django.utils import timezone

class FirmSubscription(models.Model):

    class Status(models.TextChoices):

        TRIAL = 'TRIAL', 'Periode d\'essai'
        ACTIVE = 'ACTIVE', 'Actif'
        PAST_DUE = 'PAST_DUE', 'Paiement en retard'
        EXPIRED = 'EXPIRED', 'Expiré / Suspendu'

    firm = models.OneToOneField(CustomUser, on_delete=models.CASCADE, related_name='subscription')
    license_key = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.TRIAL)
    max_seats = models.PositiveBigIntegerField(default=5)
    current_period_end = models.DateTimeField()
    external_subscription_id = models.CharField(max_length=255, blank=True, null=True)

    @property
    def active_seats_count(self) -> int:
        # Compte uniquement les collaborateurs actifs du cabinets
        return self.firm.customer.filter(is_active=True).count()

    @property
    def has_available_seat(self) -> bool :

        return self.active_seats_count < self.max_seats

    @property
    def is_valid(self) -> bool:
        return self.status in [self.Status.TRIAL, self.Status.ACTIVE] and self.current_period_end > timezone.now()