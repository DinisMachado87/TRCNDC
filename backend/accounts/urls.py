from django.urls import path

from . import views

urlpatterns = [
    path("register/", views.RegisterView.as_view(), name="register"),
    path("login/", views.LoginView.as_view(), name="login"),
    path("me/", views.MeView.as_view(), name="me"),
    path("refresh/", views.RefreshView.as_view(), name="refresh"),
    path("logout/", views.LogoutView.as_view(), name="logout"),
    path("messages/", views.MessageListView.as_view(), name="user_messages"),
    path("profile/", views.ProfileView.as_view(), name="profile"),
    path("profile/<username>/", views.ProfileOtherView.as_view(), name="profile_other"),
]
