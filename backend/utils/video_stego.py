"""
Video Steganography Through Metadata (VSTM)
Embeds secret messages in video metadata without pixel modification.
Perfect fidelity preservation - video quality remains unchanged.
"""
import io
import base64
import hashlib


def xor_encrypt_decrypt(text: str, key: str) -> str:
    """
    XOR encryption/decryption for additional security layer.
    
    Args:
        text: Text to encrypt/decrypt
        key: Encryption key
    
    Returns:
        XOR-processed text
    """
    if not key:
        return text
    result = ''
    for i, char in enumerate(text):
        result += chr(ord(char) ^ ord(key[i % len(key)]))
    return result


def encode_to_base64(text: str) -> str:
    """Encode text to Base64 for safe transport"""
    return base64.b64encode(text.encode('utf-8')).decode('utf-8')


def decode_from_base64(base64_text: str) -> str:
    """Decode text from Base64"""
    return base64.b64decode(base64_text.encode('utf-8')).decode('utf-8')


def embed_in_video_metadata(video_bytes: bytes, message: str, key: str = None) -> bytes:
    """
    Embed a secret message in video metadata.
    
    The message is encrypted with XOR if a key is provided,
    then encoded in Base64 and appended to the video file
    with a VSTM marker for extraction.
    
    Args:
        video_bytes: Original video file as bytes
        message: Secret message to hide
        key: Optional encryption key
    
    Returns:
        Video bytes with embedded metadata
    """
    encrypted_msg = xor_encrypt_decrypt(message, key) if key else message
    encoded_msg = encode_to_base64(encrypted_msg)
    
    metadata = f"VSTM_DATA:{encoded_msg}"
    metadata_bytes = metadata.encode('utf-8')
    
    metadata_length = len(metadata_bytes)
    length_bytes = metadata_length.to_bytes(8, byteorder='big')
    
    result = bytearray(video_bytes)
    result.extend(metadata_bytes)
    result.extend(length_bytes)
    
    return bytes(result)


def extract_from_video_metadata(video_bytes: bytes, key: str = None) -> str:
    """
    Extract secret message from video metadata.
    
    Args:
        video_bytes: Video file with embedded metadata
        key: Optional decryption key (must match encryption key)
    
    Returns:
        Extracted secret message
    """
    if len(video_bytes) < 8:
        raise ValueError("Invalid video file or no metadata found")
    
    length_bytes = video_bytes[-8:]
    metadata_length = int.from_bytes(length_bytes, byteorder='big')
    
    if metadata_length <= 0 or metadata_length > len(video_bytes) - 8:
        raise ValueError("No VSTM metadata found in this video")
    
    metadata_start = len(video_bytes) - 8 - metadata_length
    metadata_bytes = video_bytes[metadata_start:metadata_start + metadata_length]
    metadata_string = metadata_bytes.decode('utf-8')
    
    if not metadata_string.startswith('VSTM_DATA:'):
        raise ValueError("No VSTM metadata found in this video")
    
    encoded_msg = metadata_string[10:]
    decoded_msg = decode_from_base64(encoded_msg)
    final_msg = xor_encrypt_decrypt(decoded_msg, key) if key else decoded_msg
    
    return final_msg


def get_video_info(video_bytes: bytes) -> dict:
    """
    Get basic information about a video file.
    
    Args:
        video_bytes: Video file as bytes
    
    Returns:
        Dictionary with video info
    """
    size_mb = len(video_bytes) / (1024 * 1024)
    
    has_vstm = False
    try:
        length_bytes = video_bytes[-8:]
        metadata_length = int.from_bytes(length_bytes, byteorder='big')
        if metadata_length > 0 and metadata_length < len(video_bytes) - 8:
            metadata_start = len(video_bytes) - 8 - metadata_length
            metadata_bytes = video_bytes[metadata_start:metadata_start + metadata_length]
            metadata_string = metadata_bytes.decode('utf-8')
            has_vstm = metadata_string.startswith('VSTM_DATA:')
    except:
        pass
    
    return {
        "size_bytes": len(video_bytes),
        "size_mb": round(size_mb, 2),
        "has_vstm_data": has_vstm
    }
