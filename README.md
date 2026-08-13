# 🌕 Apollo Moonquake Map 3D

An interactive 3D digital moon globe built for the **NASA Space Apps Challenge ("Make a Moonquake Map")**. This application visualizes lunar seismic data transmitted back to Earth by the Passive Seismic Experiments (PSE) left behind during the **Apollo 11, 12, 14, 15, 16, and 17** missions.

![Project Banner](https://img.shields.io/badge/NASA%20Space%20Apps-2026-blue)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688)
![Three.js](https://img.shields.io/badge/Frontend-Three.js-black)

---

## 🚀 Features

* **3D Lunar Globe:** Interactive WebGL moon globe rendered in high resolution using Three.js and GLTF/GLB models.
* **Apollo Landing Site Mapping:** Highlights the 6 Apollo surface mission locations (Apollo 11, 12, 14, 15, 16, and 17) where EASEP/ALSEP instruments were deployed.
* **Pulsing Radar Epicenters:** Real-time animated pulse rings marking seismic events (moonquakes, artificial impacts, and meteoroids).
* **Interactive Raycasting:** Click on any landing site or seismic marker to open a detailed overlay card with mission metadata, coordinates, and depth readings.
* **FastAPI Microservice:** Asynchronous Python API serving coordinates and seismic datasets curated from NASA’s Planetary Data System (PDS).

---

## 📂 Project Directory Structure

```text
Moonquake_Map2.0/
│
├── index.html            # Main HTML UI with NASA Space Apps overlay & legend
├── app.js                # Three.js scene setup, WebGL renderer, and raycasting logic
├── main.py               # FastAPI backend serving Apollo sites and seismic endpoints
├── README.md             # Project documentation
│
└── models/
    └── moon.glb          # 3D Lunar Mesh model
```
---

## 💻 How to Run
    To run the complete application, you will start two concurrent servers: the Python backend API and the frontend web server.

    Step 1: Clone the Repository

        git clone [https://github.com/YOUR_USERNAME/Moonquake_Map2.0.git](https://github.com/YOUR_USERNAME/Moonquake_Map2.0.git)
        
        cd Moonquake_Map2.0

   Step 2: Install Python Dependencies & Start FastAPI Backend
    Open a terminal in VS Code (Ctrl + ~) and install the required modules:

    PowerShell
        python -m pip install fastapi uvicorn pydantic
    
    Start the FastAPI backend server:

    PowerShell
        python -m uvicorn main:app --reload 

## 📡 API Endpoints

## 🧰 Tech Stack