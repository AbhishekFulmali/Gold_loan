from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy.schema import CreateSequence
from sqlalchemy.exc import DBAPIError
from sqlalchemy import Sequence

from app.core.settings import get_settings

settings = get_settings()

# Base for all models
Base = declarative_base()

# Oracle Database Setup (always active — same in local & server)
oracle_engine = create_engine(
    settings.oracle_connection_string,
    echo=settings.DEBUG,
    pool_pre_ping=True,
    pool_recycle=3600
)


OracleSessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=oracle_engine
)

OracleBase = Base


# MS SQL Database Setup — ONLY created when NOT in local auth mode
if not settings.USE_LOCAL_AUTH:
    mssql_engine = create_engine(
        settings.mssql_connection_string,
        echo=settings.DEBUG,
        pool_pre_ping=True,
        pool_recycle=3600
    )

    MSSQLSessionLocal = sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=mssql_engine
    )
else:
    mssql_engine = None
    MSSQLSessionLocal = None

MSSQLBase = declarative_base()

# ALLINONE MS SQL Database Setup for Emails
try:
    mssql_email_engine = create_engine(
        settings.mssql_email_connection_string,
        echo=settings.DEBUG,
        pool_pre_ping=True,
        pool_recycle=3600
    )
    MSSQLEmailSessionLocal = sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=mssql_email_engine
    )
except Exception as e:
    import logging
    logging.getLogger(__name__).error(f"Failed to initialize MSSQL Email Engine: {e}")
    mssql_email_engine = None
    MSSQLEmailSessionLocal = None


def get_oracle_db() -> Session:
    db = OracleSessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_mssql_db() -> Session:
    if settings.USE_LOCAL_AUTH:
        # In local mode, return Oracle session instead (LocalUserService uses Oracle)
        db = OracleSessionLocal()
        try:
            yield db
        finally:
            db.close()
    else:
        db = MSSQLSessionLocal()
        try:
            yield db
        finally:
            db.close()

def get_mssql_email_db() -> Session:
    if MSSQLEmailSessionLocal:
        db = MSSQLEmailSessionLocal()
        try:
            yield db
        finally:
            db.close()
    else:
        raise Exception("Email Database Connection Unavailable")