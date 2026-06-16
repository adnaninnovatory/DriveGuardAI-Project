import cv2

PHONE_CLASS_ID = 67

def detect_phone(frame, yolo_model):

    try:

        if frame is None:
            return False

        # Run YOLO inference only for cell phone class
        results = yolo_model.predict( frame, classes=[PHONE_CLASS_ID], conf=0.4, verbose=False )

        for r in results:

            # No detections
            if r.boxes is None or len(r.boxes) == 0:
                continue

            for box in r.boxes:

                try:

                    # Confidence check
                    if box.conf[0] < 0.4:
                        continue

                    # Bounding box coordinates
                    x1, y1, x2, y2 = map(int, box.xyxy[0])

                    # Draw rectangle
                    cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 0, 255), 2 )

                    # Label
                    cv2.putText( frame, "Mobile Phone", (x1, y1 - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 255), 2 )

                    return True

                except Exception as e:
                    print("YOLO Box Error:", e)
                    continue

        return False

    except Exception as e:
        print("Something went wrong in YOLO Detection:", e)
        return False