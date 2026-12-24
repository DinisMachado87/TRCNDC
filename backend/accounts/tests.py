from django.contrib.auth.models import User
from django.test import SimpleTestCase, TestCase
from django.urls import reverse
from rest_framework.test import APITestCase

from .models import Message, Profile, Settings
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



class AuthTestCase(APITestCase):
    """One user and the two moves every auth test makes: log in, and arrive carrying a
    refresh cookie. Subclasses assert; they do not rebuild the fixture.

    Assertions stay inline in the tests on purpose -- a test should read top to bottom
    without jumping to a helper to learn what it checks.
    """

    USERNAME = "bob"
    EMAIL = "bob@example.com"
    PASSWORD = "Sufficient!Pass1"  # passes validate_password

    def setUp(self):
        self.user = User.objects.create_user(
            username=self.USERNAME, email=self.EMAIL, password=self.PASSWORD
        )

    def login(self, password=None):
        """The whole response, so a caller can assert on the body or on the cookie."""
        return self.client.post(
            reverse("login"),
            {"username": self.USERNAME, "password": password or self.PASSWORD},
            format="json",
        )

    def refresh_token(self):
        """The cookie value a browser would be holding after a login."""
        return self.login().cookies[REFRESH_COOKIE].value

    def arrive_with(self, refresh):
        """Put a refresh cookie on the next request, as the browser would."""
        self.client.cookies[REFRESH_COOKIE] = refresh


class RegisterTests(APITestCase):
    """Deliberately not an AuthTestCase: two of these assert the user does NOT exist,
    so a setUp that creates one would fight them."""

    PASSWORD = "Sufficient!Pass1"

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
        User.objects.create_user(username="bob", password=self.PASSWORD)
        response = self.client.post(
            self.url,
            {"username": "bob", "email": "other@example.com", "password": self.PASSWORD},
            format="json",
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("username", response.data)

    def test_registration_creates_the_user_with_profile_and_settings(self):
        response = self.client.post(
            self.url,
            {"username": "bob", "email": "bob@example.com", "password": self.PASSWORD},
            format="json",
        )
        self.assertEqual(response.status_code, 201)

        user = User.objects.get(username="bob")
        # The signal is the whole reason /me can assume both rows exist.
        self.assertTrue(Profile.objects.filter(user=user).exists())
        self.assertTrue(Settings.objects.filter(user=user).exists())
        # create_user hashes; a plain create() would store the password as typed.
        self.assertTrue(user.check_password(self.PASSWORD))
        self.assertNotEqual(user.password, self.PASSWORD)


class LoginTests(AuthTestCase):
    def test_success_returns_the_tagged_outcome_and_no_refresh_in_the_body(self):
        response = self.login()
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["status"], "authenticated")
        self.assertIn("access", response.data)
        # The refresh token must reach the browser ONLY as an httpOnly cookie.
        self.assertNotIn("refresh", response.data)

    def test_refresh_cookie_carries_every_flag_the_design_depends_on(self):
        cookie = self.login().cookies[REFRESH_COOKIE]
        self.assertTrue(cookie["httponly"])  # document.cookie cannot read it
        self.assertTrue(cookie["secure"])  # HTTPS only
        self.assertEqual(cookie["samesite"], "Lax")  # not sent on cross-site POST
        self.assertEqual(cookie["path"], "/api/auth/")  # not on every API call

    def test_wrong_password_is_401_and_sets_no_cookie(self):
        response = self.login(password="wrong-password")
        self.assertEqual(response.status_code, 401)
        self.assertNotIn(REFRESH_COOKIE, response.cookies)


class MeTests(AuthTestCase):
    def test_anonymous_is_rejected(self):
        response = self.client.get(reverse("me"))
        # 401, not 200-with-null and not a redirect to a login page.
        self.assertEqual(response.status_code, 401)

    def test_authenticated_returns_the_shape_the_frontend_reads(self):
        access = self.login().data["access"]

        # Through the real Authorization header, so JWTAuthentication is exercised.
        response = self.client.get(reverse("me"), HTTP_AUTHORIZATION=f"Bearer {access}")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["username"], self.USERNAME)
        self.assertIn("profile", response.data)
        self.assertIn("settings", response.data)
        # Reserved for 1.7; false everywhere until then, but always present.
        self.assertFalse(response.data["two_factor_enabled"])


