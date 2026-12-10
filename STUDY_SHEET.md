# Smart E-Commerce Full-Stack Study Sheet

## 1. Project in one sentence

The React frontend collects a shopping session, sends it to FastAPI, FastAPI passes it to a saved scikit-learn pipeline, and the pipeline returns purchase intent plus a probability.

## 2. Main technologies

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | React, TypeScript, Vite | Pages, navigation, forms, charts, loading/error states |
| HTTP client | Axios | Sends JSON requests to `/api` |
| Backend | FastAPI, Pydantic | Validates input, routes requests, calls services and model |
| Server | Uvicorn | Runs the Python FastAPI application |
| Machine learning | Pandas, NumPy, scikit-learn, Joblib | Data transformation and prediction |
| Dataset | `online_shoppers_intention.csv` | Analytics and model training/export |

## 3. How a session moves through the application

```text
React prediction page
        |
        | 1. User fills the form
        v
SessionFeatures object in React
        |
        | 2. predictSession(session)
        | 3. Axios POST /api/predict
        v
Vite proxy forwards /api to http://127.0.0.1:8000
        |
        | 4. FastAPI route receives JSON
        v
Pydantic SessionFeatures validates types and ranges
        |
        | 5. predictor.predict([...]) receives a dictionary
        v
Pandas DataFrame is created
        |
        | 6. Saved pipeline receives raw 17 columns
        v
Feature engineering: TotalPages, TotalDuration,
AvgTimePerPage, ProductShare, ExitMinusBounce,
HasPageValue
        |
        | 7. Imputation, log transforms, scaling,
        |    one-hot encoding, under-sampling, and classifier
        v
Purchase probability is calculated
        |
        | 8. Compare probability with saved threshold
        v
Prediction = 1 if probability >= threshold
Prediction = 0 otherwise
        |
        | 9. FastAPI returns JSON
        v
React stores and displays the result
```

## 4. Frontend structure

### Entry point

`frontend/src/main.tsx`

- Imports React.
- Imports `App`.
- Imports the global CSS.
- Mounts the application into `<div id="root">`.

### Main application

`frontend/src/App.tsx`

Contains:

- Sidebar navigation.
- Four pages:
  - Overview
  - Data Insights
  - Purchase Prediction
  - Model Performance
- Page state.
- Prediction form state.
- Loading and error UI.
- Recharts visualizations.

The navigation does not send network requests by itself. The page component mounted for that navigation calls API functions from `frontend/src/api.ts`.

### API client

`frontend/src/api.ts`

Axios sends requests to relative `/api` URLs:

```typescript
const api = axios.create({ baseURL: "/api" });
```

Examples:

```typescript
api.post("/predict", session)
api.get("/analytics/overview")
api.get("/model/performance")
```

During development, Vite redirects `/api/*` to FastAPI.

### TypeScript types

`frontend/src/types.ts`

Defines frontend versions of:

- `SessionFeatures`
- `PredictionResult`
- `Overview`

These interfaces document the JSON shape but do not perform runtime validation. FastAPI/Pydantic performs backend validation.

## 5. Frontend proxy connection

`frontend/vite.config.ts`

```text
Browser: http://127.0.0.1:5173/api/health
                 |
                 | Vite proxy
                 v
Backend: http://127.0.0.1:8000/api/health
```

The proxy avoids manually using the backend URL in every frontend service call.

## 6. Prediction form

The form starts with a default `SessionFeatures` object in `App.tsx`.

The 17 raw model inputs are:

### Numerical inputs

1. Administrative
2. Administrative_Duration
3. Informational
4. Informational_Duration
5. ProductRelated
6. ProductRelated_Duration
7. BounceRates
8. ExitRates
9. PageValues
10. SpecialDay

### Categorical inputs

11. Month
12. OperatingSystems
13. Browser
14. Region
15. TrafficType
16. VisitorType
17. Weekend

The submit handler:

1. Calls `preventDefault()`.
2. Sets loading state.
3. Clears the previous error.
4. Calls `predictSession(session)`.
5. Axios performs the POST.
6. The result is stored in React state.
7. The result panel displays label, probability, model name, and threshold.

Example JSON sent by the frontend:

```json
{
  "Administrative": 2,
  "Administrative_Duration": 120,
  "Informational": 1,
  "Informational_Duration": 60,
  "ProductRelated": 20,
  "ProductRelated_Duration": 900,
  "BounceRates": 0.02,
  "ExitRates": 0.04,
  "PageValues": 10,
  "SpecialDay": 0,
  "Month": "May",
  "OperatingSystems": 2,
  "Browser": 2,
  "Region": 1,
  "TrafficType": 2,
  "VisitorType": "Returning_Visitor",
  "Weekend": false
}
```

## 7. Backend structure

```text
backend/
  app/
    main.py
    schemas.py
    predictor.py
    services/
      analytics_service.py
  export_model.py
  requirements.txt
```

### `main.py`

The main FastAPI application:

- Creates the app.
- Configures CORS.
- Loads the model once at startup.
- Loads dataset analytics once at startup.
- Defines API routes.
- Calculates model performance from the held-out dataset split.

The backend currently allows the frontend origins:

- `http://localhost:5173`
- `http://127.0.0.1:5173`

### `schemas.py`

Pydantic defines:

- `SessionFeatures`
- `BatchPredictionRequest`
- `PredictionResponse`

Pydantic checks JSON structure and values. For example:

- page counts cannot be negative;
- BounceRates and ExitRates must be between 0 and 1;
- SpecialDay must be between 0 and 1;
- input fields must have the correct type.

Invalid JSON or values cause FastAPI to return HTTP 422 validation errors.

### `predictor.py`

