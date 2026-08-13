# main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
import csv

app = FastAPI(
    title="Make a Moonquake Map API",
    description="Backend for mapping Apollo seismic data onto a 3D lunar globe.",
    version="1.0.0"
)

app.mount("/models", StaticFiles(directory="models"), name="models")


@app.get("/")
def serve_frontend():
    return FileResponse("index.html")


@app.get("/app.js")
def serve_app():
    return FileResponse("app.js", media_type="text/javascript")

# Enable CORS so your web-based 3D globe (Three.js/Cesium) can fetch the data
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- 1. Pydantic Models for Data Validation ---

class LandingSite(BaseModel):
    mission: str
    latitude: float
    longitude: float
    instrument: str # e.g., EASEP, ALSEP, or LSPE

class Moonquake(BaseModel):
    date: str
    time: str
    latitude: float
    longitude: float
    magnitude: Optional[float] = None
    depth: Optional[float] = None
    quake_type: str # Deep, Shallow, Artificial Impact, or Meteorite

# --- 2. Apollo Landing Site Data ---
# Coordinates for Apollo 11, 12, 14, 15, 16, and 17

APOLLO_SITES = [
    {"mission": "Apollo 11", "latitude": 0.674, "longitude": 23.472, "instrument": "EASEP"},
    {"mission": "Apollo 12", "latitude": -3.012, "longitude": -23.421, "instrument": "ALSEP"},
    {"mission": "Apollo 14", "latitude": -3.645, "longitude": -17.471, "instrument": "ALSEP"},
    {"mission": "Apollo 15", "latitude": 26.132, "longitude": 3.634, "instrument": "ALSEP"},
    {"mission": "Apollo 16", "latitude": -8.973, "longitude": 15.500, "instrument": "ALSEP"},
    {"mission": "Apollo 17", "latitude": 20.190, "longitude": 30.771, "instrument": "LSPE"}
]

# --- 3. API Endpoints ---

@app.get("/api/landing-sites", response_model=List[LandingSite])
def get_landing_sites():
    """Returns the coordinates of the 6 Apollo landing sites."""
    return APOLLO_SITES

@app.get("/api/moonquakes", response_model=List[Moonquake])
def get_moonquakes():
    """
    Returns the lunar seismic data. 
    In production, swap the sample data below with logic to parse 
    the NASA Planetary Data System (PDS) CSV files using Python's `csv` module.
    """
    # Sample data demonstrating the required fields
    return [
        {
            "date": "1971-04-17",
            "time": "07:00:00",
            "latitude": 48.0,
            "longitude": 35.0,
            "magnitude": 2.8,
            "depth": 850.0,
            "quake_type": "Deep Moonquake"
        },
        {
            "date": "1972-12-10",
            "time": "21:23:05",
            "latitude": 20.1,
            "longitude": 30.8,
            "magnitude": None,
            "depth": 0.0,
            "quake_type": "Artificial Impact"
        }
    ]