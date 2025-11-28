"""
API Routes for the Unified Steganography Platform
Provides endpoints for Image, Text, and Video steganography
"""
from flask import session, request, jsonify, Response, send_from_directory
import os
from app import app, db
from replit_auth import require_login, make_replit_blueprint
from flask_login import current_user

from utils.stegastamp import encrypt_lsb, decrypt_lsb
from utils.coverless import generate_synthetic_image, extract_from_synthetic_image
from utils.text_stego import encrypt_text_stego, decrypt_text_stego
from utils.text_stego_llm import encrypt_text_llm, decrypt_text_llm
from utils.video_stego import embed_in_video_metadata, extract_from_video_metadata, get_video_info

app.register_blueprint(make_replit_blueprint(), url_prefix="/auth")


@app.before_request
def make_session_permanent():
    session.permanent = True


@app.route('/')
def index():
    return send_from_directory('../frontend/dist', 'index.html')


@app.route('/<path:path>')
def serve_static(path):
    if os.path.exists(os.path.join('../frontend/dist', path)):
        return send_from_directory('../frontend/dist', path)
    return send_from_directory('../frontend/dist', 'index.html')


@app.route('/api/health')
def health():
    """Health check endpoint"""
    return jsonify({
        "status": "online",
        "service": "Unified Steganography Platform",
        "modules": ["Image", "Text", "Video"]
    })


@app.route('/api/user')
def get_user():
    """Get current user info"""
    if current_user.is_authenticated:
        return jsonify({
            "authenticated": True,
            "user": {
                "id": current_user.id,
                "email": current_user.email,
                "first_name": current_user.first_name,
                "last_name": current_user.last_name,
                "profile_image_url": current_user.profile_image_url
            }
        })
    return jsonify({"authenticated": False, "user": None})


@app.route('/api/encrypt/stegastamp', methods=['POST'])
def encrypt_stegastamp():
    """
    Encrypt secret text into a cover image using StegaStamp (LSB) method
    """
    if 'cover_image' not in request.files:
        return jsonify({"error": "Cover image is required"}), 400
    
    cover_image = request.files['cover_image']
    secret_text = request.form.get('secret_text', '')
    key = request.form.get('key', '')
    
    if not key or len(key) < 4:
        return jsonify({"error": "Encryption key must be at least 4 characters"}), 400
    
    if not secret_text:
        return jsonify({"error": "Secret text cannot be empty"}), 400
    
    try:
        cover_bytes = cover_image.read()
        
        if len(cover_bytes) == 0:
            return jsonify({"error": "Cover image is empty"}), 400
        
        stego_bytes = encrypt_lsb(cover_bytes, secret_text, key)
        
        return Response(
            stego_bytes,
            mimetype="image/png",
            headers={
                "Content-Disposition": "attachment; filename=stego_image.png",
                "Cache-Control": "no-cache, no-store, must-revalidate"
            }
        )
    
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": f"Encryption failed: {str(e)}"}), 500


@app.route('/api/decrypt/stegastamp', methods=['POST'])
def decrypt_stegastamp():
    """
    Decrypt secret text from a stego image using StegaStamp (LSB) method
    """
    if 'stego_image' not in request.files:
        return jsonify({"error": "Stego image is required"}), 400
    
    stego_image = request.files['stego_image']
    key = request.form.get('key', '')
    
    if not key or len(key) < 4:
        return jsonify({"error": "Decryption key must be at least 4 characters"}), 400
    
    try:
        stego_bytes = stego_image.read()
        
        if len(stego_bytes) == 0:
            return jsonify({"error": "Stego image is empty"}), 400
        
        secret_text = decrypt_lsb(stego_bytes, key)
        
        return jsonify({
            "success": True,
            "secret_text": secret_text
        })
    
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": f"Decryption failed: {str(e)}"}), 500


@app.route('/api/encrypt/coverless', methods=['POST'])
def encrypt_coverless():
    """
    Generate synthetic image encoding secret text using Coverless method
    """
    secret_text = request.form.get('secret_text', '')
    key = request.form.get('key', '')
    
    if not key or len(key) < 4:
        return jsonify({"error": "Encryption key must be at least 4 characters"}), 400
    
    if not secret_text:
        return jsonify({"error": "Secret text cannot be empty"}), 400
    
    try:
        synthetic_image = generate_synthetic_image(secret_text, key)
        
        return Response(
            synthetic_image,
            mimetype="image/png",
            headers={
                "Content-Disposition": "attachment; filename=coverless_image.png",
                "Cache-Control": "no-cache, no-store, must-revalidate"
            }
        )
    
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": f"Generation failed: {str(e)}"}), 500


@app.route('/api/decrypt/coverless', methods=['POST'])
def decrypt_coverless():
    """
    Extract secret text from a synthetic image using Coverless method
    """
    if 'generated_image' not in request.files:
        return jsonify({"error": "Generated image is required"}), 400
    
    generated_image = request.files['generated_image']
    key = request.form.get('key', '')
    
    if not key or len(key) < 4:
        return jsonify({"error": "Decryption key must be at least 4 characters"}), 400
    
    try:
        image_bytes = generated_image.read()
        
        if len(image_bytes) == 0:
            return jsonify({"error": "Generated image is empty"}), 400
        
        secret_text = extract_from_synthetic_image(image_bytes, key)
        
        return jsonify({
            "success": True,
            "secret_text": secret_text
        })
    
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": f"Extraction failed: {str(e)}"}), 500


