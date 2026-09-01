from django.apps import AppConfig


class AccountsConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "accounts"

    def ready(self):
        # Called once per process, after the app registry is fully populated.
        # Importing here runs signals.py, which registers the receiver.
        from . import signals  # noqa: F401  -- imported for the side effect
