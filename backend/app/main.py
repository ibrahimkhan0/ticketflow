from fastapi import FastAPI

from app.core.config import Settings

settings = Settings()

app = FastAPI(
    title=settings.app_name,
    description="REST API for the TicketFlow event ticket booking system.",
    version="1.0.0",
)


@app.get("/api/health", tags=["Health"])
def health_check() -> dict[str, str]:
    return {
        "status": "healthy",
        "service": settings.app_name,
    }
