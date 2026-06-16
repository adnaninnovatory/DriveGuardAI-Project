FRAME_THRESHOLD = 10  # threshold to measure eye closed counter

YOLO_SKIP = 5  #means yolo gonna work after every 5 frames
MAX_PENDING_ALERTS = 30   #how many alerts can be stored in pending_alert.json file

FIREBASE_ALERT_COOLDOWN = 5   # means if one alert is sent after 60 sec next alert gonna be sent 
CURRENT_FIREBASE_UPDATE_INTERVAL = 5   # means that after 5 sec the system gonna send the timestamp to shw the online status

ALARM_SOUND = "assets/sounds/alarm.mp3"
CRITICAL_SOUND = "assets/sounds/fahhhhh.mp3"

MODEL_PATH = "models/cnn/cnn_eye_model_mrl.keras"
YOLO_PATH = "models/yolo/yolo26n.pt"

PENDING_ALERT_FILE = "data/json/pending_alert.json"
DEVICE_FILE = "data/json/device_config.json"
MODEL_DATA_FILE = "data/json/model_config(mrl).json"

LEFT_EYE = [33, 160, 158, 133, 153, 144]
RIGHT_EYE = [362, 385, 387, 263, 373, 380]
