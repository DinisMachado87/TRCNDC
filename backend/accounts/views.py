from django.conf import settings
from django.contrib.auth.models import User
from django.db import connection
from django.db.models import Q
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from rest_framework import generics
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .serializers import RegisterSerializer, UserSerializer, MessageSerializer, ProfileSerializer, UserOtherSerializer
from .models import Message


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]  # opt out of the global IsAuthenticated


class LoginView(TokenObtainPairView):
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        # raise_exception=True turns bad credentials into a 401 rather than a 400.
        serializer.is_valid(raise_exception=True)
        tokens = serializer.validated_data
        return authenticated_response(tokens["access"], tokens["refresh"])


class MeView(generics.RetrieveAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]  # redundant explicit for safety

    def get_object(self):
        # The object is whoever asked. No pk in the URL, so no way to request someone else.
        return self.request.user


REFRESH_COOKIE = "refresh_token"


def authenticated_response(access, refresh=None):
    """The one success shape. Password login, refresh and 1.7's 2FA all return this."""
    response = Response({"status": "authenticated", "access": access})
    if refresh is not None:
        response.set_cookie(
            REFRESH_COOKIE,
            refresh,
            httponly=True,  # no JS access at all: document.cookie cannot see it
            secure=True,  # HTTPS only. localhost is exempt, so this works in dev too
            samesite="Lax",  # not sent on cross-site POST -- CSRF defence
            path="/api/auth/",  # not attached to every API call, only to the two that need it
            max_age=int(settings.SIMPLE_JWT["REFRESH_TOKEN_LIFETIME"].total_seconds()),
        )
    return response


class RefreshView(TokenRefreshView):
    permission_classes = [AllowAny]  # the cookie IS the credential here

    def post(self, request, *args, **kwargs):
        refresh = request.COOKIES.get(REFRESH_COOKIE)
        if refresh is None:
            return Response({"detail": "No refresh cookie"}, status=401)

        serializer = self.get_serializer(data={"refresh": refresh})
        try:
            serializer.is_valid(raise_exception=True)
        except TokenError:
            # Expired, malformed, or blacklisted by a previous rotation.
            return Response({"detail": "Invalid refresh token"}, status=401)

        data = serializer.validated_data
        # ROTATE_REFRESH_TOKENS puts a fresh "refresh" here; the cookie is replaced with it.
        return authenticated_response(data["access"], data.get("refresh"))


class LogoutView(APIView):
    permission_classes = [
        AllowAny
    ]  # logging out must work with an expired access token

    def post(self, request):
        refresh = request.COOKIES.get(REFRESH_COOKIE)
        if refresh is not None:
            try:
                RefreshToken(
                    refresh
                ).blacklist()  # server-side revocation, not just cookie deletion
            except TokenError:
                pass  # already expired or blacklisted -- still log out

        response = Response(status=204)
        # path must match the one it was set with, or the browser deletes nothing.
        response.delete_cookie(REFRESH_COOKIE, path="/api/auth/")
        return response


def health(request):
    """200 only if Django can reach the database. Deliberately not a DRF view."""
    try:
        connection.ensure_connection()  # opens the connection if it isn't open; raises if it can't
    except Exception:
        return JsonResponse({"status": "db unavailable"}, status=503)
    return JsonResponse({"status": "ok"})


class MessageListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = MessageSerializer

    def get_queryset(self):
        username = self.request.query_params.get("with")
        if not username:
            raise ValidationError({"with": "required, e.g. ?with=alice"})
        try:
            other = User.objects.get(username=username).profile
        except User.DoesNotExist:
            raise ValidationError({"with": f"no user named {username!r}"})

        me = self.request.user.profile
        return Message.objects.filter(Q(sender=me, recipient=other) | Q(sender=other, recipient=me)
                                      )[:50]

class ProfileView(generics.RetrieveUpdateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = ProfileSerializer

    def get_object(self):
        return self.request.user.profile


class ProfileOtherView(generics.RetrieveAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = UserOtherSerializer

    def get_object(self):
        return get_object_or_404(User, username=self.kwargs["username"])

