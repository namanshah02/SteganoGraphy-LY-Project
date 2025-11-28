"""
StegaStamp-style steganography using LSB (Least Significant Bit) encoding.
Hides secret data in the least significant bits of image pixels.
"""
import io
import hashlib
from PIL import Image
import numpy as np


def hash_key(key: str) -> bytes:
    """Generate a consistent hash from the encryption key"""
    return hashlib.sha256(key.encode()).digest()


def encrypt_lsb(cover_image_bytes: bytes, secret_text: str, key: str) -> bytes:
    """
    Encrypt secret text into a cover image using LSB steganography.
    
    Args:
        cover_image_bytes: Original cover image as bytes
        secret_text: Secret message to hide
        key: Encryption key for XOR operation
    
    Returns:
        Stego image as PNG bytes
    """
    cover = Image.open(io.BytesIO(cover_image_bytes)).convert('RGB')
    width, height = cover.size
    
    key_hash = hash_key(key)
    
    secret_bytes = secret_text.encode('utf-8')
    secret_length = len(secret_bytes)
    
    max_bytes = (width * height * 3) // 8
    if secret_length > max_bytes - 4:
        raise ValueError(f"Secret data too large. Max {max_bytes - 4} bytes, got {secret_length} bytes")
    
    length_bytes = secret_length.to_bytes(4, byteorder='big')
    data_to_hide = length_bytes + secret_bytes
    
    key_stream = (key_hash * ((len(data_to_hide) // len(key_hash)) + 1))[:len(data_to_hide)]
    encrypted_data = bytes([d ^ k for d, k in zip(data_to_hide, key_stream)])
    
    binary_data = ''.join(format(byte, '08b') for byte in encrypted_data)
    
    img_array = np.array(cover)
    flat_array = img_array.flatten()
    
    for i, bit in enumerate(binary_data):
        flat_array[i] = (flat_array[i] & 0xFE) | int(bit)
    
    stego_array = flat_array.reshape(img_array.shape)
    stego_image = Image.fromarray(stego_array.astype('uint8'), 'RGB')
    
    output = io.BytesIO()
    stego_image.save(output, format='PNG')
    return output.getvalue()


def decrypt_lsb(stego_image_bytes: bytes, key: str) -> str:
    """
    Extract secret text from a stego image using LSB steganography.
    
    Args:
        stego_image_bytes: Stego image as bytes
        key: Decryption key (must match encryption key)
    
    Returns:
        Decrypted secret message
    """
    stego = Image.open(io.BytesIO(stego_image_bytes)).convert('RGB')
    
    key_hash = hash_key(key)
    
    img_array = np.array(stego)
    flat_array = img_array.flatten()
    
    max_bytes = len(flat_array) // 8
    
    binary_data = ''.join(str(flat_array[i] & 1) for i in range(max_bytes * 8))
    
    encrypted_bytes = bytes([int(binary_data[i:i+8], 2) for i in range(0, len(binary_data), 8)])
    
    key_stream = (key_hash * ((len(encrypted_bytes) // len(key_hash)) + 1))[:len(encrypted_bytes)]
    decrypted_bytes = bytes([d ^ k for d, k in zip(encrypted_bytes, key_stream)])
    
    length_bytes = decrypted_bytes[:4]
    secret_length = int.from_bytes(length_bytes, byteorder='big')
    
    if secret_length > len(encrypted_bytes) - 4 or secret_length < 1:
        raise ValueError("Decryption failed: incorrect key or corrupted data")
    
    secret_bytes = decrypted_bytes[4:4+secret_length]
    
    try:
        return secret_bytes.decode('utf-8')
    except UnicodeDecodeError:
        raise ValueError("Decryption failed: incorrect key or corrupted data")
