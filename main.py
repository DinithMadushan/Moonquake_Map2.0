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



app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)




class LandingSite(BaseModel):
    mission: str
    latitude: float
    longitude: float
    instrument: str


class Moonquake(BaseModel):
    event_timestamp: Optional[str] = None
    latitude: float
    longitude: float
    magnitude: Optional[float] = None
    depth_km: Optional[float] = None
    event_type: str



APOLLO_SITES = [
    {
        "mission": "Apollo 11",
        "latitude": 0.674,
        "longitude": 23.472,
        "instrument": "EASEP"
    },
    {
        "mission": "Apollo 12",
        "latitude": -3.012,
        "longitude": -23.421,
        "instrument": "ALSEP"
    },
    {
        "mission": "Apollo 14",
        "latitude": -3.645,
        "longitude": -17.471,
        "instrument": "ALSEP"
    },
    {
        "mission": "Apollo 15",
        "latitude": 26.132,
        "longitude": 3.634,
        "instrument": "ALSEP"
    },
    {
        "mission": "Apollo 16",
        "latitude": -8.973,
        "longitude": 15.500,
        "instrument": "ALSEP"
    },
    {
        "mission": "Apollo 17",
        "latitude": 20.190,
        "longitude": 30.771,
        "instrument": "LSPE"
    }
]




@app.get(
    "/api/landing-sites",
    response_model=List[LandingSite]
)
def get_landing_sites():
    return APOLLO_SITES



CSV_FILE = "cleaned_moonquakes_master.csv"

@app.get(
    "/api/moonquakes",
    response_model=List[Moonquake]
)
def get_moonquakes():

    quakes = []

    with open(
        CSV_FILE,
        newline="",
        encoding="utf-8"
    ) as file:

        reader = csv.DictReader(file)

        for row in reader:

            # Location is required to render a marker
            if not row["latitude"] or not row["longitude"]:
                continue

            quakes.append({
                "event_timestamp": (
                    row["event_timestamp"]
                    if row["event_timestamp"]
                    else None
                ),
                "latitude": float(row["latitude"]),
                "longitude": float(row["longitude"]),
                "magnitude": (
                    float(row["magnitude"])
                    if row["magnitude"]
                    else None
                ),
                "depth_km": (
                    float(row["depth_km"])
                    if row["depth_km"]
                    else None
                ),
                "event_type": row["event_type"]
            })

    print(f"Loaded {len(quakes)} moonquake events")

    return quakes