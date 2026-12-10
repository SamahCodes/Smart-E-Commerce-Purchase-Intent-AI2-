# 🛒 Smart E-Commerce Purchase Intent & Conversion Predictor

**An End-to-End Full-Stack Machine Learning Application for Predicting Online Shopping Purchase Intent.**

\<p align="center">   A machine learning-powered web application that analyzes online shopping session behavior, predicts purchase likelihood, and provides meaningful insights through an interactive dashboard. \</p>
---
## 📌 Video Link 
https://drive.google.com/file/d/1NdmX--qO9g6asrAo_yn29D8gzd04k-oB/view?usp=sharing
---

## 📌 Overview

In the e-commerce industry, attracting website visitors does not always lead to successful purchases. Many users browse products, explore different pages, and spend time on a website without completing a transaction.

**Smart E-Commerce Purchase Intent & Conversion Predictor** addresses this challenge by applying Machine Learning techniques to online shopping session data to predict whether a browsing session is likely to result in a purchase.

The project goes beyond model development by integrating the trained machine learning pipeline into a complete web application. Users can explore shopping behavior analytics, submit session information, and receive purchase predictions through an interactive interface.

The solution combines **Data Analysis, Feature Engineering, Machine Learning, Backend Development, and Frontend Development** into one integrated system.

---

## 🎯 Project Objectives

- Analyze online shopping session behavior and identify meaningful patterns.
- Prepare and transform raw session data for machine learning.
- Engineer additional features to improve behavioral representation.
- Compare multiple machine learning algorithms.
- Select the most suitable model using appropriate evaluation metrics.
- Integrate the trained model into a FastAPI backend.
- Develop an interactive React frontend for predictions and analytics.
- Provide an end-to-end workflow connecting user input to machine learning predictions.

---

## 📊 Dataset

The project uses the **Online Shoppers Purchasing Intention Dataset**.

The dataset contains information about visitors' browsing sessions and their interactions with an e-commerce website.

**Target Variable:**

- `Revenue`: Indicates whether the browsing session resulted in a purchase.

**Input Features:**

The dataset includes 17 input features covering different aspects of user behavior:

| Category          | Features                                                                    |
| ----------------- | --------------------------------------------------------------------------- |
| Page Activity     | Administrative, Informational, ProductRelated                               |
| Page Duration     | Administrative_Duration, Informational_Duration, ProductRelated_Duration    |
| Browsing Behavior | BounceRates, ExitRates, PageValues, SpecialDay                              |
| Session Context   | Month, OperatingSystems, Browser, Region, TrafficType, VisitorType, Weekend |

---

## ⚙️ Data Preparation & Feature Engineering

Several data preparation steps were considered to make the dataset suitable for machine learning.

### Data Preprocessing

- Handling missing values.
- Preparing numerical and categorical features.
- Applying transformations to skewed numerical features.
- Scaling numerical data.
- Encoding categorical variables using One-Hot Encoding.
- Addressing class imbalance during model training.

### Feature Engineering

Additional features were created to capture more meaningful relationships within shopping sessions:

| Engineered Feature | Description                                       |
| ------------------ | ------------------------------------------------- |
| `TotalPages`       | Total number of pages visited during the session. |
| `TotalDuration`    | Total browsing duration across page categories.   |
| `AvgTimePerPage`   | Average time spent per visited page.              |
| `ProductShare`     | Proportion of product-related pages.              |
| `ExitMinusBounce`  | Difference between exit rate and bounce rate.     |
| `HasPageValue`     | Indicates whether the session has a page value.   |

These engineered features provide additional behavioral information that can help the model identify patterns associated with purchase intent.

---

## 🤖 Machine Learning Approach

Five machine learning algorithms were evaluated during the model development process:

1. Logistic Regression
2. K-Nearest Neighbors (KNN)
3. Support Vector Machine (SVM)
4. Decision Tree
5. Random Forest

### Final Model: Random Forest

After comparing the evaluated algorithms, **Random Forest** was selected as the final model and integrated into the application.

The main selection criterion was its strongest **PR-AUC performance** among the evaluated models.

PR-AUC (Precision-Recall Area Under the Curve) is particularly relevant to this project because the dataset contains imbalanced classes. It provides insight into the trade-off between Precision and Recall, with particular attention to the positive class — purchase sessions.

### Model Evaluation

The project considers multiple evaluation metrics:

- Precision
- Recall
- F1-Score
- PR-AUC
- ROC-AUC
- Accuracy

A classification threshold is also used to convert the model's predicted probability into a final Purchase or No Purchase classification.

---

## 🏗️ System Architecture

The application follows a frontend-backend architecture where the React frontend communicates with a Python FastAPI backend, which uses the saved machine learning pipeline to generate predictions.

### Technology Stack

| Layer               | Technologies             |
| ------------------- | ------------------------ |
| Frontend            | React, TypeScript, Vite  |
| API Communication   | Axios                    |
| Backend             | Python, FastAPI, Uvicorn |
| Data Validation     | Pydantic                 |
| Data Processing     | Pandas, NumPy            |
| Machine Learning    | Scikit-learn             |
| Model Serialization | Joblib                   |

### High-Level Architecture

```text
             USER
               |
               v
      REACT FRONTEND
       TypeScript + Vite
               |
               v
          AXIOS API
               |
               v
        FASTAPI BACKEND
               |
               v
       PYDANTIC VALIDATION
               |
               v
       INPUT PREPARATION
               |
               v
      SAVED ML PIPELINE
         RANDOM FOREST
               |
               v
       PREDICTION RESULT
       + PROBABILITY
               |
               v
        JSON RESPONSE
               |
               v
       REACT INTERFACE
```

