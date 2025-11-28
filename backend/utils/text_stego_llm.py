"""
LLM-Based Text Steganography Module
Uses Gemini API to generate natural-sounding cover text with embedded encrypted secret
"""
import os
import base64
from typing import Optional
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from google import genai


# Zero-width characters for encoding
ZWJ = '\u200d'      # Zero-width joiner
ZWNJ = '\u200c'     # Zero-width non-joiner
ZWS = '\u200b'      # Zero-width space
WJ = '\u2060'       # Word joiner


def derive_key(password: str, salt: Optional[bytes] = None) -> tuple:
    """Derive a 256-bit key from password using PBKDF2"""
    if salt is None:
        salt = os.urandom(16)
    
    kdf = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=32,
        salt=salt,
        iterations=100000,
    )
    key = kdf.derive(password.encode())
    return key, salt


def encrypt_payload(plaintext: str, password: str) -> bytes:
    """Encrypt payload using AES-GCM, return raw bytes"""
    key, salt = derive_key(password)
    aesgcm = AESGCM(key)
    nonce = os.urandom(12)
    ciphertext = aesgcm.encrypt(nonce, plaintext.encode('utf-8'), None)
    payload = salt + nonce + ciphertext
    return payload


def decrypt_payload(encrypted_bytes: bytes, password: str) -> str:
    """Decrypt payload using AES-GCM"""
    try:
        salt = encrypted_bytes[:16]
        nonce = encrypted_bytes[16:28]
        ciphertext = encrypted_bytes[28:]
        
        key, _ = derive_key(password, salt)
        aesgcm = AESGCM(key)
        plaintext = aesgcm.decrypt(nonce, ciphertext, None)
        return plaintext.decode('utf-8')
    except Exception as e:
        raise ValueError(f"Decryption failed: incorrect key or corrupted data")


def bytes_to_zero_width_encoding(data: bytes) -> str:
    """Encode bytes as zero-width characters (2 bits per character using 4 characters)"""
    binary = ''.join(format(b, '08b') for b in data)
    zero_width_chars = [ZWJ, ZWNJ, ZWS, WJ]
    
    encoded = ''
    for i in range(0, len(binary), 2):
        two_bits = binary[i:i+2]
        index = int(two_bits, 2)
        encoded += zero_width_chars[index]
    
    return encoded


def zero_width_encoding_to_bytes(encoded: str) -> bytes:
    """Decode zero-width characters back to bytes"""
    zero_width_chars = [ZWJ, ZWNJ, ZWS, WJ]
    char_to_index = {c: i for i, c in enumerate(zero_width_chars)}
    
    binary = ''
    for c in encoded:
        if c in char_to_index:
            binary += format(char_to_index[c], '02b')
    
    # Convert binary to bytes
    bytes_list = []
    for i in range(0, len(binary), 8):
        byte_bits = binary[i:i+8]
        if len(byte_bits) == 8:
            bytes_list.append(int(byte_bits, 2))
    
    return bytes(bytes_list)


def embed_payload_in_text(cover_text: str, encrypted_payload: bytes) -> str:
    """Embed encrypted payload into cover text using zero-width characters"""
    # Encode payload as zero-width characters
    encoded_payload = bytes_to_zero_width_encoding(encrypted_payload)
    
    # Insert at the end of the cover text (invisible to the eye)
    return cover_text + encoded_payload


def extract_payload_from_text(stego_text: str) -> bytes:
    """Extract encrypted payload from cover text"""
    zero_width_chars = [ZWJ, ZWNJ, ZWS, WJ]
    
    # Find and extract all zero-width characters from the end
    extracted = ''
    for c in stego_text:
        if c in zero_width_chars:
            extracted += c
    
    if not extracted:
        raise ValueError("No embedded payload found in text")
    
    # Decode back to bytes
    return zero_width_encoding_to_bytes(extracted)


def generate_cover_text_with_llm(category: str) -> str:
    """Use Gemini to generate cover text"""
    client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY"))
    
    categories = {
        "Travel": "A travel blog post about an exotic destination",
        "Educational": "An educational article about science or history",
        "Moral": "A moral fable or life lesson story",
        "Historical": "A historical account or interesting historical fact"
    }
    
    category_desc = categories.get(category, categories["Travel"])
    
    prompt = f"""Generate a {category_desc} (100-150 words) that sounds natural and engaging.
Make sure the text flows naturally and reads like authentic content. 
The text will be used as cover text for steganography."""
    
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt
    )
    
    if response.text:
        return response.text
    return f"Default {category} story."


def encrypt_text_llm(secret_message: str, password: str, category: str = "Travel") -> str:
    """
    Encrypt secret message and generate LLM cover text with embedded encrypted payload
    
    Returns:
        Stego text (cover text with embedded encrypted secret)
    """
    # Encrypt the secret message
    encrypted_payload = encrypt_payload(secret_message, password)
    
    # Generate cover text using LLM
    cover_text = generate_cover_text_with_llm(category)
    
    # Embed encrypted payload into cover text
    stego_text = embed_payload_in_text(cover_text, encrypted_payload)
    
    return stego_text


def decrypt_text_llm(stego_text: str, password: str) -> str:
    """
    Decrypt secret message from stego text
    
    Args:
        stego_text: The cover text with embedded encrypted secret
        password: The decryption password
    
    Returns:
        Decrypted secret message
    """
    # Extract encrypted payload from stego text
    encrypted_payload = extract_payload_from_text(stego_text)
    
    # Decrypt the payload
    return decrypt_payload(encrypted_payload, password)
