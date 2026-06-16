import threading
import time

from firebase_admin import firestore
from configs.config import CURRENT_FIREBASE_UPDATE_INTERVAL

running = False
heartbeat_thread = None


def update_loop(device_id):

    global running

    db = firestore.client()

    while running:

        try:

            db.collection("devices").document(device_id).set(
                {
                    "last-Update": firestore.SERVER_TIMESTAMP
                },
                merge=True
            )

            print("Current Status sent")

        except Exception as e:

            print("Current Status Error:", e)

        time.sleep(CURRENT_FIREBASE_UPDATE_INTERVAL)


def start_system_status_update(device_id):

    global running
    global heartbeat_thread

    if running:
        return

    running = True

    heartbeat_thread = threading.Thread(
        target=update_loop,
        args=(device_id,),
        daemon=True
    )

    heartbeat_thread.start()

    print("Heartbeat Started")


def stop_system_status_update():

    global running

    running = False

    print("Heartbeat Stopped")