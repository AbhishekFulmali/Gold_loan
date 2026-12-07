import uvicorn
import logging
from importlib import import_module
from sqlalchemy import inspect
from pathlib import Path
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.openapi.docs import get_swagger_ui_html
from fastapi.responses import FileResponse
import os
import mimetypes

mimetypes.add_type('application/javascript', '.js')
mimetypes.add_type('text/css', '.css')

from app.api.v1.router.protected_router import protected_router
from app.api.v1.router.unprotected_router import unprotected_router
from app.core.settings import get_settings
from app.db.session import oracle_engine, get_oracle_db, Base

# Import all models here so they are registered with Base before create_all
from app.models.audit_log import AuditLog
from app.models.local_user import LocalUser
from app.models.user_role_mapping import UserRoleMapping
from app.models.appraiser_master import AppraiserMaster
from app.models.appraiser_attendance import AppraiserAttendance

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    handlers=[
        logging.FileHandler("app.log"),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="127.0.0.1", port=6002, reload=True)

STATIC_DIR = Path(__file__).resolve().parent.parent / "static"
settings = get_settings()

app = FastAPI(
    title="Gold Loan Portal",
    description="Gold Loan Portal Module",
    version = "1.0.0",
    docs_url=None,
    redoc_url="/redoc",
    openapi_url="/openapi.json")

origins = ["http://localhost:5173","http://127.0.0.1:5173","http://localhost:6002","http://127.0.0.1:6002","*"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Content-Disposition"]
)

app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")

app.include_router(protected_router, prefix = settings.API_V1_PREFIX)
app.include_router(unprotected_router, prefix = settings.API_V1_PREFIX)


@app.get("/v1/models")
def suppress_probe():
    return {"models" : []}

@app.get("/docs", include_in_schema=False)
async def custom_swagger_ui_html():
    return get_swagger_ui_html(
        openapi_url=app.openapi_url,
        title=app.title + " - Swagger UI",
        oauth2_redirect_url=app.swagger_ui_oauth2_redirect_url,
        swagger_js_url="/static/swagger-ui-bundle.js",
        swagger_css_url="/static/swagger-ui.css",
        swagger_favicon_url="/static/log_Page.png"
    )

@app.get("/health")
async def health_check():
    return {
        "status": "Health status OK",
        "environment": settings.ENVIRONMENT,
        "version": settings.APP_VERSION
    }

STATIC_DIR = Path(__file__).resolve().parent.parent / "dist"
# app.mount("/", StaticFiles(directory=str(STATIC_DIR), html=True), name="dist")

@app.get("/{full_path:path}")
async def serve_react_app(full_path: str):

    api_prefix = settings.API_V1_PREFIX.strip("/")
    if full_path.startswith(api_prefix):
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="API route not found")

    file_path = STATIC_DIR / full_path
    if file_path.is_file():
        return FileResponse(str(file_path))

    index_path = STATIC_DIR / "index.html"
    if index_path.exists():
        return FileResponse(str(index_path))


    # file_path = STATIC_DIR
    # if os.path.isfile(file_path):
    #     return FileResponse(file_path)
    # index_path = os.path.join(file_path, "index.html")
    # if os.path.exists(index_path):
    #     return FileResponse(index_path)
    
    return "React build not found. Please copy 'frontend/dist' to 'backend/dist'."
    

@app.on_event("startup")
async def startup_event():
    logger.info("="*70)
    logger.info("Application Startup - Checking DB Tables")
    logger.info("="*70)
    try:
        inspector = inspect(oracle_engine)
        existing_tables = inspector.get_table_names()
        logger.info(f"Found {len(existing_tables)} existing tables")
        model_tables = Base.metadata.tables.keys()
        missing_tables = set(model_tables) - set(existing_tables)
        # Base.metadata.drop_all(bind=oracle_engine)
        # logger.info("Tables droped successfully")
        if missing_tables:
            Base.metadata.create_all(bind=oracle_engine, checkfirst=True)
            logger.info("Tables created successfully")
        else:
            logger.info("All tables already exist")

    except Exception as e:
        logger.error(f"x Error during startup: {str(e)}")

@app.on_event("shutdown")
async def shutdown_event():
    logger.info("Application shutting down")