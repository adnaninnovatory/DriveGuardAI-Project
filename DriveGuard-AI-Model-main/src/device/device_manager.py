#this is used for creating unique device id and registering it in firestore

import os
import json
import hashlib
import uuid
from configs.config import DEVICE_FILE
from src.firebase.firebase_deviceRegistration import db,register_device

def device_exists(device_id):
    doc = db.collection("devices").document(device_id).get()
    return doc.exists

def generate_device():
    while True:
        device_id = str(uuid.uuid4().hex[:12])

        if not device_exists(device_id):
            break   
        else:
            print("Device ID Exists") 

    password = str(uuid.uuid4().hex[:12])
    hash_password = hashlib.sha256(password.encode()).hexdigest()
    device_data = {
        "device_id": device_id,
        "password": password,
        "password_hash":hash_password
    }

    with open(DEVICE_FILE, "w") as f:
        json.dump(device_data, f)

    register_device(device_id, hash_password)  #register device in firestore 

    print("🆕 New Device Created!")
    print("Device ID:", device_id)
    print("Password:", password)

    return device_data

def load_device():
    if os.path.exists(DEVICE_FILE):
        with open(DEVICE_FILE, "r") as f:
            device_data = json.load(f)

        print("✅ Existing Device Loaded")
        print("Device ID:", device_data["device_id"])
        print("Password:", device_data["password"])
        return device_data
    else:
        return generate_device()
