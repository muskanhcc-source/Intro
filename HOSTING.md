# 🌐 Hosting the Birthday Website Online

This guide will help you deploy the Birthday Website so anyone can access it from anywhere!

## Architecture

- **Frontend**: Static HTML/CSS/JavaScript (can be hosted anywhere)
- **Backend**: Python WebSocket server (must run on the same machine as the webcam)
- **Communication**: WebSocket protocol (works over HTTP and HTTPS)

## Local Setup (for testing)

1. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

2. **Start the services**:
   ```bash
   # Terminal 1 - Start Face Detection Server
   python face_detection.py
   
   # Terminal 2 - Start Web Server
   python -m http.server 8000
   ```

3. **Access locally**:
   - Open browser: `http://localhost:8000`

## Hosting Options

### Option A: Local Machine (For Friends on Same WiFi)

1. **Find your local IP**:
   - Windows: Open Command Prompt and run `ipconfig`, look for IPv4 Address
   - Mac/Linux: Open Terminal and run `ifconfig` or `hostname -I`
   - Example: `192.168.1.100`

2. **Start the servers** (same as local setup)

3. **Share with friends**:
   - Friends on same WiFi can visit: `http://YOUR_IP:8000`
   - Example: `http://192.168.1.100:8000`

### Option B: Cloud Hosting (Heroku, AWS, DigitalOcean, etc.)

#### Prerequisites
- Cloud account (Heroku free tier works)
- Git installed
- Command line familiarity

#### Steps

1. **Prepare for cloud**:
   ```bash
   # Keep WebSocket server port as 8765
   # Make sure face_detection.py runs on 0.0.0.0:8765
   ```

2. **Deploy Frontend**:
   - Upload `index.html`, `styles.css`, `script.js` to static hosting
   - Or deploy Python HTTP server with the files

3. **Deploy Backend** (Face Detection Server):
   - Deploy `face_detection.py` to your cloud server
   - Ensure port 8765 is open for WebSocket connections

4. **Update WebSocket Connection**:
   - The JavaScript automatically detects the correct hostname
   - Just ensure your backend server is running on port 8765

#### Example: Heroku Deployment

```bash
# 1. Create Procfile in root directory
# Add this line:
# web: python face_detection.py

# 2. Create runtime.txt
# Add this line:
# python-3.11.0

# 3. Deploy
git add .
git commit -m "Deploy to Heroku"
git push heroku main
```

### Option C: Docker Containerization

Create a `Dockerfile`:
```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .

EXPOSE 8765 8000

CMD ["python", "face_detection.py"] & ["python", "-m", "http.server", "8000"]
```

## Network Configuration

### Port Forwarding (Router Access)
If hosting from home:
1. Access your router settings (usually 192.168.1.1)
2. Set up port forwarding:
   - Port 8000 → Your machine IP:8000 (HTTP)
   - Port 8765 → Your machine IP:8765 (WebSocket)
3. Share your external IP with others

### Firewall Rules
- Open ports 8000 and 8765 on your machine firewall
- Windows: Settings → Windows Defender Firewall → Advanced Settings
- Mac: System Preferences → Security & Privacy → Firewall Options
- Linux: `sudo ufw allow 8000 && sudo ufw allow 8765`

## HTTPS/WSS for Security

For production hosting, use HTTPS and WSS:

1. **Get SSL Certificate** (Let's Encrypt - free):
   ```bash
   sudo apt-get install certbot
   sudo certbot certonly --standalone -d yourdomain.com
   ```

2. **Update face_detection.py** to support WSS:
   ```python
   ssl_context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
   ssl_context.load_cert_chain(
       certfile="path/to/cert.pem",
       keyfile="path/to/key.pem"
   )
   
   async with websockets.serve(register_client, "0.0.0.0", 8765, ssl=ssl_context):
       # server code
   ```

3. **JavaScript automatically handles** WSS when accessed via HTTPS

## Troubleshooting

### WebSocket Connection Fails
- ✅ Ensure `face_detection.py` is running
- ✅ Check firewall allows port 8765
- ✅ Verify backend is accessible at `hostname:8765`
- ✅ Check browser console for exact error

### Camera Not Working
- ✅ Only works on machines with webcam
- ✅ User must grant camera permission
- ✅ OpenCV must be installed: `pip install opencv-python`

### Port Already in Use
- ✅ Change port in code
- ✅ Or kill process using the port:
  - Windows: `netstat -ano | findstr :8765`
  - Mac/Linux: `lsof -i :8765`

### Slow/Laggy on Remote Connection
- ✅ Face detection happens locally (no bandwidth issue for that)
- ✅ WebSocket is optimized for low latency
- ✅ Reduce animation updates in script.js if needed

## Security Notes

⚠️ **Important for Public Deployment**:
1. Don't expose sensitive data in console logs
2. Consider rate limiting WebSocket connections
3. Use HTTPS/WSS for encrypted connections
4. Implement authentication if needed
5. Monitor server logs for abuse

## Testing

```bash
# Test WebSocket connectivity
# Open browser console and run:
new WebSocket('ws://localhost:8765')

# Should show "connected" in console if working
```

## Support

For issues or questions, check:
- Browser console (F12) for JavaScript errors
- Terminal output from Python server
- Firewall/router settings
- Network connectivity

Happy hosting! 🎉
