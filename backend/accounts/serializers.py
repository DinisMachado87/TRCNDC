from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

from .models import Profile, Settings, Message


class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profile
        fields = [
            "display_name", 
            "tag_line", 
            "mood", 
            "location", 
            "bio",
            # "avatar"
            ]


class MessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Message
        fields = [
            "id", 
            "sender", 
            "recipient", 
            "content", 
            "timestamp"
            ]



class SettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = Settings
        fields = ["timezone"]


class UserSerializer(serializers.ModelSerializer):
    profile = ProfileSerializer(read_only=True)
    settings = SettingsSerializer(read_only=True)
    two_factor_enabled = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "last_login",
            "date_joined",
            "profile",
            "settings",
            "two_factor_enabled",
            ]

    def get_two_factor_enabled(self, obj):
        return False


class UserOtherSerializer(serializers.ModelSerializer):
    profile = ProfileSerializer(read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "last_login",
            "date_joined",
            "profile",
            ]


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])

    class Meta:
        model = User
        fields = [
            "username", 
            "email", 
            "password"
            ]
        extra_kwargs = {
            "email": {"required": True}
        }  # Django's User allows blank; we don't

    def create(self, validated_data):
        # override of ModelSerializer.create(). create_user HASHES the password. Default User.objects.create() would store it in plaintext.
        return User.objects.create_user(**validated_data)
