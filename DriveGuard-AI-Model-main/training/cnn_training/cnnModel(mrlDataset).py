# =========================
# IMPORTS
# =========================
import os
import json
import kagglehub
import numpy as np
import tensorflow as tf
import matplotlib.pyplot as plt

from sklearn.metrics import classification_report, confusion_matrix, precision_score, recall_score, f1_score
from sklearn.utils import class_weight

from keras.preprocessing.image import ImageDataGenerator
from keras.models import Sequential
from keras.layers import Conv2D, MaxPooling2D, Dense, Dropout, BatchNormalization, Activation, GlobalAveragePooling2D
from keras.callbacks import EarlyStopping, ModelCheckpoint, ReduceLROnPlateau

# =========================
# DOWNLOAD MRL DATASET
# =========================
path = kagglehub.dataset_download("akashshingha850/mrl-eye-dataset")

print("Path to dataset files:", path)
print("Contents:", os.listdir(path))

for split in ['train', 'val', 'test']:
    split_path = os.path.join(path, split)
    if os.path.exists(split_path):
        print(split, ":", os.listdir(split_path))

# =========================
# CONFIG
# =========================
IMG_SIZE = (96, 96)
BATCH_SIZE = 128
EPOCHS = 15
SEED = 42
TARGET_RECALL = 0.92

np.random.seed(SEED)
tf.random.set_seed(SEED)

# =========================
# DATASET PATHS
# =========================
base_dir = path

train_dir = os.path.join(base_dir, "train")
val_dir   = os.path.join(base_dir, "val")
test_dir  = os.path.join(base_dir, "test")

print(train_dir)
print(val_dir)
print(test_dir)

# =========================
# DATA AUGMENTATION
# =========================
train_gen = ImageDataGenerator(
    rescale=1./255,
    rotation_range=10,
    zoom_range=0.15,
    horizontal_flip=True,
    width_shift_range=0.1,
    height_shift_range=0.1,
    brightness_range=[0.5, 1.5]
)

val_gen  = ImageDataGenerator(rescale=1./255)
test_gen = ImageDataGenerator(rescale=1./255)

# =========================
# LOAD DATA
# Grayscale → color_mode='grayscale'
# awake=0, drowsy=1 (alphabetical order by keras)
# =========================
train_data = train_gen.flow_from_directory(
    train_dir,
    target_size=IMG_SIZE,
    batch_size=BATCH_SIZE,
    color_mode='grayscale',        # ← MRL is grayscale
    class_mode='binary',
    shuffle=True,
    seed=SEED
)

val_data = val_gen.flow_from_directory(
    val_dir,
    target_size=IMG_SIZE,
    batch_size=BATCH_SIZE,
    color_mode='grayscale',        # ← MRL is grayscale
    class_mode='binary',
    shuffle=False
)

test_data = test_gen.flow_from_directory(
    test_dir,
    target_size=IMG_SIZE,
    batch_size=BATCH_SIZE,
    color_mode='grayscale',        # ← MRL is grayscale
    class_mode='binary',
    shuffle=False
)

class_labels = list(train_data.class_indices.keys())
print("Classes:", class_labels)
print("Class Indices:", train_data.class_indices)
# Should print: {'awake': 0, 'drowsy': 1}

# =========================
# CLASS WEIGHTS
# kept for safety even though MRL is balanced
# =========================
class_weights = class_weight.compute_class_weight(
    class_weight='balanced',
    classes=np.unique(train_data.classes),
    y=train_data.classes
)

class_weights = dict(enumerate(class_weights))
print("Class Weights:", class_weights)

# =========================
# CNN MODEL
# input_shape last channel = 1 (grayscale)
# =========================
model = Sequential([

    # Block 1
    Conv2D(32, (3,3), padding='same', input_shape=(*IMG_SIZE, 1)),
    BatchNormalization(),
    Activation('relu'),

    Conv2D(32, (3,3), padding='same'),
    BatchNormalization(),
    Activation('relu'),

    MaxPooling2D(2,2),
    Dropout(0.2),

    # Block 2
    Conv2D(64, (3,3), padding='same'),
    BatchNormalization(),
    Activation('relu'),

    Conv2D(64, (3,3), padding='same'),
    BatchNormalization(),
    Activation('relu'),

    MaxPooling2D(2,2),
    Dropout(0.3),

    # Block 3
    Conv2D(128, (3,3), padding='same'),
    BatchNormalization(),
    Activation('relu'),

    Conv2D(128, (3,3), padding='same'),
    BatchNormalization(),
    Activation('relu'),

    MaxPooling2D(2,2),
    Dropout(0.3),

    GlobalAveragePooling2D(),

    Dense(128, activation='relu'),
    Dropout(0.4),

    Dense(64, activation='relu'),
    Dropout(0.3),

    Dense(1, activation='sigmoid')
])

# =========================
# COMPILE
# =========================
model.compile(
    optimizer=tf.keras.optimizers.Adam(learning_rate=0.0001),
    loss='binary_crossentropy',
    metrics=[
        'accuracy',
        tf.keras.metrics.AUC(name='auc'),
    ]
)

model.summary()

# =========================
# CALLBACKS
# =========================
callbacks = [
    EarlyStopping(
        monitor='val_auc',
        mode='max',
        patience=4,
        restore_best_weights=True,
        verbose=1
    ),
    ModelCheckpoint(
        "best_cnn_mrl.keras",              # ← renamed for MRL
        monitor='val_auc',
        mode='max',
        save_best_only=True,
        verbose=1
    ),
    ReduceLROnPlateau(
        monitor='val_auc',
        mode='max',
        factor=0.5,
        patience=2,
        min_lr=1e-6,
        verbose=1
    )
]

