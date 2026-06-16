import cv2
import numpy as np

def crop_eye(frame, eye_points):
    try:
        eye_points = np.array(eye_points)

        x, y, w, h = cv2.boundingRect(eye_points)

        cx = x + w // 2
        cy = y + h // 2

        size = int(max(w, h) * 1.85)

        x1 = int(cx - size // 2)
        y1 = int(cy - size // 2)
        x2 = int(cx + size // 2)
        y2 = int(cy + size // 2)

        #frame.shape usually gives (height, width, channels) of the frame
        # so frame.shape[:2] takes only (height, width)
        h_frame, w_frame = frame.shape[:2]

        x1 = max(0, x1)
        y1 = max(0, y1)
        x2 = min(w_frame, x2)
        y2 = min(h_frame, y2)

        eye_crop = frame[y1:y2, x1:x2]
        
        if eye_crop is None or eye_crop.size == 0:
            return None, None
        
        return eye_crop, (x1, y1, x2, y2)
    
    except Exception as e:
        print("Error" , e)
        return None, None
