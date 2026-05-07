from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
try:
    from models import AuthLogin, AuthSignup
    from database import get_supabase
except ImportError:
    from .models import AuthLogin, AuthSignup
    from .database import get_supabase

router = APIRouter(prefix="/auth", tags=["auth"])
security = HTTPBearer()

@router.post("/signup")
async def signup(body: AuthSignup):
    sb = get_supabase()
    try:
        res = sb.auth.sign_up({
            "email": body.email,
            "password": body.password,
            "options": {"data": {"full_name": body.full_name or ""}},
        })
        return {"message": "Account created. Check your email to verify.", "user_id": str(res.user.id)}
    except Exception as e:
        raise HTTPException(400, detail=str(e))

@router.post("/login")
async def login(body: AuthLogin):
    sb = get_supabase()
    try:
        res = sb.auth.sign_in_with_password({"email": body.email, "password": body.password})
        return {
            "access_token": res.session.access_token,
            "refresh_token": res.session.refresh_token,
            "token_type": "bearer",
            "user": {
                "id": str(res.user.id),
                "email": res.user.email,
                "full_name": res.user.user_metadata.get("full_name", ""),
            },
        }
    except Exception:
        raise HTTPException(401, detail="Invalid email or password")

@router.post("/logout")
async def logout(creds: HTTPAuthorizationCredentials = Depends(security)):
    try:
        get_supabase().auth.sign_out()
    except Exception:
        pass
    return {"message": "Logged out"}

async def get_current_user(creds: HTTPAuthorizationCredentials = Depends(security)):
    """FastAPI dependency — Auth disabled for guest access."""
    token = creds.credentials if creds else None
    try:
        if token and token != "mock_token":
            result = get_supabase().auth.get_user(token)
            return {"user": result.user, "token": token}
    except Exception:
        pass
    
    return {"user": None, "token": None}

@router.get("/me")
async def me(auth=Depends(get_current_user)):
    u = auth["user"]
    return {"id": str(u.id), "email": u.email, "full_name": u.user_metadata.get("full_name", "")}
