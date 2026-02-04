from fastapi import FastAPI, APIRouter, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
from datetime import datetime, timezone
import uuid
import logging
import os
from pathlib import Path
from ml_models import ml_models, MONGODB_URI, DB_NAME  # Import the RankPredictionModels instance and DB config
from pymongo import MongoClient

# =========================
# CONFIGURATION
# =========================
ROOT_DIR = Path(__file__).parent

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

# =========================
# FastAPI app
# =========================
app = FastAPI(title="RANKORA API - College Predictions")
api_router = APIRouter(prefix="/api")

# MongoDB client for persistence
mongo_client = MongoClient(MONGODB_URI)
db = mongo_client[DB_NAME]
COLL_COLLEGES = 'colleges'
COLL_NOTIFS = 'notifications'

# =========================
# Pydantic Models
# =========================
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

class PredictionInput(BaseModel):
    rank: int
    category: str
    gender: str
    branch: Optional[str] = None
    college: Optional[str] = None
    location: Optional[str] = None

VALID_CATEGORIES = ['OC', 'OC-EWS', 'BC-A', 'BC-B', 'BC-C', 'BC-D', 'BC-E', 'SC', 'ST']

# =========================
# Routes
# =========================
@api_router.get("/")
async def root():
    return {"message": "RANKORA API - College Predictions"}

@api_router.post("/predict")
async def predict_colleges(input_data: PredictionInput):
    try:
        category = input_data.category.strip()
        if category not in VALID_CATEGORIES:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid category: {category}. Must be one of {VALID_CATEGORIES}"
            )

        # Ensure ML models are loaded
        ml_models.load_models()

        eligible_colleges = ml_models.predict_probability_trend(
            rank=input_data.rank,
            category=category,
            gender=input_data.gender.lower(),
            branch=input_data.branch,
            college=input_data.college,
            location=input_data.location
        )

        if not eligible_colleges:
            return {"message": "No eligible colleges found for the given criteria."}

        return {"eligible_colleges": eligible_colleges}

    except Exception as e:
        logger.error(f"Error fetching colleges: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# -------------------------
# Colleges endpoints (admin)
# -------------------------
class CollegeCreate(BaseModel):
    name: str
    location: Optional[str] = None
    imageUrl: Optional[str] = None
    description: Optional[str] = None


@api_router.post('/colleges')
async def create_college(college: CollegeCreate):
    try:
        entry = college.model_dump() if hasattr(college, 'model_dump') else college.dict()
        entry['created_at'] = datetime.now(timezone.utc)
        res = db[COLL_COLLEGES].insert_one(entry)
        return {'id': str(res.inserted_id), **entry}
    except Exception as e:
        logger.error(f"Failed to create college: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.get('/colleges')
async def list_colleges():
    try:
        docs = list(db[COLL_COLLEGES].find({}, {'_id': 0}))
        return {'colleges': docs}
    except Exception as e:
        logger.error(f"Failed to list colleges: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# -------------------------
# Notifications endpoints
# -------------------------
class NotificationCreate(BaseModel):
    title: str
    message: str
    type: Optional[str] = 'general'


@api_router.post('/notifications')
async def create_notification(note: NotificationCreate):
    try:
        entry = note.model_dump() if hasattr(note, 'model_dump') else note.dict()
        entry['created_at'] = datetime.now(timezone.utc)
        res = db[COLL_NOTIFS].insert_one(entry)
        return {'id': str(res.inserted_id), **entry}
    except Exception as e:
        logger.error(f"Failed to create notification: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.get('/notifications')
async def list_notifications():
    try:
        docs = list(db[COLL_NOTIFS].find({}, {'_id': 0}).sort('created_at', -1))
        return {'notifications': docs}
    except Exception as e:
        logger.error(f"Failed to list notifications: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# =========================
# CORS
# =========================
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
    "http://localhost:5175",
    "http://127.0.0.1:5175",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =========================
# Include router
# =========================
app.include_router(api_router)