`ModelPredictor`:

1. Receives the model file path.
2. Loads it once.
3. Stores loading errors.
4. Converts incoming session dictionaries into a DataFrame.
5. Forces the exact feature-column order.
6. Converts categorical columns to strings.
7. Calls `pipeline.predict_proba(...)`.
8. Compares the positive-class probability with the threshold.
9. Returns purchase label and probability.

The feature order is explicitly fixed by `FEATURE_COLUMNS`. This prevents Python dictionaries or frontend field order from changing the model inputs.

### `analytics_service.py`

Reads `online_shoppers_intention.csv` and provides:

- total sessions;
- purchase/non-purchase counts;
- purchase rate;
- average PageValues;
- average ProductRelated pages;
- visitor counts;
- revenue distribution;
- visitor conversion statistics.

These values are calculated from real CSV data, not hardcoded frontend mock data.

## 8. API endpoints

| Method | URL | Purpose |
|---|---|---|
| GET | `/api/health` | Model and backend status |
| POST | `/api/predict` | Predict one shopping session |
| POST | `/api/predict/batch` | Predict multiple sessions |
| GET | `/api/analytics/overview` | Dashboard totals and summary |
| GET | `/api/analytics/revenue-distribution` | Purchase vs no-purchase counts |
| GET | `/api/analytics/visitor-insights` | Visitor conversion by visitor type |
| GET | `/api/model/performance` | Metrics from the held-out test split |

### Health response

```json
{
  "status": "healthy",
  "model_available": true,
  "model_name": "Random Forest"
}
```

### Prediction response

```json
{
  "prediction": 1,
  "prediction_label": "Purchase",
  "purchase_probability": 0.820372,
  "model_name": "Random Forest",
  "threshold": 0.745518
}
```

Meaning:

- `prediction = 1`: purchase predicted.
- `prediction = 0`: no purchase predicted.
- `purchase_probability`: model probability that Revenue is true.
- `threshold`: cutoff used to convert probability into a class.

## 9. How the model pipeline works

The saved pipeline is in `best_online_shoppers_model.joblib`.

It contains preprocessing and the classifier together.

### Feature engineering

The pipeline creates:

| Engineered feature | Formula |
|---|---|
| TotalPages | Administrative + Informational + ProductRelated |
| TotalDuration | Sum of the three page durations |
| AvgTimePerPage | TotalDuration / TotalPages |
| ProductShare | ProductRelated / TotalPages |
| ExitMinusBounce | ExitRates - BounceRates |
| HasPageValue | 1 when PageValues > 0, otherwise 0 |

### Preprocessing

- Median imputation for logged numerical features.
- Log1p transform for skewed features.
- Standard scaling for numerical features.
- Median/most-frequent imputation as configured.
- One-hot encoding for categorical features.
- Unknown categories are ignored by the encoder.

### Training/export process

`backend/export_model.py` reproduces the notebook's model search:

- Logistic Regression
- K-Nearest Neighbors
- Support Vector Machine
- Decision Tree
- Random Forest

It uses:

- a fixed random state;
- stratified train/test split;
- stratified cross-validation;
- average precision as the tuning score;
- a final threshold selected using the precision-recall curve.

The current exported artifact selected Random Forest.

## 10. Important ML behavior

The backend does not retrain for every request.

The model is loaded once when FastAPI starts.

The prediction endpoint does not use a hardcoded purchase result.

The probability comes from `predict_proba`.

The final label is computed from the saved threshold:

```python
prediction = int(probability >= threshold)
```

If the model file is missing or cannot be loaded, `/api/health` reports degraded and prediction endpoints return HTTP 503.

## 11. Dashboard analytics flow

When `OverviewPage` mounts:

```text
getOverview()
getRevenueDistribution()
        |
        | Axios GET requests
        v
/api/analytics/overview
/api/analytics/revenue-distribution
        |
        v
AnalyticsService reads the CSV
        |
        v
JSON is returned
        |
        v
React updates state
        |
        v
Recharts draws cards and charts
```

## 12. Data Insights flow

`InsightsPage` calls:

- `/api/analytics/visitor-insights`
- `/api/analytics/revenue-distribution`

It converts purchase rates to percentages before displaying them and passes them into Recharts.

## 13. Model Performance flow

`PerformancePage` calls:

```text
GET /api/model/performance
```

FastAPI:

1. Reads the dataset.
2. Recreates the notebook's stratified test split.
3. Runs the saved pipeline on the test data.
4. Computes:
   - PR-AUC
   - ROC-AUC
   - Accuracy
   - Precision
   - Recall
   - F1

The frontend converts values such as `0.8901` into a displayed percentage of `89.01%`.

## 14. Error handling

### Frontend

- displays `Loading…` while requests run;
- displays an error card when analytics or prediction fails;
- disables the prediction button while loading.

### Backend

- Pydantic returns 422 for invalid request values.
- FastAPI returns 503 if the model is unavailable.
- CORS allows the configured React development origins.

## 15. How to run it

Terminal 1:

```powershell
cd "D:\Ai Project\backend"
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Terminal 2:

```powershell
cd "D:\Ai Project\frontend"
npm.cmd install
npm.cmd run dev
```

Open:

- Application: `http://127.0.0.1:5173`
- API docs: `http://127.0.0.1:8000/docs`
- Health: `http://127.0.0.1:8000/api/health`

## 16. Short memory model

Use this mental model for revision:

```text
React form
  -> TypeScript object
  -> Axios JSON POST
  -> Vite proxy
  -> FastAPI route
  -> Pydantic validation
  -> pandas DataFrame
  -> saved ML pipeline
  -> probability and threshold
  -> prediction JSON
  -> React state
  -> visual result
```
