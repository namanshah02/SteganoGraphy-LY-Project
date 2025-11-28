"""
Text Steganography Module
Uses AES-GCM encryption for secure text-based steganography.
Encrypts text and encodes it within carrier text using zero-width characters.
"""
import os
import hashlib
import base64
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC


def derive_key(password: str, salt: bytes = None) -> tuple:
    """
    Derive a 256-bit key from a password using PBKDF2.
    
    Args:
        password: User password
        salt: Optional salt (generates new one if not provided)
    
    Returns:
        Tuple of (derived_key, salt)
    """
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


def encrypt_text_aes_gcm(plaintext: str, password: str) -> str:
    """
    Encrypt text using AES-GCM.
    
    Args:
        plaintext: Text to encrypt
        password: Encryption password
    
    Returns:
        Base64-encoded encrypted payload (salt + nonce + ciphertext + tag)
    """
    key, salt = derive_key(password)
    
    aesgcm = AESGCM(key)
    nonce = os.urandom(12)
    
    ciphertext = aesgcm.encrypt(nonce, plaintext.encode('utf-8'), None)
    
    payload = salt + nonce + ciphertext
    return base64.b64encode(payload).decode('utf-8')


def decrypt_text_aes_gcm(encrypted_payload: str, password: str) -> str:
    """
    Decrypt text using AES-GCM.
    
    Args:
        encrypted_payload: Base64-encoded encrypted payload
        password: Decryption password
    
    Returns:
        Decrypted plaintext
    """
    try:
        payload = base64.b64decode(encrypted_payload.encode('utf-8'))
        
        salt = payload[:16]
        nonce = payload[16:28]
        ciphertext = payload[28:]
        
        key, _ = derive_key(password, salt)
        
        aesgcm = AESGCM(key)
        plaintext = aesgcm.decrypt(nonce, ciphertext, None)
        
        return plaintext.decode('utf-8')
    except Exception as e:
        raise ValueError(f"Decryption failed: incorrect key or corrupted data")


ZERO_WIDTH_CHARS = {
    '0': '\u200b',
    '1': '\u200c',
}


def text_to_binary(text: str) -> str:
    """Convert text to binary string"""
    return ''.join(format(ord(char), '08b') for char in text)


def binary_to_text(binary: str) -> str:
    """Convert binary string to text"""
    chars = []
    for i in range(0, len(binary), 8):
        byte = binary[i:i+8]
        if len(byte) == 8:
            chars.append(chr(int(byte, 2)))
    return ''.join(chars)


def encode_in_carrier(encrypted_payload: str, carrier_text: str) -> str:
    """
    Encode encrypted payload within carrier text using zero-width characters.
    
    Args:
        encrypted_payload: Base64-encoded encrypted data
        carrier_text: Cover text to hide the payload in
    
    Returns:
        Carrier text with hidden payload
    """
    binary = text_to_binary(encrypted_payload)
    
    length_prefix = format(len(binary), '032b')
    full_binary = length_prefix + binary
    
    hidden = ''.join(ZERO_WIDTH_CHARS[bit] for bit in full_binary)
    
    if len(carrier_text) > 0:
        mid_point = len(carrier_text) // 2
        result = carrier_text[:mid_point] + hidden + carrier_text[mid_point:]
    else:
        result = hidden
    
    return result


def decode_from_carrier(stego_text: str) -> str:
    """
    Extract encrypted payload from carrier text.
    
    Args:
        stego_text: Text with hidden payload
    
    Returns:
        Extracted encrypted payload
    """
    binary = ''
    for char in stego_text:
        if char == '\u200b':
            binary += '0'
        elif char == '\u200c':
            binary += '1'
    
    if len(binary) < 32:
        raise ValueError("No hidden data found or data corrupted")
    
    length = int(binary[:32], 2)
    
    if length > len(binary) - 32 or length < 1:
        raise ValueError("Invalid data length or corrupted data")
    
    payload_binary = binary[32:32 + length]
    
    encrypted_payload = binary_to_text(payload_binary)
    
    return encrypted_payload


def encrypt_text_stego(secret_text: str, carrier_text: str, password: str) -> str:
    """
    Full text steganography encryption pipeline.
    
    Args:
        secret_text: Secret message to hide
        carrier_text: Cover text
        password: Encryption password
    
    Returns:
        Stego text with hidden encrypted message
    """
    encrypted_payload = encrypt_text_aes_gcm(secret_text, password)
    stego_text = encode_in_carrier(encrypted_payload, carrier_text)
    return stego_text


def decrypt_text_stego(stego_text: str, password: str) -> str:
    """
    Full text steganography decryption pipeline.
    
    Args:
        stego_text: Text with hidden encrypted message
        password: Decryption password
    
    Returns:
        Decrypted secret message
    """
    encrypted_payload = decode_from_carrier(stego_text)
    secret_text = decrypt_text_aes_gcm(encrypted_payload, password)
    return secret_text
