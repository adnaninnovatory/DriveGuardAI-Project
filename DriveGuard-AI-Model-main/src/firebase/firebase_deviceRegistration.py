import firebase_admin
from firebase_admin import credentials, firestore

cred = credentials.Certificate("secret/driverdrowsinesssystem-14654-firebase-adminsdk-fbsvc-6d8e610cfd.json")

if not firebase_admin._apps:
    firebase_admin.initialize_app(cred)

db = firestore.client()


def register_device(device_id, hash_password):
    db.collection("devices").document(device_id).set({
        "password_hash": hash_password,
        "created_at": firestore.SERVER_TIMESTAMP,
        "pushEnabled" : False,
        "soundEnabled" : False,
        "last-Update" : None,
        "userId" : None
    })

    print("✅ Device stored in Firebase")

