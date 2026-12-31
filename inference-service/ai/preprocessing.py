import io
import numpy as np
from PIL import Image, UnidentifiedImageError
from torchvision import transforms

class InvalidImage(Exception):
    def __init__(self, code: str, message_en: str, message_bn: str):
        self.code, self.message_en, self.message_bn = code, message_en, message_bn

def build_transform(cfg):
    return transforms.Compose([
        transforms.Resize(tuple(cfg["input_size"])),
        transforms.ToTensor(),
        transforms.Normalize(cfg["normalize_mean"], cfg["normalize_std"])])

def load_and_validate(data: bytes, cfg: dict) -> Image.Image:
    if len(data) > cfg["max_upload_mb"] * 1024 * 1024:
        raise InvalidImage("too_large", f"Image is larger than {cfg['max_upload_mb']} MB.",
                           f"ছবির সাইজ {cfg['max_upload_mb']} MB এর বেশি।")
    try:
        img = Image.open(io.BytesIO(data)); img.verify()
        img = Image.open(io.BytesIO(data)).convert("RGB")
    except (UnidentifiedImageError, OSError):
        raise InvalidImage("not_image", "File is not a valid image.", "ফাইলটি সঠিক ছবি নয়।")
    if min(img.size) < cfg["min_image_side_px"]:
        raise InvalidImage("too_small", "Image resolution is too low.", "ছবির রেজোলিউশন খুব কম।")
    gray = np.asarray(img.convert("L"), dtype=np.float32)
    if gray.std() < 8:
        raise InvalidImage("blank", "Image looks blank or uniform.", "ছবিটি ফাঁকা বা একরঙা মনে হচ্ছে।")
    if gray.mean() < 25 or gray.mean() > 235:
        raise InvalidImage("bad_exposure", "Image is too dark or too bright.", "ছবিটি খুব অন্ধকার বা খুব উজ্জ্বল।")
    return img
