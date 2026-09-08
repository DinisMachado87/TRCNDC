from django.contrib.auth.models import User
from django.test import SimpleTestCase
from django.urls import reverse
from rest_framework.test import APITestCase

from .models import Profile, Settings
from .views import REFRESH_COOKIE  # imported, not retyped -- one definition of the name

AUTH_PATHS = (
    "/api/auth/register/",
    "/api/auth/login/",
    "/api/auth/me/",
    "/api/auth/refresh/",
    "/api/auth/logout/",
)


class AuthRouteContractTests(SimpleTestCase):
    """The frontend hardcodes these paths in its axios calls -- client.ts,
    AuthProvider.tsx and Register.tsx. Nothing else pins them: every other test
    resolves routes through reverse(), which follows a rename silently, and the
    frontend suite mocks this boundary in MSW rather than crossing it. With
    APPEND_SLASH off a mismatch is a plain 404 on every method, so a rename that
    forgets the frontend breaks login with no redirect to soften it.

    Change these strings only together with the axios call sites and the MSW handlers.
    """

    def test_auth_paths_are_what_the_frontend_calls(self):
        self.assertEqual(reverse("register"), "/api/auth/register/")
        self.assertEqual(reverse("login"), "/api/auth/login/")
        self.assertEqual(reverse("me"), "/api/auth/me/")
        self.assertEqual(reverse("refresh"), "/api/auth/refresh/")
        self.assertEqual(reverse("logout"), "/api/auth/logout/")


class AuthRouteReachabilityTests(APITestCase):
    """reverse() only proves a name maps to a path. This proves something answers at
    that path -- it would still fail if the include in config/urls.py were dropped or
    a view were misrouted. An unmatched path is 404 whatever the method, so 400, 401
    and 405 all count as served; only 404 means nothing is there.
    """

    def test_every_auth_path_is_served(self):
        for path in AUTH_PATHS:
            # subTest: one broken path reports itself instead of masking the other four.
            with self.subTest(path=path):
                response = self.client.post(path, {}, format="json")
                self.assertNotEqual(response.status_code, 404)


PASSWORD = "Sufficient!Pass1"  # passes validate_password; reused so the tests read alike


class RegisterTests(APITestCase):
    def setUp(self):
        self.url = reverse("register")

    def test_weak_password_is_rejected_with_a_field_error(self):
        response = self.client.post(
            self.url,
            {"username": "bob", "email": "bob@example.com", "password": "abc"},
            format="json",
        )
        self.assertEqual(response.status_code, 400)
        # The field name matters: the form needs to know WHICH input to mark.
        self.assertIn("password", response.data)
        self.assertFalse(User.objects.filter(username="bob").exists())

    def test_duplicate_username_is_rejected(self):
        User.objects.create_user(username="bob", password=PASSWORD)
        response = self.client.post(
            self.url,
            {"username": "bob", "email": "other@example.com", "password": PASSWORD},
            format="json",
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("username", response.data)

    def test_registration_creates_the_user_with_profile_and_settings(self):
        response = self.client.post(
            self.url,
            {"username": "bob", "email": "bob@example.com", "password": PASSWORD},
            format="json",
        )
        self.assertEqual(response.status_code, 201)

        user = User.objects.get(username="bob")
        # The signal is the whole reason /me can assume both rows exist.
        self.assertTrue(Profile.objects.filter(user=user).exists())
        self.assertTrue(Settings.objects.filter(user=user).exists())
        # create_user hashes; a plain create() would store the password as typed.
        self.assertTrue(user.check_password(PASSWORD))
        self.assertNotEqual(user.password, PASSWORD)


class LoginTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="bob", email="bob@example.com", password=PASSWORD
        )
        self.url = reverse("login")

    def post(self, password):
        return self.client.post(
            self.url, {"username": "bob", "password": password}, format="json"
        )

    def test_success_returns_the_tagged_outcome_and_no_refresh_in_the_body(self):
        response = self.post(PASSWORD)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["status"], "authenticated")
        self.assertIn("access", response.data)
        # The refresh token must reach the browser ONLY as an httpOnly cookie.
        self.assertNotIn("refresh", response.data)

    def test_refresh_cookie_carries_every_flag_the_design_depends_on(self):
        cookie = self.post(PASSWORD).cookies[REFRESH_COOKIE]
        self.assertTrue(cookie["httponly"])  # document.cookie cannot read it
        self.assertTrue(cookie["secure"])  # HTTPS only
        self.assertEqual(cookie["samesite"], "Lax")  # not sent on cross-site POST
        self.assertEqual(cookie["path"], "/api/auth/")  # not on every API call

    def test_wrong_password_is_401_and_sets_no_cookie(self):
        response = self.post("wrong-password")
        self.assertEqual(response.status_code, 401)
        self.assertNotIn(REFRESH_COOKIE, response.cookies)


class MeTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="bob", email="bob@example.com", password=PASSWORD
        )
        self.url = reverse("me")

    def test_anonymous_is_rejected(self):
        response = self.client.get(self.url)
        # 401, not 200-with-null and not a redirect to a login page.
        self.assertEqual(response.status_code, 401)

    def test_authenticated_returns_the_shape_the_frontend_reads(self):
        access = self.client.post(
            reverse("login"),
            {"username": "bob", "password": PASSWORD},
            format="json",
        ).data["access"]

        # Through the real Authorization header, so JWTAuthentication is exercised.
        response = self.client.get(self.url, HTTP_AUTHORIZATION=f"Bearer {access}")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["username"], "bob")
        self.assertIn("profile", response.data)
        self.assertIn("settings", response.data)
        # Reserved for 1.7; false everywhere until then, but always present.
        self.assertFalse(response.data["two_factor_enabled"])


class RefreshTests(APITestCase):
    def setUp(self):
        User.objects.create_user(username="bob", password=PASSWORD)
        self.url = reverse("refresh")

    def login_cookie(self):
        response = self.client.post(
            reverse("login"),
            {"username": "bob", "password": PASSWORD},
            format="json",
        )
        return response.cookies[REFRESH_COOKIE].value

    def test_without_a_cookie_it_is_401(self):
        # The frontend hits this on every cold load while logged out.
        response = self.client.post(self.url, {}, format="json")
        self.assertEqual(response.status_code, 401)
        self.assertEqual(response.data["detail"], "No refresh cookie")

    def test_valid_cookie_returns_a_new_access_token_and_rotates_the_cookie(self):
        first = self.login_cookie()
        self.client.cookies[REFRESH_COOKIE] = first

        response = self.client.post(self.url, {}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertIn("access", response.data)
        self.assertNotEqual(response.cookies[REFRESH_COOKIE].value, first)

    def test_the_rotated_out_refresh_token_cannot_be_replayed(self):
        first = self.login_cookie()
        self.client.cookies[REFRESH_COOKIE] = first
        self.client.post(self.url, {}, format="json")  # rotates, blacklists "first"

        self.client.cookies[REFRESH_COOKIE] = first  # a stolen copy of the old one
        response = self.client.post(self.url, {}, format="json")
        self.assertEqual(response.status_code, 401)


class LogoutTests(APITestCase):
    def setUp(self):
        User.objects.create_user(username="bob", password=PASSWORD)
        self.refresh = (
            self.client.post(
                reverse("login"),
                {"username": "bob", "password": PASSWORD},
                format="json",
            )
            .cookies[REFRESH_COOKIE]
            .value
        )

    def test_logout_clears_the_cookie_and_revokes_the_token(self):
        self.client.cookies[REFRESH_COOKIE] = self.refresh
        response = self.client.post(reverse("logout"), {}, format="json")
        self.assertEqual(response.status_code, 204)
        # delete_cookie sets it empty -- the browser drops it on receipt.
        self.assertEqual(response.cookies[REFRESH_COOKIE].value, "")

        # Revocation is server-side: a copy taken before logout is now useless.
        self.client.cookies[REFRESH_COOKIE] = self.refresh
        replayed = self.client.post(reverse("refresh"), {}, format="json")
        self.assertEqual(replayed.status_code, 401)
