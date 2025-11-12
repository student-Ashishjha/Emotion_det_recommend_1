from fastapi import FastAPI, File, UploadFile, WebSocket, WebSocketDisconnect
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
import shutil
import os
from fastapi import HTTPException
from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing.image import img_to_array
from PIL import Image
import numpy as np
import sys
from tensorflow.keras.utils import custom_object_scope
import cv2
import base64
import io
import json
import asyncio
import logging
import requests
from datetime import datetime, timedelta
import random

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Add path for custom layers
sys.path.append(os.path.join(os.getcwd(), "Emotion_det_recommend-master", "Facial-Expression-Prediction-1.0", "custom_layers"))
from scale_layer import Scale

app = FastAPI()

# Spotify Configuration
SPOTIFY_CLIENT_ID = "33f3780608f74862bdaa9aada3047234"
SPOTIFY_CLIENT_SECRET = "569c754711a24d2980a9f632ce1fef56"
spotify_token = None
spotify_token_expires = None

# Load model once on startup with custom object scope
MODEL_PATH = os.path.join(os.getcwd(), "Emotion_det_recommend-master", "Facial-Expression-Prediction-1.0", "emotion_detection_model.h5")
print(f"Attempting to load model from: {MODEL_PATH}")
print(f"Model file exists: {os.path.exists(MODEL_PATH)}")

model = None
face_cascade = None

try:
    with custom_object_scope({'Scale': Scale}):
        model = load_model(MODEL_PATH)
        print(f"Model input shape: {model.input_shape}")
        print(f"Model output shape: {model.output_shape}")
    
    # Load face cascade classifier
    cascade_path = cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
    face_cascade = cv2.CascadeClassifier(cascade_path)
    
    if face_cascade.empty():
        logger.error("Failed to load face cascade classifier")
    else:
        logger.info("Successfully loaded face cascade classifier")
        
except Exception as e:
    logger.error(f"Error loading model or cascade: {e}")

# Emotion labels
EMOTION_LABELS = ['Angry', 'Disgust', 'Fear', 'Happy', 'Sad', 'Surprise', 'Neutral']

# Music recommendations based on emotions
MUSIC_RECOMMENDATIONS = {
    'happy': {
        'english': ['upbeat', 'pop', 'dance', 'happy', 'party', 'energetic'],
        'hindi': ['bollywood', 'hindi pop', 'bollywood dance', 'hindi happy']
    },
    'sad': {
        'english': ['uplifting', 'motivational', 'inspirational', 'feel good', 'positive'],
        'hindi': ['bollywood motivational', 'hindi inspirational', 'bollywood upbeat', 'hindi feel good']
    },
    'angry': {
        'english': ['chill', 'relaxing', 'meditation', 'ambient', 'calm'],
        'hindi': ['hindi chill', 'bollywood romantic', 'hindi classical', 'sufi']
    },
    'fear': {
        'english': ['comfort', 'peaceful', 'soft', 'soothing', 'reassuring'],
        'hindi': ['hindi peaceful', 'bollywood soft', 'hindi devotional', 'classical indian']
    },
    'surprise': {
        'english': ['exciting', 'adventure', 'epic', 'dynamic'],
        'hindi': ['bollywood adventure', 'hindi epic', 'bollywood energetic']
    },
    'disgust': {
        'english': ['fresh', 'clean', 'positive', 'upbeat'],
        'hindi': ['hindi fresh', 'bollywood positive', 'hindi upbeat']
    },
    'neutral': {
        'english': ['popular', 'top hits', 'trending', 'mainstream'],
        'hindi': ['bollywood hits', 'hindi popular', 'bollywood trending']
    }
}

async def get_spotify_token():
    """Get Spotify access token using client credentials"""
    global spotify_token, spotify_token_expires
    
    # Check if token is still valid
    if spotify_token and spotify_token_expires and datetime.now() < spotify_token_expires:
        return spotify_token
    
    url = "https://accounts.spotify.com/api/token"
    headers = {
        "Content-Type": "application/x-www-form-urlencoded"
    }
    data = {
        "grant_type": "client_credentials",
        "client_id": SPOTIFY_CLIENT_ID,
        "client_secret": SPOTIFY_CLIENT_SECRET
    }
    
    try:
        response = requests.post(url, headers=headers, data=data)
        response.raise_for_status()
        token_data = response.json()
        
        spotify_token = token_data["access_token"]
        expires_in = token_data["expires_in"]
        spotify_token_expires = datetime.now() + timedelta(seconds=expires_in - 300)  # 5 min buffer
        
        logger.info("Successfully obtained Spotify token")
        return spotify_token
        
    except Exception as e:
        logger.error(f"Error getting Spotify token: {e}")
        return None

