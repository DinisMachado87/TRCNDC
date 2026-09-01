from django.contrib.auth.models import User
from django.db.models.signals import post_save
from django.dispatch import receiver

from .models import Profile, Settings


@receiver(post_save, sender=User)
def create_user_related_rows(sender, instance, created, **kwargs):
    # creates profile and settings at User creation.
    if not created:
        return
    Profile.objects.create(user=instance)
    Settings.objects.create(user=instance)
