import base64
import hashlib
import json
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes

from app.core.config import get_settings

settings = get_settings()


def _key() -> bytes:
    return hashlib.sha256(settings.encryption_secret.encode("utf-8")).digest()


def decrypt_json(value: str) -> dict:
    raw = base64.b64decode(value)
    iv = raw[:16]
    tag = raw[16:32]
    encrypted = raw[32:]

    decryptor = Cipher(algorithms.AES(_key()), modes.GCM(iv, tag)).decryptor()
    decrypted = decryptor.update(encrypted) + decryptor.finalize()
    return json.loads(decrypted.decode("utf-8"))
