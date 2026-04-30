import os
from PIL import Image
import glob

def compress_images(folder):
    images = glob.glob(os.path.join(folder, "*.jpg"))
    for img_path in images:
        try:
            img = Image.open(img_path)
            # Reduce resolution to 50%
            new_size = (int(img.width * 0.5), int(img.height * 0.5))
            img = img.resize(new_size, Image.Resampling.LANCZOS)
            # Save with lower quality
            img.save(img_path, "JPEG", optimize=True, quality=60)
            print(f"Compressed {img_path}")
        except Exception as e:
            print(f"Failed to compress {img_path}: {e}")

compress_images("images/ai")
