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

# API Configuration
SPOTIFY_CLIENT_ID = "33f3780608f74862bdaa9aada3047234"
SPOTIFY_CLIENT_SECRET = "569c754711a24d2980a9f632ce1fef56"
TMDB_API_KEY = "e21ea2e0"
GOOGLE_PLACES_API_KEY = "AIzaSyCX-yRkc5ztM3zDCG4cIcX33hIrJZWZA4Q"

spotify_token = None
spotify_token_expires = None

# Load model once on startup
MODEL_PATH = os.path.join(os.getcwd(), "Emotion_det_recommend-master", "Facial-Expression-Prediction-1.0", "emotion_detection_model.h5")

model = None
face_cascade = None

try:
    with custom_object_scope({'Scale': Scale}):
        model = load_model(MODEL_PATH)
        logger.info(f"Model loaded successfully. Input shape: {model.input_shape}")
    
    cascade_path = cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
    face_cascade = cv2.CascadeClassifier(cascade_path)
    
    if face_cascade.empty():
        logger.error("Failed to load face cascade classifier")
    else:
        logger.info("Successfully loaded Haar Cascade classifier")
        
except Exception as e:
    logger.error(f"Error loading model or cascade: {e}")

# Emotion labels
EMOTION_LABELS = ['Angry', 'Disgust', 'Fear', 'Happy', 'Sad', 'Surprise', 'Neutral']

# Emotion colors (BGR for OpenCV)
EMOTION_COLORS = {
    'Angry': (0, 0, 255),
    'Disgust': (0, 128, 0),
    'Fear': (128, 0, 128),
    'Happy': (0, 255, 0),
    'Sad': (255, 0, 0),
    'Surprise': (0, 255, 255),
    'Neutral': (128, 128, 128)
}