class RefreshTests(AuthTestCase):
    def refresh(self):
        return self.client.post(reverse("refresh"), {}, format="json")

    def test_without_a_cookie_it_is_401(self):
        # The frontend hits this on every cold load while logged out.
        response = self.refresh()
        self.assertEqual(response.status_code, 401)
        self.assertEqual(response.data["detail"], "No refresh cookie")

    def test_valid_cookie_returns_a_new_access_token_and_rotates_the_cookie(self):
        first = self.refresh_token()
        self.arrive_with(first)

        response = self.refresh()
        self.assertEqual(response.status_code, 200)
        self.assertIn("access", response.data)
        self.assertNotEqual(response.cookies[REFRESH_COOKIE].value, first)

    def test_the_rotated_out_refresh_token_cannot_be_replayed(self):
        stolen = self.refresh_token()

        self.arrive_with(stolen)
        self.refresh()  # rotates it out, and blacklists it

        self.arrive_with(stolen)
        self.assertEqual(self.refresh().status_code, 401)


class LogoutTests(AuthTestCase):
    def test_logout_clears_the_cookie_and_revokes_the_token(self):
        refresh = self.refresh_token()

        self.arrive_with(refresh)
        response = self.client.post(reverse("logout"), {}, format="json")
        self.assertEqual(response.status_code, 204)
        # delete_cookie sets it empty -- the browser drops it on receipt.
        self.assertEqual(response.cookies[REFRESH_COOKIE].value, "")

        # Revocation is server-side: a copy taken before logout is now useless.
        self.arrive_with(refresh)
        replayed = self.client.post(reverse("refresh"), {}, format="json")
        self.assertEqual(replayed.status_code, 401)


class MessageModelTests(TestCase):
    """The table's own guarantees, independent of any view. TestCase (not
    APITestCase): no HTTP involved, just the ORM against a throwaway database."""

    def setUp(self):
        # create_user fires the post_save signal, so each user gets a profile.
        self.alice = User.objects.create_user(username="alice", password="Sufficient!Pass1")
        self.bob = User.objects.create_user(username="bob", password="Sufficient!Pass1")

    def test_timestamp_is_set_automatically_on_create(self):
        message = Message.objects.create(
            sender=self.alice.profile, recipient=self.bob.profile, content="hi")
        self.assertIsNotNone(message.timestamp)

    def test_related_names_split_sent_and_received(self):
        Message.objects.create(
            sender=self.alice.profile, recipient=self.bob.profile, content="a to b")
        Message.objects.create(
            sender=self.bob.profile, recipient=self.alice.profile, content="b to a")
        self.assertEqual(self.alice.profile.sent_messages.count(), 1)
        self.assertEqual(self.alice.profile.received_messages.count(), 1)
        self.assertEqual(self.bob.profile.sent_messages.count(), 1)
        self.assertEqual(self.bob.profile.received_messages.count(), 1)

    def test_deleting_a_profile_cascades_to_their_messages(self):
        Message.objects.create(
            sender=self.alice.profile, recipient=self.bob.profile, content="hi")
        self.alice.delete()
        self.assertEqual(Message.objects.count(), 0)

    def test_default_ordering_is_newest_first(self):
        self.assertEqual(Message._meta.ordering, ["-timestamp"])


