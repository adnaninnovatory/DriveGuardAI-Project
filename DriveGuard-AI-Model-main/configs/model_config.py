import json
from configs.config import MODEL_DATA_FILE

def load_model_config():
    try:
        with open(MODEL_DATA_FILE, "r") as f:
            model_config = json.load(f)
            print("Model File Loaded")
        return model_config

    except FileNotFoundError:
        print("⚠️ Model config file not found. Using default settings.")

        return {
            "threshold": 0.52,
            "img_size": (96, 96),
            "class_indices": { "0": "awake" , "1": "sleepy" }
        }