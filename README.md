# No Cap Fitness

### Personal Exercise Intelligence Platform

[![Live App](https://img.shields.io/badge/Live%20App-Visit%20Website-22c55e)](https://no-cap-fitness.vercel.app)
[![Backend API](https://img.shields.io/badge/API-Render-7c3aed)](https://no-cap-fitness.onrender.com)
[![API Docs](https://img.shields.io/badge/API%20Docs-Swagger-orange)](https://no-cap-fitness.onrender.com/docs)

No Cap Fitness is a personal exercise intelligence platform that combines workout history, training feedback, and exercise science to help users make better exercise-selection decisions.

Rather than simply tracking workouts, it analyses how an individual responds to exercises and uses that information to generate explainable suitability scores, exercise substitutions, and muscle-coverage insights.

## Problem

People consume large amounts of fitness information but often struggle to determine which exercises actually work well for their own training.

Generic workout plans rarely account for individual exercise response, training feedback, movement overlap, or personal preferences.

**No Cap Fitness connects general exercise knowledge with individual training data to make exercise selection more informed.**

## Core Features

### 1. Exercise Library
- Structured exercise catalogue.
- Exercise and muscle-group information.
- Equipment and movement-pattern classification.

### 2. Workout Builder
- Create and manage workouts.
- Select exercises and organise workout sessions.
- Delete existing workouts.

### 3. Workout Performance Logging
- Record sets, repetitions, and weights.
- Track RPE (Rate of Perceived Exertion) and RIR (Reps in Reserve).
- Maintain historical training records.

### 4. Post-Workout Feedback
- Target muscle stimulus.
- Form confidence.
- Exercise difficulty.
- Perceived effectiveness.
- Discomfort and additional comments.

### 5. Personal Exercise Response
- Aggregate feedback across training sessions.
- Calculate average stimulus, form confidence, and effectiveness.
- Maintain individual exercise-response history.

### 6. Exercise Intelligence
- Explainable exercise suitability scoring.
- Personal-response-based recommendations.
- Alternative exercise suggestions.
- Muscle-group coverage analysis.
- Redundancy detection between exercises.

### 7. Knowledge Library
- Save fitness research and reference URLs.
- Organise resources by category.
- Add personal notes.
- Create, retrieve, update, and delete saved resources.

### 8. Dashboard
- Workout and exercise statistics.
- Training activity overview.
- Visual representation of training data.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, CSS |
| Backend | Python, FastAPI |
| Database | PostgreSQL, Neon |
| ORM | SQLAlchemy |
| Validation | Pydantic |
| HTTP Client | Axios |
| Visualisation | Recharts |
| Icons | Lucide React |
| Deployment | Vercel, Render |
| Version Control | Git, GitHub |

## Architecture

```text
                 USER
                   |
                   v
          React + Vite Frontend
             (Vercel)
                   |
                   | REST API
                   v
             FastAPI Backend
               (Render)
                   |
          +--------+--------+
          |                 |
          v                 v
    SQLAlchemy       Intelligence
          |           Services
          v                 |
      PostgreSQL <----------+
        (Neon)
```

### Data Flow

1. Users create workouts and log exercise performance.
2. Users submit structured post-workout feedback.
3. The backend aggregates feedback into personal exercise-response records.
4. Recommendation services calculate exercise suitability and identify alternatives.
5. Muscle coverage and redundancy analysis provide additional workout insights.

## Project Structure

```text
no-cap-fitness/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── database/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   │
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   └── ...
│   └── package.json
│
└── README.md
```

## Running Locally

### Prerequisites

- Python 3.10+
- Node.js and npm
- PostgreSQL database

### 1. Clone the repository

```bash
git clone https://github.com/VEERAJ-mark27/no-cap-fitness.git
cd no-cap-fitness
```

### 2. Configure the backend

```bash
cd backend
python -m venv venv
```

Activate the environment:

**Windows PowerShell**
```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file inside `backend/`:

```env
DATABASE_URL=your_postgresql_connection_string
```

Start the backend:

```bash
uvicorn app.main:app --reload
```

Backend: `http://127.0.0.1:8000`

Swagger documentation: `http://127.0.0.1:8000/docs`

### 3. Configure the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Frontend: `http://localhost:5173`

## API Documentation

The backend exposes REST APIs for the following resources:

| Resource | Operations |
|---|---|
| Exercises | Retrieve exercise catalogue |
| Workouts | Create, retrieve, delete workouts |
| Performance | Record and retrieve performance |
| Feedback | Submit and retrieve feedback |
| Personal Response | Retrieve aggregated exercise response |
| Recommendations | Suitability scoring and ranked recommendations |
| Substitutions | Find alternative exercises |
| Coverage | Analyse workout muscle coverage |
| Knowledge | Full CRUD operations |

Interactive API documentation:

https://no-cap-fitness.onrender.com/docs

## Deployment

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | Neon PostgreSQL |

**Live application:** https://no-cap-fitness.vercel.app

**Backend API:** https://no-cap-fitness.onrender.com

**Swagger documentation:** https://no-cap-fitness.onrender.com/docs

## Engineering Highlights

- REST API architecture using FastAPI.
- Relational database modelling with PostgreSQL and SQLAlchemy.
- Structured request and response validation using Pydantic.
- Aggregation of individual training feedback.
- Explainable, rule-based exercise recommendation logic.
- Muscle-group overlap and workout redundancy analysis.
- Explicit handling of dependent training records during workout deletion.
- Production deployment with separate frontend, backend, and database services.

## Current Scope

The current version focuses on structured exercise data, personal training feedback, and transparent recommendation algorithms.

Potential future improvements include:
- Semantic search across fitness resources.
- Automated fitness-content ingestion.
- Retrieval-augmented generation (RAG).
- More advanced personalisation models.
- Multi-user authentication and user-specific profiles.

## Author

Veeraj Ghalyan
B.Tech Information Technology
GitHub: https://github.com/VEERAJ-mark27