async def search_spotify_music(emotion, language='english', limit=10):
    """Search for music based on emotion and language preference"""
    try:
        token = await get_spotify_token()
        if not token:
            return []
        
        emotion_lower = emotion.lower()
        search_terms = MUSIC_RECOMMENDATIONS.get(emotion_lower, {}).get(language, ['popular'])
        
        # Pick a random search term for variety
        search_term = random.choice(search_terms)
        
        url = "https://api.spotify.com/v1/search"
        headers = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json"
        }
        params = {
            "q": search_term,
            "type": "track",
            "limit": limit,
            "market": "IN"  # Indian market for better Hindi results
        }
        
        response = requests.get(url, headers=headers, params=params)
        response.raise_for_status()
        data = response.json()
        
        tracks = []
        for track in data.get("tracks", {}).get("items", []):
            tracks.append({
                "id": track["id"],
                "name": track["name"],
                "artist": ", ".join([artist["name"] for artist in track["artists"]]),
                "preview_url": track.get("preview_url"),
                "external_url": track["external_urls"]["spotify"],
                "image": track["album"]["images"][0]["url"] if track["album"]["images"] else None,
                "duration_ms": track["duration_ms"]
            })
        
        logger.info(f"Found {len(tracks)} tracks for emotion: {emotion}, language: {language}")
        return tracks
        
    except Exception as e:
        logger.error(f"Error searching Spotify: {e}")
        return []

# Allow CORS for frontend localhost
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # More permissive for testing
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

def preprocess_face(face_img):
    """Preprocess face image for emotion prediction"""
    try:
        # Resize to model input size
        face_img = cv2.resize(face_img, (48, 48))
        
        # Convert to grayscale if not already
        if len(face_img.shape) == 3:
            face_img = cv2.cvtColor(face_img, cv2.COLOR_BGR2GRAY)
        
        # Normalize pixel values
        face_img = face_img.astype('float32') / 255.0
        
        # Add channel and batch dimensions
        face_img = np.expand_dims(face_img, axis=-1)  # Add channel dimension
        face_img = np.expand_dims(face_img, axis=0)   # Add batch dimension
        
        return face_img
    except Exception as e:
        logger.error(f"Error in preprocessing: {e}")
        return None

def detect_faces_and_emotions(image_cv):
    """Detect faces and predict emotions"""
    if model is None:
        logger.error("Model not loaded")
        return []
    try:
        gray = cv2.cvtColor(image_cv, cv2.COLOR_BGR2GRAY)
        face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
        faces = face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5)
        results = []
        for (x, y, w, h) in faces:
            face_img = image_cv[y:y+h, x:x+w]
            face_img = cv2.resize(face_img, (48, 48))
            face_img = cv2.cvtColor(face_img, cv2.COLOR_BGR2GRAY)
            face_img = face_img.astype('float32') / 255.0
            face_img = np.expand_dims(face_img, axis=-1)
            face_img = np.expand_dims(face_img, axis=0)
            preds = model.predict(face_img)
            emotion_idx = np.argmax(preds)
            emotion_label = EMOTION_LABELS[emotion_idx]
            confidence = float(preds[0][emotion_idx])
            results.append({
                "box": {"x": int(x), "y": int(y), "w": int(w), "h": int(h)},
                "emotion": emotion_label,
                "confidence": confidence
            })
        return results
    except Exception as e:
        logger.error(f"Error in face detection and emotion prediction: {e}")
        return []

@app.get("/")
async def root():
    return {"message": "Emotion Detection API with Spotify Integration is running"}

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "model_loaded": model is not None,
        "face_cascade_loaded": face_cascade is not None and not face_cascade.empty(),
        "spotify_ready": await get_spotify_token() is not None
    }

