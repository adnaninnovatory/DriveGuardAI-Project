import os
from tensorflow.keras.models import load_model # type: ignore
from ultralytics import YOLO

from configs.config import MODEL_PATH, YOLO_PATH

def load_all_models():

    required_files = [
        MODEL_PATH,
        YOLO_PATH
    ]

    # ✅ Check all required files first
    for file in required_files:
        if not os.path.exists(file):
            raise FileNotFoundError(f"Missing file: {file}")

    try:
        eye_model = load_model(MODEL_PATH)
        yolo_model = YOLO(YOLO_PATH)
        
        return eye_model, yolo_model

    except Exception as e:
        raise RuntimeError(f"Failed to load models: {e}")