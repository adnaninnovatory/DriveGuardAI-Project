import cv2
import threading

from configs.config import FRAME_THRESHOLD,YOLO_SKIP 
from configs.model_config import load_model_config

from src.alerts.alarm import start_alarm, stop_alarm
from src.alerts.alert_queue import firebase_queue

from models.loading.load_models import load_all_models
from src.device.device_manager import load_device

from src.detection.croping_eye_region import crop_eye
from src.detection.model_prediction import predict_image
from src.detection.yolo_phone_detection import detect_phone
from src.detection.mediapipe_face_detection import face_mesh

from src.utils.visualization import draw_face, draw_eyes, draw_eye_status,get_face_box

from src.firebase.firebase_worker import firebase_worker
from src.firebase.status_update import start_system_status_update,stop_system_status_update

#Load device to get credentials
device = load_device()
device_id = device["device_id"]

model_data = load_model_config()
prediction_threshold = model_data["threshold"]
img_size =  model_data["img_size"]
class_indices = model_data["class_indices"]

# Load models
eye_model, yolo_model = load_all_models()

cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)

frame_count = 0
eyes_closed_counter = 0

alert_triggered = False
phone_detected = False

threading.Thread(target=firebase_worker,daemon=True).start()
start_system_status_update(device_id)

while True:

    ret, frame = cap.read()
    if not ret or frame is None:
        continue
    
    frame_count +=1
    
    if frame_count % YOLO_SKIP == 0:
        phone_detected = detect_phone(frame, yolo_model)
    
    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    results= face_mesh.process(rgb)

    face_detected = False
    if not results.multi_face_landmarks:
        eyes_closed_counter = 0
        alert_triggered = False
        stop_alarm()
        
        cv2.imshow("Driver Monitoring System", frame)
        
        if cv2.waitKey(1) & 0xFF == 27:
            break
        continue

    face_detected = True
    landmarks = results.multi_face_landmarks[0].landmark
    h, w, _ = frame.shape

    points = []
    for lm in landmarks:
        x = int(lm.x * w)
        y = int(lm.y * h)
        points.append((x, y))

    LEFT_EYE = [33, 160, 158, 133, 153, 144]
    RIGHT_EYE = [362, 385, 387, 263, 373, 380]
    
    leftEye = [points[i] for i in LEFT_EYE]
    rightEye = [points[i] for i in RIGHT_EYE]
    
    face_box = get_face_box(points, w, h)
    draw_face(frame, face_box)
    
    left_crop, left_box = crop_eye(frame, leftEye)
    right_crop, right_box = crop_eye(frame, rightEye)
    
    left_result = predict_image(left_crop, eye_model , img_size , prediction_threshold)
    right_result = predict_image(right_crop, eye_model, img_size, prediction_threshold)

    if left_result is not None and right_result is not None:
        if left_result == "closed" and right_result == "closed" :
            eyes_closed_counter = min(15, eyes_closed_counter +1)
        else:
            eyes_closed_counter = max(0, eyes_closed_counter - 1)
        
        draw_eyes(frame, left_box, right_box)
        draw_eye_status(
                frame, 
                left_box,
                right_box, 
                left_result,
                right_result
                )
            
        if eyes_closed_counter >= FRAME_THRESHOLD:
            cv2.putText(frame, "DROWSY ALERT!", (50,50),
                        cv2.FONT_HERSHEY_SIMPLEX, 1, (0,0,255), 3)
            if not alert_triggered:
                alert_triggered = True
                
                start_alarm(device_id)
                firebase_queue.put(device_id)
        else:
            alert_triggered = False
            stop_alarm()

    if phone_detected and face_detected:
        cv2.putText(frame, "PHONE DETECTED!", (50,100),
                cv2.FONT_HERSHEY_SIMPLEX, 1, (0,0,255), 3)

    cv2.imshow("Driver Monitoring System", frame)

    if cv2.waitKey(1) & 0xFF == 27:
        break

stop_system_status_update()
cap.release()
cv2.destroyAllWindows()