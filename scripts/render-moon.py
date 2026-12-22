"""Render the still moons in src/assets/images from NASA's CGI Moon Kit.

Usage: python render-moon.py <lroc_color_poles_4k.tif> <ldem_16_uint.tif> <out>
Needs numpy and pillow. Sources: https://svs.gsfc.nasa.gov/4720/

Shading is Lommel-Seeliger rather than Lambert. Lunar dust scatters light back
the way it came, so a full moon is nearly as bright at the edge as the middle.
Lambert shading darkens the edge and makes it look like a ball. Surface normals
come from the laser altimeter map, which is what raises craters along the
terminator.

The site uses the quarter render at 480px (moon-half.webp) and the full one at
120px (moon-full-stop.webp).
"""
import sys
import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
albedo_path, dem_path, out = sys.argv[1:4]
albedo = np.asarray(Image.open(albedo_path).convert("RGB")).astype(np.float32) / 255
dem = np.asarray(Image.open(dem_path)).astype(np.float32) / 2000 - 10  # km

SIZE, SS = 1000, 2
N = SIZE * SS
RADIUS_KM = 1737.4
RELIEF = 1.6  # Exaggerated so that craters survive at page size.


def sample(img, lat, lon):
    h, w = img.shape[:2]
    x = (lon / (2 * np.pi) + 0.5) * w - 0.5
    y = np.clip((0.5 - lat / np.pi) * h - 0.5, 0, h - 1.001)
    x0, y0 = np.floor(x).astype(int), np.floor(y).astype(int)
    fx, fy = x - x0, y - y0
    if img.ndim == 3:
        fx, fy = fx[..., None], fy[..., None]
    a, b = img[y0, x0 % w], img[y0, (x0 + 1) % w]
    c, d = img[y0 + 1, x0 % w], img[y0 + 1, (x0 + 1) % w]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


axis = (np.arange(N) + 0.5) / N * 2 - 1
x, y = np.meshgrid(axis, -axis)
r = np.sqrt(x * x + y * y)
z = np.sqrt(np.clip(1 - r * r, 0, 1))
lat, lon = np.arcsin(np.clip(y, -1, 1)), np.arctan2(x, np.maximum(z, 1e-6))
colour = sample(albedo, lat, lon)
colour = colour / np.percentile(colour[r < 0.98], 99.5)

step = np.radians(0.09)
east = (sample(dem, lat, lon + step) - sample(dem, lat, lon - step)) / (
    2 * step * RADIUS_KM * np.maximum(np.cos(lat), 0.15))
north = (sample(dem, np.clip(lat + step, -1.57, 1.57), lon)
         - sample(dem, np.clip(lat - step, -1.57, 1.57), lon)) / (2 * step * RADIUS_KM)
normal = np.stack([x, y, z], -1)
e = np.stack([np.cos(lon), np.zeros_like(lon), -np.sin(lon)], -1)
n = np.stack([-np.sin(lat) * np.sin(lon), np.cos(lat), -np.sin(lat) * np.cos(lon)], -1)
bumped = normal - RELIEF * (east[..., None] * e + north[..., None] * n)
bumped /= np.linalg.norm(bumped, axis=-1, keepdims=True)

for name, lit in dict(full=1.0, gibbous=0.8, quarter=0.5, crescent=0.16, new=0.0).items():
    phase = np.arccos(2 * lit - 1)  # Sun-moon-viewer angle; lit = (1 + cos) / 2
    sun = np.array([np.sin(phase), 0, np.cos(phase)])
    smooth = normal @ sun
    mu0 = np.clip(bumped @ sun, 0, 1) * np.clip(smooth / 0.03, 0, 1)
    mu = np.clip(bumped[..., 2], 0.02, 1)
    light = 2 * mu0 / (mu0 + mu + 1e-6)
    image = np.clip(colour * light[..., None], 0, 1)
    image = image * 1.0 + colour * np.array([0.035, 0.042, 0.055]) * (light[..., None] < 0.05)
    alpha = np.clip((1 - r) * N / 2, 0, 1)
    rgba = np.concatenate([np.clip(image, 0, 1), alpha[..., None]], -1)
    small = Image.fromarray((rgba * 255).astype(np.uint8), "RGBA").resize((SIZE, SIZE), Image.LANCZOS)
    small.save(f"{out}/moon-{name}.webp", quality=82, method=6)
    disc = r < 1
    print(f"{name:9} asked {lit:.2f}  geometric lit area {(smooth[disc] > 0).mean():.3f}")
