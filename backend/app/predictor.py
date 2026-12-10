import __main__
from pathlib import Path
from typing import Optional

import numpy as np
import pandas as pd
import joblib


FEATURE_COLUMNS = [
    "Administrative", "Administrative_Duration", "Informational",
    "Informational_Duration", "ProductRelated", "ProductRelated_Duration",
    "BounceRates", "ExitRates", "PageValues", "SpecialDay", "Month",
    "OperatingSystems", "Browser", "Region", "TrafficType",
    "VisitorType", "Weekend",
]


def add_features(d):
    d = d.copy()
    pages = d["Administrative"] + d["Informational"] + d["ProductRelated"]
    duration = (
        d["Administrative_Duration"]
        + d["Informational_Duration"]
        + d["ProductRelated_Duration"]
    )
    d["TotalPages"] = pages
    d["TotalDuration"] = duration
    d["AvgTimePerPage"] = duration / pages.replace(0, np.nan)
    d["ProductShare"] = d["ProductRelated"] / pages.replace(0, np.nan)
    d["ExitMinusBounce"] = d["ExitRates"] - d["BounceRates"]
    d["HasPageValue"] = (d["PageValues"] > 0).astype(int).astype(str)
    return d


__main__.add_features = add_features


class ModelPredictor:
    def __init__(self, model_path: Path):
        self.model_path = model_path
        self.artifact = None
        self.load_error: Optional[str] = None
        self.load()

    def load(self):
        try:
            self.artifact = joblib.load(self.model_path)
        except Exception as exc:
            self.load_error = str(exc)
            self.artifact = None

    @property
    def is_available(self):
        return self.artifact is not None

    def predict(self, sessions: list[dict]):
        if not self.is_available:
            raise RuntimeError("The trained model is unavailable")
        frame = pd.DataFrame(sessions)
        frame = frame[FEATURE_COLUMNS].copy()
        for column in ["Month", "VisitorType", "Weekend"]:
            frame[column] = frame[column].astype(str)
        pipeline = self.artifact["pipeline"]
        if hasattr(pipeline, "predict_proba"):
            scores = pipeline.predict_proba(frame)[:, 1]
        else:
            scores = pipeline.decision_function(frame)
            if np.ndim(scores) == 2:
                scores = scores[:, 1]
        threshold = float(self.artifact["threshold"])
        predictions = (scores >= threshold).astype(int)
        return [
            {
                "prediction": int(prediction),
                "prediction_label": "Purchase" if prediction else "No Purchase",
                "purchase_probability": float(score),
            }
            for prediction, score in zip(predictions, scores)
        ]
