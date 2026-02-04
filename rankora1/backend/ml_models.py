import pandas as pd
import numpy as np
import math
from sklearn.ensemble import RandomForestRegressor, AdaBoostRegressor
from sklearn.linear_model import LinearRegression
from sklearn.preprocessing import PolynomialFeatures, LabelEncoder, StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, r2_score, mean_absolute_error
from pymongo import MongoClient
import joblib
from pathlib import Path
import logging

# =========================
# CONFIGURATION
# =========================
logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)

MONGODB_URI = "mongodb+srv://Jaheerunnisa:Neha%40123@rankora1.oxg2tpa.mongodb.net/rankora_db?retryWrites=true&w=majority&tls=true"
DB_NAME = "rankora_db"
COLLECTION_NAME = "cutoff_data"

ROOT_DIR = Path(__file__).parent
MODELS_DIR = ROOT_DIR / 'models'
MODELS_DIR.mkdir(exist_ok=True)

# =========================
# MODEL CLASS
# =========================
class RankPredictionModels:
    def __init__(self):
        self.rf_model = None
        self.lr_model = None
        self.poly_model = None
        self.adaboost_model = None
        self.poly_features = None
        self.scaler = StandardScaler()
        self.label_encoders = {}
        self.feature_columns = []
        self.metrics = {}

    # ------------------ Load data from MongoDB ------------------
    def load_data_from_mongodb(self):
        try:
            logger.info("Connecting to MongoDB Atlas...")
            try:
                client = MongoClient(MONGODB_URI)
                logger.info("MongoDB connection successful.")
                db = client[DB_NAME]
                collection = db[COLLECTION_NAME]
                data = list(collection.find({}))
                df = pd.DataFrame(data)
                logger.info(f"Data fetched successfully. Shape: {df.shape}")
                client.close()
            except Exception as e:
                logger.error(f"Error fetching data from MongoDB: {e}")
                logger.warning("Falling back to local Excel data due to MongoDB error.")
                try:
                    return self.load_data_from_excel()
                except Exception:
                    raise
            # If collection is empty, fall back to local Excel file
            if df.empty:
                logger.warning("MongoDB collection empty; falling back to local Excel data if available.")
                return self.load_data_from_excel()
            return df
        except Exception as e:
            logger.error(f"Error fetching data from MongoDB: {e}")
            logger.warning("Falling back to local Excel data due to MongoDB error.")
            try:
                return self.load_data_from_excel()
            except Exception:
                raise

    def load_data_from_excel(self):
        try:
            excel_path = ROOT_DIR / 'data.xlsx'
            if not excel_path.exists():
                raise FileNotFoundError(f"Excel file not found at {excel_path}")
            logger.info(f"Loading data from Excel: {excel_path}")
            logger.info(f"Excel file exists: {excel_path.exists()}")
            # read all sheets if multiple; concatenate
            try:
                xls = pd.read_excel(excel_path, sheet_name=None)
                logger.info(f"Excel sheet names: {list(xls.keys()) if isinstance(xls, dict) else 'Single sheet'}")
            except Exception as e:
                logger.error(f"Error reading excel file: {e}")
                raise
            if isinstance(xls, dict):
                dfs = []
                for name, sheet in xls.items():
                    if isinstance(sheet, pd.DataFrame):
                        dfs.append(sheet)
                if not dfs:
                    raise ValueError("No usable sheets found in Excel file")
                df = pd.concat(dfs, ignore_index=True)
            else:
                df = xls
            logger.info(f"Excel data loaded. Shape: {df.shape if hasattr(df, 'shape') else 'No shape'}")
            return df
        except Exception as e:
            logger.error(f"Failed to load Excel data: {e}")
            raise

    # ------------------ Preprocess ------------------
    def preprocess_data(self, df):
        df.columns = df.columns.str.strip().str.lower().str.replace(' ', '_')
        df = df.dropna(subset=['last_rank'])
        df['last_rank'] = pd.to_numeric(df['last_rank'], errors='coerce')
        df = df.dropna(subset=['last_rank'])

        categorical_cols = ['category', 'gender', 'branch', 'region']
        for col in categorical_cols:
            if col in df.columns:
                le = LabelEncoder()
                df[f'{col}_encoded'] = le.fit_transform(df[col].fillna('Unknown'))
                self.label_encoders[col] = le

        feature_cols = [f'{col}_encoded' for col in categorical_cols if col in df.columns]
        if 'year' in df.columns:
            df['year'] = pd.to_numeric(df['year'], errors='coerce').fillna(2024)
            feature_cols.append('year')

        self.feature_columns = feature_cols
        X = df[feature_cols]
        y = df['last_rank']

        logger.info(f"Feature columns: {feature_cols}")
        return X, y

    # ------------------ Train ------------------
    def train_models(self):
        df = self.load_data_from_mongodb()
        X, y = self.preprocess_data(df)

        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
        X_train_scaled = self.scaler.fit_transform(X_train)
        X_test_scaled = self.scaler.transform(X_test)

        self.rf_model = RandomForestRegressor(n_estimators=100, max_depth=15, random_state=42, n_jobs=-1)
        self.rf_model.fit(X_train_scaled, y_train)
        rf_pred = self.rf_model.predict(X_test_scaled)
        self.metrics['random_forest'] = self.evaluate(y_test, rf_pred)

        self.lr_model = LinearRegression()
        self.lr_model.fit(X_train_scaled, y_train)
        lr_pred = self.lr_model.predict(X_test_scaled)
        self.metrics['linear_regression'] = self.evaluate(y_test, lr_pred)

        self.poly_features = PolynomialFeatures(degree=2, include_bias=False)
        X_train_poly = self.poly_features.fit_transform(X_train_scaled)
        X_test_poly = self.poly_features.transform(X_test_scaled)
        self.poly_model = LinearRegression()
        self.poly_model.fit(X_train_poly, y_train)
        poly_pred = self.poly_model.predict(X_test_poly)
        self.metrics['polynomial_regression'] = self.evaluate(y_test, poly_pred)

        self.adaboost_model = AdaBoostRegressor(n_estimators=100, random_state=42)
        self.adaboost_model.fit(X_train_scaled, y_train)
        adaboost_pred = self.adaboost_model.predict(X_test_scaled)
        self.metrics['adaboost'] = self.evaluate(y_test, adaboost_pred)

        self.save_models()
        logger.info("✅ All models trained and saved successfully!")

    # ------------------ Evaluate ------------------
    def evaluate(self, y_true, y_pred):
        # Convert metrics to Python floats and sanitize non-finite values (NaN/Inf)
        def _safe(val):
            try:
                v = float(val)
                if math.isfinite(v):
                    return v
            except Exception:
                pass
            return None

        return {
            'mse': _safe(mean_squared_error(y_true, y_pred)),
            'rmse': _safe(np.sqrt(mean_squared_error(y_true, y_pred))),
            'mae': _safe(mean_absolute_error(y_true, y_pred)),
            'r2': _safe(r2_score(y_true, y_pred))
        }

    # ------------------ Save ------------------
    def save_models(self):
        joblib.dump(self.rf_model, MODELS_DIR / 'random_forest.pkl')
        joblib.dump(self.lr_model, MODELS_DIR / 'linear_regression.pkl')
        joblib.dump(self.poly_model, MODELS_DIR / 'polynomial_regression.pkl')
        joblib.dump(self.adaboost_model, MODELS_DIR / 'adaboost.pkl')
        joblib.dump(self.poly_features, MODELS_DIR / 'poly_features.pkl')
        joblib.dump(self.scaler, MODELS_DIR / 'scaler.pkl')
        joblib.dump(self.label_encoders, MODELS_DIR / 'label_encoders.pkl')
        joblib.dump(self.feature_columns, MODELS_DIR / 'feature_columns.pkl')
        joblib.dump(self.metrics, MODELS_DIR / 'metrics.pkl')
        logger.info("Models saved in 'models/' folder.")

    # ------------------ Load models from disk ------------------
    def load_models(self):
        try:
            self.rf_model = joblib.load(MODELS_DIR / 'random_forest.pkl')
            self.lr_model = joblib.load(MODELS_DIR / 'linear_regression.pkl')
            self.poly_model = joblib.load(MODELS_DIR / 'polynomial_regression.pkl')
            self.adaboost_model = joblib.load(MODELS_DIR / 'adaboost.pkl')
            self.poly_features = joblib.load(MODELS_DIR / 'poly_features.pkl')
            self.scaler = joblib.load(MODELS_DIR / 'scaler.pkl')
            self.label_encoders = joblib.load(MODELS_DIR / 'label_encoders.pkl')
            self.feature_columns = joblib.load(MODELS_DIR / 'feature_columns.pkl')
            self.metrics = joblib.load(MODELS_DIR / 'metrics.pkl')
            logger.info("Models loaded successfully.")
            return True
        except Exception as e:
            logger.warning(f"Could not load models: {e}. Training new models...")
            self.train_models()
            return self.load_models()

    # ------------------ Predict ------------------
    def predict(self, input_data):
        try:
            # Ensure models are loaded
            if not self.rf_model:
                self.load_models()

            df_input = pd.DataFrame([input_data])
            # Safely encode categorical fields; handle unseen labels by mapping to 'Unknown' if available
            for col, le in self.label_encoders.items():
                if col in df_input.columns:
                    raw_val = df_input[col].fillna('Unknown').iloc[0]
                    try:
                        if raw_val in list(le.classes_):
                            enc = int(le.transform([raw_val])[0])
                        elif 'Unknown' in list(le.classes_):
                            enc = int(le.transform(['Unknown'])[0])
                        else:
                            # fallback to a safe numeric value (e.g., -1) if encoder cannot map
                            enc = -1
                    except Exception:
                        enc = -1
                    df_input[f'{col}_encoded'] = [enc]
            for feat in self.feature_columns:
                if feat not in df_input.columns:
                    df_input[feat] = 0
            X = df_input[self.feature_columns]
            X_scaled = self.scaler.transform(X)
            poly_X = self.poly_features.transform(X_scaled)

            rf_pred = int(self.rf_model.predict(X_scaled)[0])
            lr_pred = int(self.lr_model.predict(X_scaled)[0])
            poly_pred = int(self.poly_model.predict(poly_X)[0])
            adaboost_pred = int(self.adaboost_model.predict(X_scaled)[0])
            ensemble_pred = int(np.mean([rf_pred, lr_pred, poly_pred, adaboost_pred]))

            return {
                'random_forest': rf_pred,
                'linear_regression': lr_pred,
                'polynomial_regression': poly_pred,
                'adaboost': adaboost_pred,
                'ensemble': ensemble_pred,
                'model_metrics': self.metrics
            }
        except Exception as e:
            logger.error(f"Prediction error: {e}")
            return {'error': str(e)}

    # ------------------ College-wise probability ------------------
    def predict_probability_trend(self, rank, category, gender, branch=None, college=None, location=None):
        try:
            logger.info(f"predict_probability_trend called with rank={rank}, category={category}, gender={gender}, branch={branch}, college={college}, location={location}")
            if not self.rf_model:
                self.load_models()

            client = MongoClient(MONGODB_URI)
            db = client[DB_NAME]

            query = {
                "category": category,
                "gender": gender.lower()
            }
            if branch:
                query["branch"] = branch
            if college:
                query["college_name"] = {"$regex": college, "$options": "i"}
            if location:
                query["region"] = {"$regex": location, "$options": "i"}

            data = list(db[COLLECTION_NAME].find(query, {"_id": 0}))
            client.close()

            # If MongoDB returned no rows, fall back to Excel data if available
            if not data:
                logger.warning("No data returned from MongoDB for query; attempting to fall back to Excel data.")
                try:
                    df_excel = self.load_data_from_excel()
                    # normalize columns similar to preprocess_data
                    df_excel.columns = df_excel.columns.str.strip().str.lower().str.replace(' ', '_')

                    # apply filters
                    df_filtered = df_excel
                    # category exact match (case-insensitive)
                    if 'category' in df_filtered.columns:
                        df_filtered = df_filtered[df_filtered['category'].astype(str).str.lower() == category.lower()]
                    # gender exact match (case-insensitive)
                    if 'gender' in df_filtered.columns:
                        df_filtered = df_filtered[df_filtered['gender'].astype(str).str.lower() == gender.lower()]
                    # branch filter
                    if branch and 'branch' in df_filtered.columns:
                        df_filtered = df_filtered[df_filtered['branch'].astype(str).str.contains(str(branch), case=False, na=False)]
                    # college filter: regex-like contains
                    if college:
                        # try college_name or college columns
                        if 'college_name' in df_filtered.columns:
                            df_filtered = df_filtered[df_filtered['college_name'].astype(str).str.contains(str(college), case=False, na=False)]
                        elif 'college' in df_filtered.columns:
                            df_filtered = df_filtered[df_filtered['college'].astype(str).str.contains(str(college), case=False, na=False)]
                    # location/region filter
                    if location:
                        if 'region' in df_filtered.columns:
                            df_filtered = df_filtered[df_filtered['region'].astype(str).str.contains(str(location), case=False, na=False)]
                        elif 'location' in df_filtered.columns:
                            df_filtered = df_filtered[df_filtered['location'].astype(str).str.contains(str(location), case=False, na=False)]

                    if df_filtered.empty:
                        return []

                    # convert filtered df to list of dicts (keys should match expected DB fields)
                    data = df_filtered.to_dict(orient='records')
                except Exception as e:
                    logger.warning(f"Excel fallback failed in predict_probability_trend: {e}")
                    return []

            df = pd.DataFrame(data)
            df = df.sort_values(['college_name', 'branch', 'year'], ascending=[True, True, False])
            df = df.groupby(['college_name', 'branch']).first().reset_index()

            results = []
            for _, row in df.iterrows():
                predicted_cutoff = self.predict({
                    'rank': rank,
                    'category': category,
                    'gender': gender,
                    'branch': row['branch'],
                    'region': row.get('region', 'Unknown'),
                    'year': row.get('year', 2025),
                    'college': row.get('college_name', 'Unknown')
                })['ensemble']
                # Sanitize predicted_cutoff and compute probability safely
                try:
                    if predicted_cutoff is None or (isinstance(predicted_cutoff, float) and not math.isfinite(predicted_cutoff)):
                        probability = 0
                    else:
                        # ensure we work with Python numeric types
                        pred_val = float(predicted_cutoff)
                        denom = max(pred_val, 1.0)
                        raw_prob = 100.0 * (pred_val - float(rank)) / denom
                        # clamp and convert to int
                        probability = int(max(0, min(100, raw_prob)))
                except Exception:
                    probability = 0

                # Helper to coerce pandas/numpy values to native Python and replace NaN/inf with None or defaults
                def _coerce(val, default=None, as_int=False):
                    try:
                        if pd.isna(val):
                            return default
                    except Exception:
                        pass
                    # numpy types
                    if isinstance(val, (np.floating, float)):
                        if not math.isfinite(float(val)):
                            return default
                        return int(val) if as_int else float(val)
                    if isinstance(val, (np.integer, int)):
                        return int(val)
                    return val if val is not None else default

                results.append({
                    'college_name': _coerce(row.get('college_name', 'Unknown')),
                    'branch': _coerce(row.get('branch', 'Unknown')),
                    'category': _coerce(row.get('category', category)),
                    'gender': _coerce(row.get('gender', gender)),
                    'region': _coerce(row.get('region', 'Unknown')),
                    'last_rank': _coerce(row.get('last_rank', 0), default=0, as_int=True),
                    'fee': _coerce(row.get('fee', 0.0), default=0.0),
                    'probability': _coerce(probability, default=0, as_int=True)
                })

            return results

        except Exception as e:
            logger.error(f"Trend prediction error: {e}")
            return []

# =========================
# GLOBAL INSTANCE
# =========================
ml_models = RankPredictionModels()