@app.route('/api/encrypt/text', methods=['POST'])
def encrypt_text():
    """
    Encrypt secret text and embed in carrier text using zero-width characters
    """
    data = request.get_json() or {}
    secret_text = data.get('secret_text', request.form.get('secret_text', ''))
    carrier_text = data.get('carrier_text', request.form.get('carrier_text', ''))
    key = data.get('key', request.form.get('key', ''))
    
    if not key or len(key) < 4:
        return jsonify({"error": "Encryption key must be at least 4 characters"}), 400
    
    if not secret_text:
        return jsonify({"error": "Secret text cannot be empty"}), 400
    
    if not carrier_text:
        return jsonify({"error": "Carrier text cannot be empty"}), 400
    
    try:
        stego_text = encrypt_text_stego(secret_text, carrier_text, key)
        
        return jsonify({
            "success": True,
            "stego_text": stego_text,
            "carrier_length": len(carrier_text),
            "stego_length": len(stego_text)
        })
    
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": f"Encryption failed: {str(e)}"}), 500


@app.route('/api/decrypt/text', methods=['POST'])
def decrypt_text():
    """
    Extract and decrypt secret text from stego text
    """
    data = request.get_json() or {}
    stego_text = data.get('stego_text', request.form.get('stego_text', ''))
    key = data.get('key', request.form.get('key', ''))
    
    if not key or len(key) < 4:
        return jsonify({"error": "Decryption key must be at least 4 characters"}), 400
    
    if not stego_text:
        return jsonify({"error": "Stego text cannot be empty"}), 400
    
    try:
        secret_text = decrypt_text_stego(stego_text, key)
        
        return jsonify({
            "success": True,
            "secret_text": secret_text
        })
    
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": f"Decryption failed: {str(e)}"}), 500


@app.route('/api/encrypt/text-llm', methods=['POST'])
def encrypt_text_llm_route():
    """
    Encrypt secret text and generate LLM cover text with embedded payload
    """
    data = request.get_json() or {}
    secret_text = data.get('secret_text', request.form.get('secret_text', ''))
    key = data.get('key', request.form.get('key', ''))
    category = data.get('category', request.form.get('category', 'Travel'))
    
    if not key or len(key) < 4:
        return jsonify({"error": "Encryption key must be at least 4 characters"}), 400
    
    if not secret_text:
        return jsonify({"error": "Secret text cannot be empty"}), 400
    
    try:
        stego_text = encrypt_text_llm(secret_text, key, category)
        
        return jsonify({
            "success": True,
            "stego_text": stego_text,
            "category": category
        })
    
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": f"Encryption failed: {str(e)}"}), 500


@app.route('/api/decrypt/text-llm', methods=['POST'])
def decrypt_text_llm_route():
    """
    Decrypt secret text from stego text with embedded payload
    """
    data = request.get_json() or {}
    stego_text = data.get('stego_text', request.form.get('stego_text', ''))
    key = data.get('key', request.form.get('key', ''))
    
    if not key or len(key) < 4:
        return jsonify({"error": "Decryption key must be at least 4 characters"}), 400
    
    if not stego_text:
        return jsonify({"error": "Stego text cannot be empty"}), 400
    
    try:
        secret_text = decrypt_text_llm(stego_text, key)
        
        return jsonify({
            "success": True,
            "secret_text": secret_text
        })
    
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": f"Decryption failed: {str(e)}"}), 500


@app.route('/api/encrypt/video', methods=['POST'])
def encrypt_video():
    """
    Embed secret message in video metadata using VSTM method
    """
    if 'video' not in request.files:
        return jsonify({"error": "Video file is required"}), 400
    
    video = request.files['video']
    secret_text = request.form.get('secret_text', '')
    key = request.form.get('key', '')
    
    if not secret_text:
        return jsonify({"error": "Secret message cannot be empty"}), 400
    
    try:
        video_bytes = video.read()
        
        if len(video_bytes) == 0:
            return jsonify({"error": "Video file is empty"}), 400
        
        stego_video = embed_in_video_metadata(video_bytes, secret_text, key if key else None)
        
        original_filename = video.filename or 'video.mp4'
        base_name = os.path.splitext(original_filename)[0]
        extension = os.path.splitext(original_filename)[1] or '.mp4'
        
        return Response(
            stego_video,
            mimetype="video/mp4",
            headers={
                "Content-Disposition": f"attachment; filename=vstm_{base_name}{extension}",
                "Cache-Control": "no-cache, no-store, must-revalidate"
            }
        )
    
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": f"Embedding failed: {str(e)}"}), 500


@app.route('/api/decrypt/video', methods=['POST'])
def decrypt_video():
    """
    Extract secret message from video metadata using VSTM method
    """
    if 'video' not in request.files:
        return jsonify({"error": "Video file is required"}), 400
    
    video = request.files['video']
    key = request.form.get('key', '')
    
    try:
        video_bytes = video.read()
        
        if len(video_bytes) == 0:
            return jsonify({"error": "Video file is empty"}), 400
        
        secret_text = extract_from_video_metadata(video_bytes, key if key else None)
        
        return jsonify({
            "success": True,
            "secret_text": secret_text
        })
    
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": f"Extraction failed: {str(e)}"}), 500


@app.route('/api/video/info', methods=['POST'])
def video_info():
    """
    Get information about a video file
    """
    if 'video' not in request.files:
        return jsonify({"error": "Video file is required"}), 400
    
    video = request.files['video']
    
    try:
        video_bytes = video.read()
        info = get_video_info(video_bytes)
        
        return jsonify({
            "success": True,
            "info": info
        })
    
    except Exception as e:
        return jsonify({"error": f"Failed to get video info: {str(e)}"}), 500


with app.app_context():
    import models
    db.create_all()
