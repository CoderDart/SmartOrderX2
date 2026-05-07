from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

# Import local modules
try:
    import auth
    import orders
    import chat
except ImportError:
    from . import auth
    from . import orders
    from . import chat

app = FastAPI(title="SmartOrderX API", version="1.0.0")

# CORS config
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth.router)
app.include_router(orders.router)
app.include_router(chat.router)

@app.get("/health")
def health():
    return {"status": "ok", "app": "SmartOrderX"}

# Mount Frontend (if directory exists)
frontend_path = os.path.join(os.path.dirname(__file__), "../frontend")
if os.path.exists(frontend_path):
    app.mount("/", StaticFiles(directory=frontend_path, html=True), name="frontend")
