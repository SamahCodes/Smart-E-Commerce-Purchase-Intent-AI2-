from pathlib import Path

import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sklearn.metrics import (
    accuracy_score,
    average_precision_score,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import train_test_split

from .predictor import FEATURE_COLUMNS, ModelPredictor
from .schemas import BatchPredictionRequest, PredictionResponse, SessionFeatures
from .services.analytics_service import AnalyticsService


ROOT = Path(__file__).resolve().parents[2]
MODEL_PATH = ROOT / "best_online_shoppers_model.joblib"
DATASET_PATH = ROOT / "online_shoppers_intention.csv"

app = FastAPI(
    title="Smart E-Commerce Purchase Intent API",
    version="1.0.0",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

predictor = ModelPredictor(MODEL_PATH)
analytics = AnalyticsService(DATASET_PATH)


@app.get("/api/health")
def health():
    return {
        "status": "healthy" if predictor.is_available else "degraded",
        "model_available": predictor.is_available,
        "model_name": predictor.artifact["model_name"] if predictor.is_available else None,
    }


@app.post("/api/predict", response_model=PredictionResponse)
def predict(session: SessionFeatures):
    if not predictor.is_available:
        raise HTTPException(status_code=503, detail="Trained model is unavailable")
    result = predictor.predict([session.model_dump()])[0]
    return {
        **result,
        "model_name": predictor.artifact["model_name"],
        "threshold": float(predictor.artifact["threshold"]),
    }


@app.post("/api/predict/batch")
def predict_batch(request: BatchPredictionRequest):
    if not request.sessions:
        raise HTTPException(status_code=422, detail="At least one session is required")
    if not predictor.is_available:
        raise HTTPException(status_code=503, detail="Trained model is unavailable")
    results = predictor.predict([session.model_dump() for session in request.sessions])
    return {
        "model_name": predictor.artifact["model_name"],
        "threshold": float(predictor.artifact["threshold"]),
        "predictions": results,
    }


@app.get("/api/analytics/overview")
def analytics_overview():
    return analytics.overview()


@app.get("/api/analytics/revenue-distribution")
def revenue_distribution():
    return analytics.revenue_distribution()


@app.get("/api/analytics/visitor-insights")
def visitor_insights():
    return analytics.visitor_insights()


@app.get("/api/model/performance")
def model_performance():
    if not predictor.is_available:
        raise HTTPException(status_code=503, detail="Trained model is unavailable")
    df = pd.read_csv(DATASET_PATH)
    df["Revenue"] = df["Revenue"].astype(int)
    df["Weekend"] = df["Weekend"].astype(str)
    df[["Month", "VisitorType"]] = df[["Month", "VisitorType"]].astype(str)
    X = df.drop(columns=["Revenue"])
    y = df["Revenue"]
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )
    pipeline = predictor.artifact["pipeline"]
    scores = pipeline.predict_proba(X_test)[:, 1]
    threshold = float(predictor.artifact["threshold"])
    predictions = (scores >= threshold).astype(int)
    return {
        "model_name": predictor.artifact["model_name"],
        "threshold": threshold,
        "test_samples": int(len(X_test)),
        "metrics": {
            "pr_auc": float(average_precision_score(y_test, scores)),
            "roc_auc": float(roc_auc_score(y_test, scores)),
            "accuracy": float(accuracy_score(y_test, predictions)),
            "precision": float(precision_score(y_test, predictions)),
            "recall": float(recall_score(y_test, predictions)),
            "f1": float(f1_score(y_test, predictions)),
        },
    }
