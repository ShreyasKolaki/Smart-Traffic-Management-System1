from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.traffic import router as traffic_router
from app.core.config import settings


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="AI-powered smart traffic management backend.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=False if "*" in settings.cors_origins else True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(traffic_router, prefix=settings.api_prefix)
app.include_router(traffic_router, prefix="")


@app.get("/")
def root() -> dict[str, str]:
    return {"message": "Smart Traffic Management System API is running."}

