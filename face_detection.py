import cv2
import mediapipe as mp
import numpy as np
import asyncio
import websockets
import json
import threading
import time
from collections import deque

# ======================
# GLOBAL STATE
# ======================
camera_enabled = False
cap = None
clients = set()
event_loop = None  # Global event loop reference

# ======================
# MEDIAPIPE SETUP
# ======================
mp_face_detection = mp.solutions.face_detection
mp_mesh = mp.solutions.face_mesh
mp_drawing = mp.solutions.drawing_utils

face_detection = mp_face_detection.FaceDetection(
    model_selection=1,
    min_detection_confidence=0.5
)

face_mesh = mp_mesh.FaceMesh(
    static_image_mode=False,
    max_num_faces=1,
    min_detection_confidence=0.5,
    min_tracking_confidence=0.5
)

# ======================
# WEBSOCKET SERVER
# ======================
async def register_client(websocket):
    global camera_enabled
    clients.add(websocket)
    print("Client connected")

    try:
        async for message in websocket:
            data = json.loads(message)

            if data["type"] == "camera_toggle":
                camera_enabled = data["enabled"]
                print("Camera enabled:", camera_enabled)

    finally:
        clients.remove(websocket)
        print("Client disconnected")

async def broadcast(message):
    if clients:
        await asyncio.gather(
            *[client.send(message) for client in clients],
            return_exceptions=True
        )

async def websocket_server():
    """Start WebSocket server accessible from any network"""
    try:
        async with websockets.serve(register_client, "0.0.0.0", 8765):
            print("🎉 WebSocket server started!")
            print("📍 Listening on: ws://0.0.0.0:8765")
            print("🌐 Accessible from any hostname:8765")
            print("✅ Ready to accept connections from the web interface...")
            print("-" * 50)
            await asyncio.Future()  # Keep server running
    except OSError as e:
        print(f"❌ Error: Could not bind to port 8765")
        print(f"   {e}")
        print("   Make sure no other application is using port 8765")
        raise

def start_ws():
    global event_loop
    event_loop = asyncio.new_event_loop()
    asyncio.set_event_loop(event_loop)
    event_loop.run_until_complete(websocket_server())

# ======================
# BLOW DETECTION
# ======================
def detect_blow(landmarks):
    top = landmarks[13]
    bottom = landmarks[14]
    left = landmarks[61]
    right = landmarks[291]

    vertical = abs(top[1] - bottom[1])
    width = abs(right[0] - left[0])

    if width == 0:
        return False, 0

    ratio = vertical / width
    return ratio > 0.15, ratio

# ======================
# CAMERA LOOP
# ======================
def camera_loop():
    global cap, camera_enabled

    blow_count = 0
    consecutive = 0

    print("Camera system ready")

    while True:

        # CAMERA OFF
        if not camera_enabled:
            if cap is not None:
                cap.release()
                cap = None
                cv2.destroyAllWindows()
                print("Camera stopped")
            time.sleep(0.1)
            continue

        # CAMERA ON
        if cap is None:
            cap = cv2.VideoCapture(0)
            print("Camera started")

        ret, frame = cap.read()
        if not ret:
            continue

        frame = cv2.flip(frame, 1)
        h, w, _ = frame.shape
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

        mesh_results = face_mesh.process(rgb)

        blowing = False
        ratio = 0

        if mesh_results.multi_face_landmarks:
            for face in mesh_results.multi_face_landmarks:
                landmarks = [
                    [int(lm.x * w), int(lm.y * h), lm.z]
                    for lm in face.landmark
                ]
                blowing, ratio = detect_blow(landmarks)

        if blowing:
            consecutive += 1
        else:
            consecutive = 0

        if consecutive == 3:
            blow_count += 1
            if event_loop and event_loop.is_running():
                asyncio.run_coroutine_threadsafe(
                    broadcast(json.dumps({
                        "type": "blow_detected",
                        "count": blow_count
                    })),
                    event_loop
                )

        text = "BLOWING 💨" if blowing else "Face detected"
        color = (0, 255, 0) if blowing else (0, 0, 255)

        cv2.putText(frame, text, (20, 40),
                    cv2.FONT_HERSHEY_SIMPLEX, 1, color, 2)

        cv2.imshow("Birthday Blow Detector", frame)

        if cv2.waitKey(1) & 0xFF == ord("q"):
            camera_enabled = False

# ======================
# MAIN
# ======================
if __name__ == "__main__":
    print("🎂 Birthday Blow Detection System")
    print("================================")

    ws_thread = threading.Thread(target=start_ws, daemon=True)
    ws_thread.start()

    time.sleep(1)
    camera_loop()
