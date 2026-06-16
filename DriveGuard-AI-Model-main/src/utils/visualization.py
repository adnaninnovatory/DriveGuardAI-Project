import cv2

def get_face_box(points, w, h):
    xs = [p[0] for p in points]
    ys = [p[1] for p in points]

    x1 = max(0, min(xs))
    y1 = max(0, min(ys))
    x2 = min(w, max(xs))
    y2 = min(h, max(ys))

    return (x1, y1, x2, y2)

def draw_face(frame, box ):
    try:
        if box is None:
            return

        x1, y1, x2, y2 = box

        cv2.rectangle(frame, (x1, y1), (x2, y2), (255, 0, 0), 2)
    except:
        print("Something Wrong with Draw Face function in visualization")
        #pass

def draw_eyes(frame, left_box, right_box):
    if left_box is None or right_box is None:
        return

    lx1, ly1, lx2, ly2 = left_box
    rx1, ry1, rx2, ry2 = right_box

    cv2.rectangle(frame, (lx1, ly1), (lx2, ly2), (0, 255, 0), 2)
    cv2.rectangle(frame, (rx1, ry1), (rx2, ry2), (0, 255, 0), 2)


def draw_eye_status(frame, left_box, right_box, left_label, right_label):
    if left_box is None or right_box is None:
        return

    lx1, ly1, _, _ = left_box
    rx1, ry1, _, _ = right_box

    left_color = (0, 255, 0) if left_label == "open" else (0, 0, 255)
    right_color = (0, 255, 0) if right_label == "open" else (0, 0, 255)

    cv2.putText(frame, f"L:{left_label}",
                (lx1, ly1 - 10),
                cv2.FONT_HERSHEY_SIMPLEX, 0.5, left_color, 1)

    cv2.putText(frame, f"R:{right_label}",
                (rx1, ry1 - 10),
                cv2.FONT_HERSHEY_SIMPLEX, 0.5, right_color, 1)