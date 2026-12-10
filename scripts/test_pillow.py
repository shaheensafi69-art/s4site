import os, time
from PIL import Image
from concurrent.futures import ProcessPoolExecutor

def convert_img(fname):
    src = os.path.join('/tmp/test_jpg', fname)
    dst = os.path.join('/tmp/test_webp', fname.replace('.jpg', '.webp'))
    im = Image.open(src)
    im.save(dst, 'WEBP', quality=82, method=4)

if __name__ == '__main__':
    files = sorted([f for f in os.listdir('/tmp/test_jpg') if f.endswith('.jpg')])[:50]
    t0 = time.time()
    with ProcessPoolExecutor() as executor:
        list(executor.map(convert_img, files))
    t1 = time.time()
    print(f"50 images converted in {t1 - t0:.2f} seconds!")