---

## 🔄 How the Prediction System Works

The prediction process follows these steps:

1. **User Input:** The user enters the required shopping session features through the React interface.
2. **API Request:** Axios sends the session data to the FastAPI backend.
3. **Data Validation:** Pydantic validates the incoming request.
4. **Input Preparation:** The backend prepares the input data and ensures the expected feature structure and order.
5. **Model Inference:** The saved Random Forest pipeline generates a purchase probability.
6. **Classification:** The selected threshold is applied to determine the final prediction.
7. **API Response:** FastAPI returns the prediction and related information as structured JSON.
8. **Result Display:** React displays the prediction to the user.

### Probability vs. Classification

The system distinguishes between two outputs:

- **Prediction Probability:** The probability score generated by the model.
- **Final Classification:** The Purchase or No Purchase result determined using the selected classification threshold.

---

## 📈 Application Capabilities

The web application provides four main areas:

### 1. Overview

Provides a high-level summary of the shopping dataset and its key statistics.

### 2. Data Insights

Presents descriptive insights into shopping session behavior and visitor patterns.

### 3. Purchase Prediction

Allows users to enter session features and receive a machine learning-based purchase prediction.

### 4. Model Performance

Displays model evaluation metrics to provide insight into the selected model's performance.

---

## 🔌 Backend API Endpoints

The FastAPI backend provides the following endpoints:

| Method | Endpoint                              | Description                                         |
| ------ | ------------------------------------- | --------------------------------------------------- |
| GET    | `/api/health`                         | Checks backend availability.                        |
| POST   | `/api/predict`                        | Predicts the purchase outcome for a single session. |
| POST   | `/api/predict/batch`                  | Generates predictions for multiple sessions.        |
| GET    | `/api/analytics/overview`             | Returns general dataset statistics.                 |
| GET    | `/api/analytics/revenue-distribution` | Returns purchase and non-purchase distribution.     |
| GET    | `/api/analytics/visitor-insights`     | Returns visitor-related insights.                   |
| GET    | `/api/model/performance`              | Returns model evaluation information.               |

---

## 📂 Project Structure

The project is organized into separate frontend and backend applications.

```text
Smart-E-Commerce-Purchase-Intent-Predictor/
│
├── frontend/
│   └── src/
│       ├── App.tsx
│       ├── api.ts
│       └── types.ts
│
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── schemas.py
│   │   ├── predictor.py
│   │   └── services/
│   │       └── analytics_service.py
│   │
│   └── export_model.py
│
├── online_shoppers_intention.csv
│
└── README.md
```

*Note: This is a high-level representation of the main project files. Additional components, configuration files, and dependencies may exist in the actual repository.*

---

## 🚀 Running the Project Locally

The application consists of two parts: the FastAPI backend and the React frontend. Both should be running during local development.

### Prerequisites

- Python
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd <YOUR_PROJECT_FOLDER>
```

### 2. Start the Backend

Navigate to the backend directory:

```bash
cd backend
```

Create and activate a virtual environment:

```bash
python -m venv venv
```

On Windows:

```bash
venv\Scripts\activate
```

Install the backend dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
uvicorn app.main:app --reload
```

The backend will be available at:

```text
http://127.0.0.1:8000
```

FastAPI interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Start the Frontend

Open a new terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal, usually:

```text
http://localhost:5173
```

**Important:** Make sure the backend is running and the saved model artifact and required dataset are available in their expected locations before starting the application.

---

## 💡 Key Project Strengths

- **End-to-End Integration:** Combines machine learning with a complete frontend and backend application.
- **Multiple Model Evaluation:** Compares five machine learning algorithms before selecting the final model.
- **Behavioral Feature Engineering:** Creates additional features to represent shopping session behavior.
- **Imbalanced Classification Awareness:** Considers class imbalance and uses PR-AUC as an important model selection metric.
- **Reusable ML Pipeline:** Exports and reuses the trained pipeline instead of retraining the model for every prediction request.
- **Structured Backend Architecture:** Separates API handling, data validation, prediction logic, and analytics services.
- **Interactive User Experience:** Makes machine learning predictions and dataset insights accessible through a web interface.

---

## 🔮 Future Improvements

Potential directions for extending the project include:

- Integrating with live e-commerce platforms.
- Supporting real-time session data collection.
- Expanding model experimentation and optimization.
- Providing personalized insights for different customer segments.
- Developing additional monitoring and model-drift capabilities.
- Exploring integrations that support data-driven marketing decisions.

---

## 👥 Team

**AI2 Project Team**

Developed as an academic project combining Machine Learning, Data Analysis, Backend Development, and Frontend Development.

---

## 📌 Project Scope

This project demonstrates a machine learning-based purchase intent prediction workflow using the provided online shopping dataset.

The current application accepts session information and returns predictions through its web interface. Its analytics capabilities provide descriptive insights based on the dataset.

It is not currently a live e-commerce integration and does not automatically execute marketing campaigns or customer interventions.

---

## 🙏 Acknowledgment

Thanks to everyone who contributed to the development, experimentation, and implementation of this project.
thanks to Dr.Sara el-metwally.
thanks to eng.Liqaa Hani
and finally thanks to us Samah & Sahar and Sahar
**Smart E-Commerce Purchase Intent & Conversion Predictor**

*Turning Online Shopping Behavior into Predictive Insights.*
