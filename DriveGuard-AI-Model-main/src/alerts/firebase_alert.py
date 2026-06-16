import os
import json
import time
from datetime import datetime

from configs.config import PENDING_ALERT_FILE, MAX_PENDING_ALERTS, FIREBASE_ALERT_COOLDOWN
from src.firebase.firebase_deviceRegistration import db
from src.utils.internet_check import is_internet_available

LAST_ALERT_TIME = 0 

# LOAD PENDING ALERTS
def load_pending_alerts():
    try:
        if not os.path.exists(PENDING_ALERT_FILE):
            return []

        with open(PENDING_ALERT_FILE, "r") as f:
            return json.load(f)

    except Exception as e:
        print("Load pending alerts error:", e)
        return []

def send_pending_alerts():
    try:
        if not is_internet_available():
            return

        remaining_alerts = []

        alerts = load_pending_alerts()

        if len(alerts) == 0:
            return

        for alert in alerts:
            try:
                device_id = alert["device_id"]

                db.collection("devices") \
                .document(device_id) \
                .collection("alerts") \
                .add(alert)

                print("Pending alert synced")
            except Exception as e:
                # if still fails, put it back
                print("Pending sync failed:", e)
                remaining_alerts.append(alert)

        save_pending_alerts(remaining_alerts)
    except Exception as e:
        print("Error" , e )
        pass

# SAVE PENDING ALERTS
def save_pending_alerts(alerts):
    temp_file = PENDING_ALERT_FILE + ".tmp"
    try:

        with open(temp_file, "w") as f:
            json.dump(alerts, f, indent=4)
        
        os.replace(temp_file,PENDING_ALERT_FILE)

    except Exception as e:
        print("Save pending alerts error:", e)
        pass

# ADD ALERT TO LOCAL STORAGE
def add_pending_alert(alert_data):

    try:

        alerts = load_pending_alerts()

        # remove oldest if full
        if len(alerts) >= MAX_PENDING_ALERTS:
            alerts.pop(0)  # FIFO removal
        
        alerts.append(alert_data)

        save_pending_alerts(alerts)

    except Exception as e:
        print("Add pending alert error:", e)
        pass


def send_drowsy_alert(device_id):

    global LAST_ALERT_TIME

    current_time = time.time()

    if current_time - LAST_ALERT_TIME < FIREBASE_ALERT_COOLDOWN:
        return

    LAST_ALERT_TIME = current_time

    alert_data = {
        "device_id": device_id,
        "message": "Driver is sleepy",
        "status": "DROWSY",
        "timestamp": datetime.now().isoformat(),
        "isRead" : False
    }

    # CHECK INTERNET FIRST
    if is_internet_available():

        try:

            db.collection("devices") \
            .document(device_id) \
            .collection("alerts") \
            .add(alert_data)

            print("Alert uploaded")

        except Exception as e:

            print("Firebase upload failed:", e)

            add_pending_alert(alert_data)

    else:

        print("No internet -> saved locally")

        add_pending_alert(alert_data)