# Music recommendations
MUSIC_RECOMMENDATIONS = {
    'happy': {
        'english': ['upbeat', 'pop', 'dance', 'happy', 'party', 'energetic'],
        'hindi': ['bollywood', 'hindi pop', 'bollywood dance', 'hindi happy']
    },
    'sad': {
        'english': ['uplifting', 'motivational', 'inspirational', 'feel good', 'positive'],
        'hindi': ['bollywood motivational', 'hindi inspirational', 'bollywood upbeat']
    },
    'angry': {
        'english': ['chill', 'relaxing', 'meditation', 'ambient', 'calm'],
        'hindi': ['hindi chill', 'bollywood romantic', 'hindi classical', 'sufi']
    },
    'fear': {
        'english': ['comfort', 'peaceful', 'soft', 'soothing', 'reassuring'],
        'hindi': ['hindi peaceful', 'bollywood soft', 'hindi devotional']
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

# Movie genre mappings based on emotion
MOVIE_GENRES = {
    'happy': [35, 10751, 16],  # Comedy, Family, Animation
    'sad': [18, 10749],  # Drama, Romance
    'angry': [35, 12, 10751],  # Comedy, Adventure, Family
    'fear': [35, 10751, 16],  # Comedy, Family, Animation
    'surprise': [878, 14, 12],  # Sci-Fi, Fantasy, Adventure
    'disgust': [35, 10402],  # Comedy, Music
    'neutral': [28, 12, 878]  # Action, Adventure, Sci-Fi
}

# Place types based on emotion
PLACE_TYPES = {
    'happy': ['amusement_park', 'shopping_mall', 'night_club', 'bar'],
    'sad': ['park', 'cafe', 'spa', 'library'],
    'angry': ['spa', 'gym', 'park', 'art_gallery'],
    'fear': ['cafe', 'library', 'museum', 'park'],
    'surprise': ['amusement_park', 'tourist_attraction', 'casino', 'zoo'],
    'disgust': ['spa', 'cafe', 'park', 'restaurant'],
    'neutral': ['restaurant', 'movie_theater', 'shopping_mall', 'cafe']
}

async def get_spotify_token():
    """Get Spotify access token"""
    global spotify_token, spotify_token_expires
    
    if spotify_token and spotify_token_expires and datetime.now() < spotify_token_expires:
        return spotify_token
    
    url = "https://accounts.spotify.com/api/token"
    headers = {"Content-Type": "application/x-www-form-urlencoded"}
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
        spotify_token_expires = datetime.now() + timedelta(seconds=expires_in - 300)
        
        logger.info("Successfully obtained Spotify token")
        return spotify_token
        
    except Exception as e:
        logger.error(f"Error getting Spotify token: {e}")
        return None

async def search_spotify_music(emotion, language='english', limit=10, offset=0):
    """Search for music based on emotion and language"""
    try:
        token = await get_spotify_token()
        if not token:
            return []
        
        emotion_lower = emotion.lower()
        search_terms = MUSIC_RECOMMENDATIONS.get(emotion_lower, {}).get(language, ['popular'])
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
            "offset": offset,
            "market": "IN"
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

async def search_tmdb_movies(emotion, limit=10, page=1):
    """Search for movies based on emotion using TMDB"""
    try:
        emotion_lower = emotion.lower()
        genres = MOVIE_GENRES.get(emotion_lower, [28])
        genre_id = random.choice(genres)
        
        # Use discover endpoint for better results
        url = "https://api.themoviedb.org/3/discover/movie"
        params = {
            "api_key": TMDB_API_KEY,
            "with_genres": genre_id,
            "sort_by": "popularity.desc",
            "page": page,
            "language": "en-US"
        }
        
        response = requests.get(url, params=params)
        response.raise_for_status()
        data = response.json()
        
        movies = []
        for movie in data.get("results", [])[:limit]:
            movies.append({
                "id": movie["id"],
                "title": movie["title"],
                "overview": movie["overview"],
                "poster_path": f"https://image.tmdb.org/t/p/w500{movie['poster_path']}" if movie.get("poster_path") else None,
                "release_date": movie.get("release_date", "N/A"),
                "vote_average": movie.get("vote_average", 0),
                "genre_ids": movie.get("genre_ids", [])
            })
        
        logger.info(f"Found {len(movies)} movies for emotion: {emotion}")
        return movies
        
    except Exception as e:
        logger.error(f"Error searching TMDB: {e}")
        return []

async def search_nearby_places(emotion, latitude, longitude, radius=5000):
    """Search for nearby places based on emotion and location"""
    try:
        emotion_lower = emotion.lower()
        place_types = PLACE_TYPES.get(emotion_lower, ['restaurant'])
        place_type = random.choice(place_types)
        
        url = "https://maps.googleapis.com/maps/api/place/nearbysearch/json"
        params = {
            "location": f"{latitude},{longitude}",
            "radius": radius,
            "type": place_type,
            "key": GOOGLE_PLACES_API_KEY
        }
        
        response = requests.get(url, params=params)
        response.raise_for_status()
        data = response.json()
        
        places = []
        for place in data.get("results", [])[:10]:
            photo_reference = None
            if place.get("photos"):
                photo_reference = place["photos"][0].get("photo_reference")
            
            photo_url = None
            if photo_reference:
                photo_url = f"https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photoreference={photo_reference}&key={GOOGLE_PLACES_API_KEY}"
            
            places.append({
                "place_id": place["place_id"],
                "name": place["name"],
                "address": place.get("vicinity", ""),
                "rating": place.get("rating", 0),
                "photo_url": photo_url,
                "types": place.get("types", []),
                "location": place.get("geometry", {}).get("location", {})
            })
        
        logger.info(f"Found {len(places)} places for emotion: {emotion}")
        return places
        
    except Exception as e:
        logger.error(f"Error searching places: {e}")
        return []

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

def detect_faces_and_emotions(image_cv):
    """Detect faces and predict emotions"""
    if model is None or face_cascade is None:
        logger.error("Model or face cascade not loaded")
        return []
    
    try:
        gray = cv2.cvtColor(image_cv, cv2.COLOR_BGR2GRAY)
        
        faces = face_cascade.detectMultiScale(
            gray,
            scaleFactor=1.1,
            minNeighbors=5,
            minSize=(30, 30),
            flags=cv2.CASCADE_SCALE_IMAGE
        )
        
        logger.info(f"Detected {len(faces)} faces")
        
        results = []
        for (x, y, w, h) in faces:
            face_img = gray[y:y+h, x:x+w]
            
            if face_img.size == 0:
                continue
            
            try:
                face_img_resized = cv2.resize(face_img, (48, 48))
                face_img_resized = face_img_resized.astype('float32') / 255.0
                face_img_resized = np.expand_dims(face_img_resized, axis=-1)
                face_img_resized = np.expand_dims(face_img_resized, axis=0)
                
                predictions = model.predict(face_img_resized, verbose=0)
                emotion_idx = np.argmax(predictions[0])
                emotion_label = EMOTION_LABELS[emotion_idx]
                confidence = float(predictions[0][emotion_idx])
                
                logger.info(f"Detected: {emotion_label} ({confidence:.3f})")
                
                results.append({
                    "box": {"x": int(x), "y": int(y), "w": int(w), "h": int(h)},
                    "emotion": emotion_label,
                    "confidence": confidence
                })
                
            except Exception as e:
                logger.error(f"Error processing face: {e}")
                continue
        
        return results
        
    except Exception as e:
        logger.error(f"Error in face detection: {e}")
        return []

@app.get("/")
async def root():
    return {"message": "Emotion Detection API is running"}

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "model_loaded": model is not None,
        "face_cascade_loaded": face_cascade is not None and not face_cascade.empty(),
        "spotify_ready": await get_spotify_token() is not None
    }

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
            return JSONResponse(status_code=400, content={"message": "Failed to read image."})
        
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
        
        return {
            "faces": final_result,
            "all_faces": results,
            "total_faces": len(results)
        }
        
    except Exception as e:
        logger.error(f"Error processing image: {e}")
        return JSONResponse(status_code=500, content={"message": f"Error: {e}"})

@app.post("/recommend")
async def get_recommendations(request_data: dict):
    """Get recommendations based on emotion and type"""
    try:
        emotion = request_data.get("emotion", "neutral")
        rec_type = request_data.get("type", "music")  # music, movies, places
        language = request_data.get("language", "english")
        latitude = request_data.get("latitude")
        longitude = request_data.get("longitude")
        page = request_data.get("page", 1)
        offset = request_data.get("offset", 0)
        
        if emotion.lower() not in [e.lower() for e in EMOTION_LABELS]:
            return JSONResponse(status_code=400, content={"message": "Invalid emotion"})
        
        results = {}
        
        if rec_type == "music":
            tracks = await search_spotify_music(emotion, language, limit=10, offset=offset)
            results = {
                "type": "music",
                "emotion": emotion,
                "language": language,
                "items": tracks,
                "total": len(tracks)
            }
        
        elif rec_type == "movies":
            movies = await search_tmdb_movies(emotion, limit=10, page=page)
            results = {
                "type": "movies",
                "emotion": emotion,
                "items": movies,
                "total": len(movies)
            }
        
        elif rec_type == "places":
            if not latitude or not longitude:
                return JSONResponse(status_code=400, content={"message": "Location required for places"})
            
            places = await search_nearby_places(emotion, latitude, longitude)
            results = {
                "type": "places",
                "emotion": emotion,
                "items": places,
                "total": len(places)
            }
        
        else:
            return JSONResponse(status_code=400, content={"message": "Invalid recommendation type"})
        
        if not results.get("items"):
            return JSONResponse(status_code=404, content={"message": "No recommendations found"})
        
        return results
        
    except Exception as e:
        logger.error(f"Error in recommendations: {e}")
        return JSONResponse(status_code=500, content={"message": f"Error: {e}"})

@app.websocket("/ws/capture")
async def websocket_capture(websocket: WebSocket):
    await websocket.accept()
    logger.info("WebSocket connection established")
    
    frame_count = 0
    
    try:
        while True:
            data = await websocket.receive_text()
            frame_count += 1
            
            try:
                if ',' in data:
                    header, encoded = data.split(",", 1)
                else:
                    encoded = data
                
                image_data = base64.b64decode(encoded)
                image = Image.open(io.BytesIO(image_data)).convert('RGB')
                
                image_cv = np.array(image)
                image_cv = cv2.cvtColor(image_cv, cv2.COLOR_RGB2BGR)
                
                results = detect_faces_and_emotions(image_cv)
                
                response = {
                    "faces": results,
                    "total_faces": len(results),
                    "frame_count": frame_count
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