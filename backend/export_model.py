from pathlib import Path
import warnings

import joblib
import numpy as np
import pandas as pd
from imblearn.pipeline import Pipeline
from imblearn.under_sampling import RandomUnderSampler
from sklearn.compose import ColumnTransformer
from sklearn.feature_selection import mutual_info_classif
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GridSearchCV, StratifiedKFold, cross_val_predict, train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import Pipeline as SkPipeline
from sklearn.preprocessing import FunctionTransformer, OneHotEncoder, StandardScaler
from sklearn.svm import SVC
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import precision_recall_curve

warnings.filterwarnings("ignore")
ROOT = Path(__file__).resolve().parents[1]
RANDOM_STATE = 42

numeric_features = [
    "Administrative", "Administrative_Duration", "Informational", "Informational_Duration",
    "ProductRelated", "ProductRelated_Duration", "BounceRates", "ExitRates", "PageValues", "SpecialDay",
]
categorical_features = [
    "Month", "VisitorType", "Weekend", "OperatingSystems", "Browser", "Region", "TrafficType",
]
log_features = [
    "Administrative", "Administrative_Duration", "Informational", "Informational_Duration",
    "ProductRelated", "ProductRelated_Duration", "PageValues",
    "TotalPages", "TotalDuration", "AvgTimePerPage",
]
linear_features = ["BounceRates", "ExitRates", "SpecialDay", "ProductShare", "ExitMinusBounce"]


def add_features(d):
    d = d.copy()
    pages = d["Administrative"] + d["Informational"] + d["ProductRelated"]
    duration = d["Administrative_Duration"] + d["Informational_Duration"] + d["ProductRelated_Duration"]
    d["TotalPages"] = pages
    d["TotalDuration"] = duration
    d["AvgTimePerPage"] = duration / pages.replace(0, np.nan)
    d["ProductShare"] = d["ProductRelated"] / pages.replace(0, np.nan)
    d["ExitMinusBounce"] = d["ExitRates"] - d["BounceRates"]
    d["HasPageValue"] = (d["PageValues"] > 0).astype(int).astype(str)
    return d


def make_pipeline(model):
    log_t = SkPipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("log1p", FunctionTransformer(np.log1p, feature_names_out="one-to-one")),
        ("scaler", StandardScaler()),
    ])
    lin_t = SkPipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler", StandardScaler()),
    ])
    cat_t = SkPipeline([
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("onehot", OneHotEncoder(handle_unknown="ignore")),
    ])
    pre = ColumnTransformer([
        ("log", log_t, log_features),
        ("lin", lin_t, linear_features),
        ("cat", cat_t, categorical_features + ["HasPageValue"]),
    ])
    return Pipeline([
        ("features", FunctionTransformer(add_features)),
        ("pre", pre),
        ("under", RandomUnderSampler(random_state=RANDOM_STATE)),
        ("clf", model),
    ])


df = pd.read_csv(ROOT / "online_shoppers_intention.csv").drop_duplicates()
df["Revenue"] = df["Revenue"].astype(int)
df[categorical_features] = df[categorical_features].astype(str)
X = df.drop(columns=["Revenue"])
y = df["Revenue"]
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.20, random_state=RANDOM_STATE, stratify=y
)
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=RANDOM_STATE)

search_space = {
    "Logistic Regression": (
        LogisticRegression(max_iter=2000, random_state=RANDOM_STATE),
        {"clf__C": [0.01, 0.1, 1]},
    ),
    "K-Nearest Neighbors": (
        KNeighborsClassifier(),
        {"clf__n_neighbors": [25, 51, 75, 101]},
    ),
    "Support Vector Machine": (
        SVC(kernel="rbf", random_state=RANDOM_STATE),
        {"clf__C": [0.1, 0.5, 1, 5], "clf__gamma": ["scale", 0.005, 0.01]},
    ),
    "Decision Tree": (
        DecisionTreeClassifier(random_state=RANDOM_STATE),
        {"clf__max_depth": [3, 4, 5, 6, 8], "clf__min_samples_leaf": [20, 40, 80]},
    ),
    "Random Forest": (
        RandomForestClassifier(n_estimators=300, random_state=RANDOM_STATE, n_jobs=-1),
        {
            "clf__max_depth": [4, 6, 8, 10],
            "clf__min_samples_leaf": [5, 10, 20],
            "clf__max_features": ["sqrt", 0.3],
        },
    ),
}

grids = {}
rows = []
for name, (model, grid) in search_space.items():
    print("Tuning", name)
    gs = GridSearchCV(make_pipeline(model), grid, cv=cv, scoring="average_precision", n_jobs=-1, refit=True)
    gs.fit(X_train, y_train)
    grids[name] = gs
    rows.append((gs.best_score_, name, gs))

best_score, best_name, best_grid = max(rows, key=lambda row: row[0])
pipeline = best_grid.best_estimator_

method = "predict_proba" if hasattr(pipeline, "predict_proba") else "decision_function"
oof = cross_val_predict(pipeline, X_train, y_train, cv=cv, method=method)
if oof.ndim == 2:
    oof = oof[:, 1]
precision, recall, thresholds = precision_recall_curve(y_train, oof)
f1_curve = 2 * precision[:-1] * recall[:-1] / (precision[:-1] + recall[:-1] + 1e-12)
threshold = float(thresholds[f1_curve.argmax()])

artifact = {"pipeline": pipeline, "threshold": threshold, "model_name": best_name}
joblib.dump(artifact, ROOT / "best_online_shoppers_model.joblib")
print("Saved", best_name, "threshold", threshold, "CV PR-AUC", best_score)
