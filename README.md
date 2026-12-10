# Smart E-Commerce Purchase Intent & Conversion Predictor

Full-stack implementation of the provided Online Shoppers Purchase Prediction project.

## Technology

- React, TypeScript, Vite, Recharts
- FastAPI, Pydantic, Uvicorn
- Scikit-learn, Pandas, NumPy, Joblib
- Existing saved ML pipeline and selected model

## Project structure

- `backend/app/main.py` - API application and routes
- `backend/app/predictor.py` - saved model loading and inference
- `backend/app/services/analytics_service.py` - real CSV analytics
- `frontend/src` - React pages and API integration
- `best_online_shoppers_model.joblib` - existing trained pipeline
- `online_shoppers_intention.csv` - source dataset

## Run the backend

```powershell
cd "D:\Ai Project\backend"
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

API documentation: `http://127.0.0.1:8000/docs`

## Run the frontend

```powershell
cd "D:\Ai Project\frontend"
npm.cmd install
npm.cmd run dev
```

Open `http://127.0.0.1:5173`.

## API endpoints

- `GET /api/health`
- `POST /api/predict`
- `POST /api/predict/batch`
- `GET /api/analytics/overview`
- `GET /api/analytics/revenue-distribution`
- `GET /api/analytics/visitor-insights`
- `GET /api/model/performance`

## ML integration

The backend loads the saved pipeline once. It accepts raw sessions in the 17 notebook input features, applies the saved pipeline's feature engineering, preprocessing, under-sampling pipeline, and trained classifier, and applies the saved notebook threshold. Feature order is fixed in `predictor.py`.
