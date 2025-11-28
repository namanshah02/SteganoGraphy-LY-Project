"""
Coverless Steganography - Image Synthesis Method
Generates synthetic images that encode secret data through visual patterns.
Uses a deterministic pattern-based approach controlled by the encryption key.
"""
import io
import hashlib
import numpy as np
from PIL import Image, ImageDraw


def hash_key(key: str) -> bytes:
    """Generate a consistent hash from the encryption key"""
    return hashlib.sha256(key.encode()).digest()


def text_to_binary(text: str) -> str:
    """Convert text to binary string"""
    return ''.join(format(ord(char), '08b') for char in text)


def binary_to_text(binary: str) -> str:
    """Convert binary string to text"""
    chars = [binary[i:i+8] for i in range(0, len(binary), 8)]
    return ''.join(chr(int(char, 2)) for char in chars if len(char) == 8)


def generate_synthetic_image(secret_text: str, key: str, size: tuple = (512, 512)) -> bytes:
    """
    Generate a synthetic image encoding the secret data.
    Uses geometric patterns controlled by the key and data.
    
    Args:
        secret_text: Secret message to encode
        key: Encryption key
        size: Output image size (width, height)
    
    Returns:
        Generated PNG image as bytes
    """
    key_hash = hash_key(key)
    
    secret_bytes = secret_text.encode('utf-8')
    secret_length = len(secret_bytes)
    
    if secret_length > 1000:
        raise ValueError(f"Secret data too large. Max 1000 bytes, got {secret_length} bytes")
    
    binary_data = text_to_binary(secret_text)
    
    length_binary = format(secret_length, '032b')
    full_data = length_binary + binary_data
    
    key_stream = (key_hash * ((len(full_data) // len(key_hash)) + 1))[:len(full_data)]
    encrypted_bits = ''.join(str(int(bit) ^ ((k >> (i % 8)) & 1)) 
                              for i, (bit, k) in enumerate(zip(full_data, key_stream)))
    
    width, height = size
    img = Image.new('RGB', (width, height), color='white')
    draw = ImageDraw.Draw(img)
    
    base_seed = int.from_bytes(key_hash[:4], 'big')
    np.random.seed(base_seed % (2**31))
    
    background_color = tuple(np.random.randint(200, 256, 3).tolist())
    img = Image.new('RGB', (width, height), color=background_color)
    draw = ImageDraw.Draw(img)
    
    bit_idx = 0
    total_bits = len(encrypted_bits)
    
    for _ in range(min(150, total_bits // 4)):
        if bit_idx + 3 >= total_bits:
            break
            
        bits = encrypted_bits[bit_idx:bit_idx+4]
        bit_idx += 4
        
        shape_type = int(bits[:2], 2)
        
        x = (int(bits[2:], 2) + np.random.randint(0, 100)) % (width - 50)
        y = (int(bits[2:], 2) * 13 + np.random.randint(0, 100)) % (height - 50)
        
        size_val = 20 + (int(bits, 2) % 30)
        
        color_r = (int(bits, 2) * 17) % 200
        color_g = (int(bits, 2) * 37) % 200
        color_b = (int(bits, 2) * 53) % 200
        color = (color_r, color_g, color_b)
        
        if shape_type == 0:
            draw.ellipse([x, y, x + size_val, y + size_val], fill=color, outline=color)
        elif shape_type == 1:
            draw.rectangle([x, y, x + size_val, y + size_val], fill=color, outline=color)
        elif shape_type == 2:
            points = [(x, y + size_val), (x + size_val//2, y), (x + size_val, y + size_val)]
            draw.polygon(points, fill=color, outline=color)
        else:
            draw.line([x, y, x + size_val, y + size_val], fill=color, width=2)
    
    img_array = np.array(img)
    for i, bit in enumerate(encrypted_bits):
        if i >= width * height * 3:
            break
        y_pos = i // (width * 3)
        x_pos = (i % (width * 3)) // 3
        channel = i % 3
        
        if y_pos < height and x_pos < width:
            img_array[y_pos, x_pos, channel] = (img_array[y_pos, x_pos, channel] & 0xFE) | int(bit)
    
    result_img = Image.fromarray(img_array.astype('uint8'), 'RGB')
    
    output = io.BytesIO()
    result_img.save(output, format='PNG')
    return output.getvalue()


def extract_from_synthetic_image(image_bytes: bytes, key: str) -> str:
    """
    Extract secret data from a synthetic image.
    
    Args:
        image_bytes: Generated image as bytes
        key: Decryption key (must match encryption key)
    
    Returns:
        Decrypted secret message
    """
    img = Image.open(io.BytesIO(image_bytes)).convert('RGB')
    width, height = img.size
    
    key_hash = hash_key(key)
    
    img_array = np.array(img)
    flat_array = img_array.flatten()
    
    max_bits = min(len(flat_array), 10000)
    encrypted_bits = ''.join(str(flat_array[i] & 1) for i in range(max_bits))
    
    key_stream = (key_hash * ((len(encrypted_bits) // len(key_hash)) + 1))[:len(encrypted_bits)]
    decrypted_bits = ''.join(str(int(bit) ^ ((k >> (i % 8)) & 1)) 
                              for i, (bit, k) in enumerate(zip(encrypted_bits, key_stream)))
    
    length_bits = decrypted_bits[:32]
    secret_length = int(length_bits, 2)
    
    if secret_length > 1000 or secret_length < 1:
        raise ValueError("Decryption failed: incorrect key or corrupted data")
    
    data_bits = decrypted_bits[32:32 + secret_length * 8]
    
    if len(data_bits) < secret_length * 8:
        raise ValueError("Decryption failed: insufficient data")
    
    secret_text = binary_to_text(data_bits)
    
    return secret_text
