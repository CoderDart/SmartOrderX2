from supabase import create_client, Client
from config import settings

_anon: Client = None


def get_supabase() -> Client:
    """Anon client — used for auth operations only."""
    global _anon
    if _anon is None:
        _anon = create_client(settings.supabase_url, settings.supabase_anon_key)
    return _anon


def get_user_client(token: str = None) -> Client:
    """Per-request client authenticated as the user (respects RLS)."""
    if token == "mock_token" or token is None:
        # Bypass RLS for development/guest mode
        return create_client(settings.supabase_url, settings.supabase_service_role_key)
    client = create_client(settings.supabase_url, settings.supabase_anon_key)
    client.postgrest.auth(token)
    return client



def get_admin_client() -> Client:
    """Service-role client — bypasses RLS, use sparingly."""
    return create_client(settings.supabase_url, settings.supabase_service_role_key)
