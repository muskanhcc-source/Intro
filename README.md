# 🎉 Happy Birthday Website with Face Detection 🎉

An interactive, creative birthday website that detects your face and lets you blow out the candles by actually blowing at your camera!

## Features ✨

- **Interactive Birthday Cake** - 3D animated cake with flickering candles
- **Face Detection** - Real-time face and mouth detection using MediaPipe
- **Blow Detection** - Detects when you blow at the camera
- **Auto Candle Blowout** - Candles blow out automatically when you blow at the camera
- **Confetti Explosions** - Massive confetti burst on page load and when candles are blown
- **Animated Elements** - Floating balloons, sparkles, emojis, and more
- **WebSocket Communication** - Real-time connection between Python backend and website
- **Responsive Design** - Works on desktop and mobile devices

## Installation 🛠️

### Option 1: Automatic (Windows)
Simply double-click `launch.bat` - it will:
1. Check for Python
2. Install required packages
3. Start both servers

### Option 2: Automatic (Mac/Linux)
```bash
chmod +x launch.sh
./launch.sh
```

### Option 3: Manual Setup

#### Prerequisites
- Python 3.11 or higher
- A working webcam

#### Install Python Packages
```bash
pip install -r requirements.txt
```

Or individually:
```bash
pip install opencv-python mediapipe websockets numpy
```

#### Start the Services

Terminal 1 - Start Face Detection (Python):
```bash
python face_detection.py
```

Terminal 2 - Start Web Server:
```bash
python -m http.server 8000
```

Then open your browser to: **http://localhost:8000**

## How to Use 🎂

1. **Open the website** at http://localhost:8000
2. **Allow camera access** when prompted
3. **Position your face** in front of the camera
4. **BLOW at the camera** - watch the candles blow out! 💨
5. **Blow all 3 candles** to trigger the final confetti celebration!

## Interactive Features 🎯

- **Click Candles** - Manually click to blow out individual candles
- **Click "Click to Celebrate"** - Trigger confetti burst
- **Press Space** - Quick celebration
- **Double-click anywhere** - Extra sparkles and confetti
- **Move your mouse** - Occasional sparkle effects

## How the Face Detection Works 🎥

The `face_detection.py` script:
1. Captures video from your webcam
2. Uses MediaPipe to detect your face and mouth landmarks
3. Analyzes mouth opening to detect blowing motion
4. Sends signals via WebSocket when blow is detected
5. Website automatically blows out the next candle

### Camera Window
A separate window displays:
- Your face with landmarks
- Mouth opening ratio
- Blow detection status
- Total blows count

Press 'Q' in the camera window to quit.

## Troubleshooting 🔧

### "Camera not found" or "Cannot open camera"
- Check if your webcam is connected
- Make sure no other application is using the camera
- On some systems, you may need to grant camera permissions

### "WebSocket connection failed"
- Make sure both Python and web server are running
- Check that ports 8765 (Python) and 8000 (Web) are available
- Try closing other applications that might use these ports

### Poor blow detection
- Make sure your face is well-lit
- Get closer to the camera (within 2 feet)
- Blow more forcefully/with mouth more open
- The detection algorithm looks for significant mouth opening

### ImportError for packages
```bash
# Reinstall all packages
pip install --upgrade -r requirements.txt
```

## File Structure 📁

```
happy birthday website/
├── index.html              # Main website
├── styles.css              # Website styling
├── script.js               # Website JavaScript and WebSocket client
├── face_detection.py       # Python face detection backend
├── requirements.txt        # Python dependencies
├── launch.bat             # Windows launcher
├── launch.sh              # Mac/Linux launcher
└── README.md              # This file
```

## Technical Details 🔬

### Technologies Used
- **Frontend**: HTML5, CSS3, JavaScript
- **Backend**: Python 3, OpenCV, MediaPipe
- **Communication**: WebSocket (ws://)
- **Face Detection**: MediaPipe FaceDetection & FaceMesh
- **Graphics**: HTML5 Canvas (confetti)

### How Blow Detection Works
1. MediaPipe detects 468 facial landmarks
2. Mouth landmarks are analyzed (13, 14, 61, 291)
3. Mouth aspect ratio calculated: vertical_distance / horizontal_distance
4. Threshold of 0.15 indicates blowing position
5. Must be sustained for 3 consecutive frames to register as blow
6. Signal sent via WebSocket to trigger candle blowout

### WebSocket Protocol
- **Server**: Python WebSocket on `ws://localhost:8765`
- **Message Format**: JSON
```json
{
  "type": "blow_detected",
  "blow_count": 1,
  "mouth_ratio": 0.25
}
```

## Customization 🎨

### Adjust Blow Detection Sensitivity
Edit `face_detection.py` line ~108:
```python
is_blowing = mouth_ratio > 0.15  # Lower = more sensitive, Higher = less sensitive
```

### Change Confetti Colors
Edit `script.js` line ~25:
```javascript
const colors = ['#FF6B6B', '#4ECDC4', ...];  // Add your colors here
```

### Modify Blow Detection Threshold
Edit `face_detection.py` line ~115:
```python
blow_threshold = 3  # Number of frames to confirm blow (1-10 recommended)
```

## Tips for Best Results 💡

1. **Good Lighting** - Ensure adequate lighting on your face
2. **Distance** - Stay 1-3 feet from camera
3. **Clear Face** - Remove glasses/sunglasses if possible
4. **Bold Blowing** - Make a deliberate blowing motion
5. **Patience** - First detection may take a second or two

## Known Limitations ⚠️

- Single face detection only (works best with one person)
- Requires good camera and lighting
- May not work well with very light or very dark skin tones equally
- Blowing detection sensitive to mouth opening, not actual air flow
- WebSocket requires connection to backend server

## Hosting Online 🌐

Want to share this with friends online? See [HOSTING.md](HOSTING.md) for detailed instructions on:
- ✅ Sharing on local WiFi
- ✅ Deploying to cloud (Heroku, AWS, DigitalOcean, etc.)
- ✅ Port forwarding for internet access
- ✅ HTTPS/WSS setup
- ✅ Troubleshooting connection issues

**Quick Summary**:
- Frontend works on any web server
- Backend (face detection) needs to run on port 8765
- JavaScript automatically detects correct WebSocket URL
- Works from anywhere with proper network configuration

## Browser Support 🌐

- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support
- Mobile browsers: ⚠️ Limited camera support

## License & Credits 📜

- Built with ❤️ for birthdays
- Uses [MediaPipe](https://mediapipe.dev/) for face detection
- Uses [OpenCV](https://opencv.org/) for video processing

## Have Fun! 🎊

Enjoy your creative birthday website! Don't forget to smile, blow out those candles, and celebrate! 🎉

---

**Questions or Issues?** Check the Troubleshooting section above or ensure all packages are properly installed.