@app.post("/upload/image")
async def upload_image(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        return JSONResponse(status_code=400, content={"message": "File is not an image."})
    
    file_location = os.path.join(UPLOAD_DIR, file.filename)
    try:
        with open(file_location, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        return {"filename": file.filename, "message": "Image uploaded successfully."}
    except Exception as e:
        return JSONResponse(status_code=500, content={"message": f"Failed to upload image: {e}"})

@app.post("/detect_emotion")
async def detect_emotion(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        return JSONResponse(status_code=400, content={"message": "File is not an image."})
    if model is None:
        raise HTTPException(status_code=500, detail="Model not loaded")
    file_location = os.path.join(UPLOAD_DIR, file.filename)
    try:
        with open(file_location, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        image_cv = cv2.imread(file_location)
        if image_cv is None:
            return JSONResponse(status_code=400, content={"message": "Failed to read image with OpenCV."})
        results = detect_faces_and_emotions(image_cv)
        if results:
            best_face = max(results, key=lambda x: x['confidence'])
            final_result = [best_face]
        else:
            final_result = [{
                "box": None,
                "emotion": "Neutral",
                "confidence": 1.0
            }]
        return {"faces": final_result}
    except Exception as e:
        logger.error(f"Error processing image: {e}")
        return JSONResponse(status_code=500, content={"message": f"Error processing image: {e}"})

@app.post("/recommend_music")
async def recommend_music(request_data: dict):
    """Get music recommendations based on detected emotion"""
    try:
        emotion = request_data.get("emotion", "neutral")
        language = request_data.get("language", "english")
        
        if emotion.lower() not in [e.lower() for e in EMOTION_LABELS]:
            return JSONResponse(status_code=400, content={"message": "Invalid emotion"})
        
        if language not in ["english", "hindi"]:
            return JSONResponse(status_code=400, content={"message": "Language must be 'english' or 'hindi'"})
        
        tracks = await search_spotify_music(emotion, language)
        
        if not tracks:
            return JSONResponse(status_code=404, content={"message": "No tracks found"})
        
        return {
            "emotion": emotion,
            "language": language,
            "tracks": tracks,
            "total": len(tracks)
        }
        
    except Exception as e:
        logger.error(f"Error in music recommendation: {e}")
        return JSONResponse(status_code=500, content={"message": f"Error getting recommendations: {e}"})

@app.post("/upload/video")
async def upload_video(file: UploadFile = File(...)):
    if not file.content_type.startswith("video/"):
        return JSONResponse(status_code=400, content={"message": "File is not a video."})
    
    file_location = os.path.join(UPLOAD_DIR, file.filename)
    try:
        with open(file_location, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        return {"filename": file.filename, "message": "Video uploaded successfully."}
    except Exception as e:
        return JSONResponse(status_code=500, content={"message": f"Failed to upload video: {e}"})

@app.websocket("/ws/capture")
async def websocket_capture(websocket: WebSocket):
    await websocket.accept()
    logger.info("WebSocket connection established")
    
    try:
        while True:
            # Receive image data from frontend
            data = await websocket.receive_text()
            
            try:
                # Parse base64 image data
                if ',' in data:
                    header, encoded = data.split(",", 1)
                else:
                    encoded = data
                
                # Decode base64 image
                image_data = base64.b64decode(encoded)
                image = Image.open(io.BytesIO(image_data)).convert('RGB')
                
                # Convert PIL image to OpenCV format
                image_cv = np.array(image)
                image_cv = cv2.cvtColor(image_cv, cv2.COLOR_RGB2BGR)
                
                # Detect faces and emotions
                results = detect_faces_and_emotions(image_cv)
                
                # Send results back to frontend
                response = {
                    "faces": results,
                    "total_faces": len(results),
                    "timestamp": asyncio.get_event_loop().time()
                }
                
                await websocket.send_text(json.dumps(response))
                
            except Exception as e:
                logger.error(f"Error processing frame: {e}")
                error_response = {
                    "error": f"Processing error: {str(e)}",
                    "faces": [],
                    "total_faces": 0
                }
                await websocket.send_text(json.dumps(error_response))
                
    except WebSocketDisconnect:
        logger.info("WebSocket client disconnected")
    except Exception as e:
        logger.error(f"WebSocket error: {e}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, log_level="info")