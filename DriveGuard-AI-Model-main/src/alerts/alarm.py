import pygame

from configs.config import ALARM_SOUND , CRITICAL_SOUND
from src.firebase.firebase_deviceRegistration import db
from src.utils.internet_check import is_internet_available

# Initialize mixer once
pygame.mixer.init()

alarm_running = False


def start_alarm(device_id):

    global alarm_running

    if alarm_running:
        return

    try:

        # DEFAULT SOUND
        selected_sound = ALARM_SOUND

        # CHECK INTERNET
        if is_internet_available():

            try:

                doc_ref = db.collection("devices").document(device_id).get()

                if doc_ref.exists:

                    data = doc_ref.to_dict()

                    sound_enabled = data.get("soundEnabled", False)

                    # INTERNET AVAILABLE + TRUE
                    if sound_enabled:
                        selected_sound = CRITICAL_SOUND

                    # INTERNET AVAILABLE + FALSE
                    else:
                        selected_sound = ALARM_SOUND

            except Exception as e:

                print("Firebase fetch error:", e)

                # fallback
                selected_sound = ALARM_SOUND

        # NO INTERNET
        else:

            selected_sound = ALARM_SOUND

        # Prevent duplicate playback
        if not pygame.mixer.music.get_busy():

            pygame.mixer.music.load(selected_sound)

            # infinite loop
            pygame.mixer.music.play(-1)

        alarm_running = True

    except Exception as e:
        print("Alarm start error:", e)


def stop_alarm():

    global alarm_running

    try:

        if pygame.mixer.music.get_busy():
            pygame.mixer.music.stop()

    except Exception as e:
        print("Alarm stop error:", e)

    alarm_running = False