class MessageListTests(AuthTestCase):
    """GET /api/auth/messages/?with=<username> -- one conversation with the given
    user, newest first, capped at 50. AuthTestCase gives us self.user (bob) plus
    login(), so each test only builds messages and asserts."""

    def setUp(self):
        super().setUp()
        self.pierre = User.objects.create_user(
            username="pierre", email="pierre@example.com", password="Sufficient!Pass1")
        self.marie = User.objects.create_user(
            username="marie", email="marie@example.com", password="Sufficient!Pass1")
        self.url = reverse("user_messages")

    def auth_headers(self):
        """A real login, so JWTAuthentication is exercised on every call."""
        access = self.login().data["access"]
        return {"HTTP_AUTHORIZATION": f"Bearer {access}"}

    def get_conversation(self, params):
        return self.client.get(self.url, params, **self.auth_headers())

    def test_anonymous_is_rejected(self):
        response = self.client.get(self.url, {"with": "pierre"})
        self.assertEqual(response.status_code, 401)

    def test_missing_with_parameter_is_a_400_naming_the_parameter(self):
        response = self.get_conversation({})
        self.assertEqual(response.status_code, 400)
        self.assertIn("with", response.data)

    def test_unknown_username_is_a_400(self):
        response = self.get_conversation({"with": "nobody"})
        self.assertEqual(response.status_code, 400)
        self.assertIn("with", response.data)

    def test_returns_only_the_conversation_with_the_given_user(self):
        Message.objects.create(
            sender=self.user.profile, recipient=self.pierre.profile, content="bob to pierre")
        Message.objects.create(
            sender=self.pierre.profile, recipient=self.user.profile, content="pierre to bob")
        # Neither of these is part of the bob-pierre conversation:
        Message.objects.create(
            sender=self.pierre.profile, recipient=self.pierre.profile, content="pierre to herself")
        Message.objects.create(
            sender=self.user.profile, recipient=self.marie.profile, content="bob to marie")

        response = self.get_conversation({"with": "pierre"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            {m["content"] for m in response.data}, {"bob to pierre", "pierre to bob"})

    def test_response_shape_is_the_serializer_fields(self):
        Message.objects.create(
            sender=self.user.profile, recipient=self.pierre.profile, content="hi")
        response = self.get_conversation({"with": "pierre"})
        self.assertEqual(response.status_code, 200)
        for row in response.data:
            self.assertEqual(
                set(row.keys()), {"id", "sender", "recipient", "content", "timestamp"})

    def test_newest_message_comes_first(self):
        Message.objects.create(
            sender=self.user.profile, recipient=self.pierre.profile, content="first")
        Message.objects.create(
            sender=self.pierre.profile, recipient=self.user.profile, content="second")
        response = self.get_conversation({"with": "pierre"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data[0]["content"], "second")

    def test_result_is_capped_at_50(self):
        for i in range(60):
            Message.objects.create(
                sender=self.user.profile,
                recipient=self.pierre.profile,
                content=f"bulk {i}",
            )
        Message.objects.create(
            sender=self.user.profile, recipient=self.marie.profile, content="noise")
        response = self.get_conversation({"with": "pierre"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 50)


class ProfileModelTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="bob", password="Sufficient!Pass1"
        )
        self.profile = self.user.profile

    def test_user_creation_creates_profile_with_empty_fields(self):
        self.assertEqual(self.profile.display_name, "")
        self.assertEqual(self.profile.tag_line, "")
        self.assertEqual(self.profile.mood, "")
        self.assertEqual(self.profile.location, "")
        self.assertEqual(self.profile.bio, "")

    def test_profile_is_available_through_its_user(self):
        self.assertEqual(self.profile.user, self.user)
        self.assertEqual(self.user.profile, self.profile)

    def test_string_representation_uses_the_username(self):
        self.assertEqual(str(self.profile), "bob's profile")

    def test_deleting_user_deletes_profile(self):
        profile_id = self.profile.pk

        self.user.delete()

        self.assertFalse(Profile.objects.filter(pk=profile_id).exists())


class ProfileViewTests(AuthTestCase):
    def setUp(self):
        super().setUp()
        self.url = reverse("profile")

    def auth_headers(self):
        access = self.login().data["access"]
        return {"HTTP_AUTHORIZATION": f"Bearer {access}"}

    def test_authenticated_user_gets_their_profile_fields(self):
        self.user.profile.display_name = "Bob"
        self.user.profile.tag_line = "Player one"
        self.user.profile.mood = "Happy"
        self.user.profile.location = "Lisbon"
        self.user.profile.bio = "Hello!"
        self.user.profile.save()

        other_user = User.objects.create_user(
            username="pierre", password="Sufficient!Pass1"
        )
        other_user.profile.display_name = "Pierre"
        other_user.profile.save()

        response = self.client.get(
            self.url,
            HTTP_AUTHORIZATION=self.auth_headers()["HTTP_AUTHORIZATION"]
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            set(response.data),
            {"display_name", "tag_line", "mood", "location", "bio"},
        )
        self.assertEqual(
            response.data,
            {
                "display_name": "Bob",
                "tag_line": "Player one",
                "mood": "Happy",
                "location": "Lisbon",
                "bio": "Hello!",
            },
        )

    def test_anonymous_user_is_rejected(self):
        response = self.client.get(self.url)

        self.assertEqual(response.status_code, 401)

    def test_authenticated_user_can_update_their_profile(self):
        headers = self.auth_headers()
        response = self.client.patch(
            self.url,
            {"display_name": "Bobby"},
            format="json",
            HTTP_AUTHORIZATION=headers["HTTP_AUTHORIZATION"],
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["display_name"], "Bobby")
        self.user.profile.refresh_from_db()
        self.assertEqual(self.user.profile.display_name, "Bobby")

    def test_invalid_profile_update_is_rejected(self):
        headers = self.auth_headers()
        response = self.client.patch(
            self.url,
            {"display_name": "x" * 51},
            format="json",
            HTTP_AUTHORIZATION=headers["HTTP_AUTHORIZATION"],
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn("display_name", response.data)
        self.user.profile.refresh_from_db()
        self.assertEqual(self.user.profile.display_name, "")



class ProfileOtherViewTests(AuthTestCase):
    def setUp(self):
        super().setUp()
        self.other_user = User.objects.create_user(
            username="pierre", password="Sufficient!Pass1"
        )
        self.url = reverse(
            "profile_other", kwargs={"username": self.other_user.username}
        )

    def auth_headers(self):
        access = self.login().data["access"]
        return {"HTTP_AUTHORIZATION": f"Bearer {access}"}

    def test_authenticated_user_can_view_another_users_profile(self):
        self.other_user.profile.display_name = "Pierre"
        self.other_user.profile.tag_line = "Player two"
        self.other_user.profile.mood = "Focused"
        self.other_user.profile.location = "Paris"
        self.other_user.profile.bio = "Hello there!"
        self.other_user.profile.save()

        response = self.client.get(
            self.url,
            HTTP_AUTHORIZATION=self.auth_headers()["HTTP_AUTHORIZATION"]
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            set(response.data),
            {"id", "username", "last_login", "date_joined", "profile"},
        )
        self.assertEqual(response.data["username"], "pierre")
        self.assertEqual(
            response.data["profile"],
            {
                "display_name": "Pierre",
                "tag_line": "Player two",
                "mood": "Focused",
                "location": "Paris",
                "bio": "Hello there!",
            },
        )

    def test_anonymous_user_is_rejected(self):
        response = self.client.get(self.url)

        self.assertEqual(response.status_code, 401)

    def test_unknown_username_returns_not_found(self):
        url = reverse("profile_other", kwargs={"username": "nobody"})

        response = self.client.get(
            url,
            HTTP_AUTHORIZATION=self.auth_headers()["HTTP_AUTHORIZATION"]
        )

        self.assertEqual(response.status_code, 404)

    def test_profile_cannot_be_updated_through_this_view(self):
        headers = self.auth_headers()
        response = self.client.patch(
            self.url,
            {"display_name": "Changed"},
            format="json",
            HTTP_AUTHORIZATION=headers["HTTP_AUTHORIZATION"],
        )

        self.assertEqual(response.status_code, 405)
