import cv2
import numpy as np


def predict_image(eye_img , model, img_size, prediction_threshold):
    try:

        if eye_img is None or eye_img.size == 0:
            return None
        
        eye_img = cv2.resize( eye_img , (img_size[1] , img_size[0]) )
        eye_img = cv2.cvtColor( eye_img , cv2.COLOR_BGR2GRAY )

        img_array =eye_img.astype(np.float32) /255.0

        img_array = np.expand_dims(img_array, axis=-1)
        img_array = np.expand_dims(img_array, axis=0)

        prob_close = float(model.predict(img_array, verbose=0)[0][0])

        if prob_close >= prediction_threshold:
            label = "closed"   # closed
            print(prob_close)
        else:
            label = "open"  # open
            print(prob_close)


        return label

    except Exception as e:
        print("Error", e)
        return None