# =========================
# TRAIN
# =========================
history = model.fit(
    train_data,
    validation_data=val_data,
    epochs=EPOCHS,
    callbacks=callbacks,
    class_weight=class_weights
)

# =========================
# BEST THRESHOLD
# optimized for drowsy recall (pos_label=1)
# =========================
val_data.reset()
val_true  = val_data.classes
val_probs = model.predict(val_data, verbose=0).ravel()

thresholds = np.arange(0.1, 0.9, 0.01)

f1_scores = []
recalls   = []

best_threshold = None
best_f1        = 0
best_recall    = 0

for t in thresholds:
    val_pred = (val_probs > t).astype(int)

    r  = recall_score(val_true, val_pred, pos_label=1)    # ← drowsy is critical class
    f1 = f1_score(val_true, val_pred, pos_label=1)

    recalls.append(r)
    f1_scores.append(f1)

    if r >= TARGET_RECALL:
        if f1 > best_f1:
            best_f1        = f1
            best_threshold = t
            best_recall    = r

if best_threshold is None:
    print("No threshold met recall condition so we use best F1 instead")
    best_idx       = np.argmax(f1_scores)
    best_threshold = thresholds[best_idx]
    best_f1        = f1_scores[best_idx]
    best_recall    = recalls[best_idx]

THRESHOLD = best_threshold
print(f"Best Threshold: {THRESHOLD:.2f}")

# =========================
# EVALUATE ON TEST SET
# =========================
test_data.reset()
test_true  = test_data.classes
test_probs = model.predict(test_data, verbose=0).ravel()
test_pred  = (test_probs > THRESHOLD).astype(int)

test_auc = tf.keras.metrics.AUC()
test_auc.update_state(test_true, test_probs)

accuracy = np.mean(test_pred == test_true)

test_recall_drowsy    = recall_score(test_true, test_pred, pos_label=1)     # ← drowsy
test_f1_drowsy        = f1_score(test_true, test_pred, pos_label=1)
test_precision_drowsy = precision_score(test_true, test_pred, pos_label=1)

print(f"\nThreshold Used: {THRESHOLD:.2f}")
print(f"Test Accuracy:           {accuracy * 100:.2f}%")
print(f"Test AUC:                {test_auc.result().numpy():.4f}")
print(f"Test F1 (Drowsy):        {test_f1_drowsy:.4f}")
print(f"Test Recall (Drowsy):    {test_recall_drowsy:.4f}")
print(f"Test Precision (Drowsy): {test_precision_drowsy:.4f}")

print("\nClassification Report:")
print(classification_report(test_true, test_pred, target_names=class_labels))

if test_recall_drowsy < TARGET_RECALL:
    print(f"⚠️  WARNING: Recall dropped below target on test set!")
    print(f"    Val recall: {best_recall:.4f} → Test recall: {test_recall_drowsy:.4f}")
else:
    print(f"✅ Recall target met on test set")

# =========================
# SAVE CONFIG
# =========================
config = {
    "threshold":     float(THRESHOLD),
    "class_indices": {"0": "awake", "1": "drowsy"},   # ← updated classes
    "img_size":      list(IMG_SIZE),
    "color_mode":    "grayscale",                      # ← added
    "target_recall": TARGET_RECALL,
    "test_metrics": {
        "accuracy":           float(accuracy),
        "auc":                float(test_auc.result().numpy()),
        "recall_drowsy":      float(test_recall_drowsy),
        "f1_drowsy":          float(test_f1_drowsy),
        "precision_drowsy":   float(test_precision_drowsy),
        "recall_target_met":  bool(test_recall_drowsy >= TARGET_RECALL)
    }
}

with open("model_config(mrl).json", "w") as f:
    json.dump(config, f, indent=4)

print("Config saved successfully ✅")

# =========================
# CONFUSION MATRIX
# =========================
cm = confusion_matrix(test_true, test_pred)

plt.figure()
plt.imshow(cm, cmap='Blues')
plt.title("Confusion Matrix")
plt.xlabel("Predicted")
plt.ylabel("Actual")
plt.xticks([0,1], class_labels)
plt.yticks([0,1], class_labels)
plt.colorbar()

for i in range(2):
    for j in range(2):
        plt.text(j, i, cm[i, j], ha='center', va='center', color='black')

plt.savefig("confusion_matrix.png", dpi=300, bbox_inches='tight')
plt.show()

# =========================
# TRAINING PLOTS
# =========================
plt.figure(figsize=(12,4))

plt.subplot(1,3,1)
plt.plot(history.history['accuracy'], label='Train')
plt.plot(history.history['val_accuracy'], label='Val')
plt.legend()
plt.title("Accuracy")

plt.subplot(1,3,2)
plt.plot(history.history['auc'], label='Train AUC')
plt.plot(history.history['val_auc'], label='Val AUC')
plt.legend()
plt.title("AUC")

plt.subplot(1,3,3)
plt.plot(history.history['loss'], label='Train')
plt.plot(history.history['val_loss'], label='Validation')
plt.legend()
plt.title("Loss")

plt.tight_layout()
plt.savefig("training_plots.png")
plt.show()

# =========================
# SAVE MODEL
# =========================
model.save("cnn_eye_model_mrl.keras")
print("\nModel saved successfully ✅")