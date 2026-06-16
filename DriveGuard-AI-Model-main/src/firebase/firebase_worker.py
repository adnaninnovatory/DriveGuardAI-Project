import queue
#import time

from src.alerts.alert_queue import firebase_queue
from src.alerts.firebase_alert import send_drowsy_alert , send_pending_alerts
from src.utils.internet_check import is_internet_available


running = True


def firebase_worker():

    while running:

        try:

            device_id = firebase_queue.get(timeout=1)

            try:

                send_drowsy_alert(device_id)

            except Exception as e:

                print("Worker send error:", e)
            finally:
                firebase_queue.task_done()

        except queue.Empty:
            pass

        if is_internet_available():

            try:

                send_pending_alerts()

            except Exception as e:

                print("Pending sync error:", e)
