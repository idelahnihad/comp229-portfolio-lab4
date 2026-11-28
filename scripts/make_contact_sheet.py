from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parents[1]
files = sorted((root / "snapshots").glob("*.png"))
thumb_w, thumb_h, label_h = 700, 520, 36
rows = (len(files) + 1) // 2
sheet = Image.new("RGB", (thumb_w * 2, (thumb_h + label_h) * rows), "#e9efec")
draw = ImageDraw.Draw(sheet)
font = ImageFont.load_default(size=20)

for index, file in enumerate(files):
    image = Image.open(file).convert("RGB")
    image.thumbnail((thumb_w - 16, thumb_h - 16))
    x = (index % 2) * thumb_w
    y = (index // 2) * (thumb_h + label_h)
    sheet.paste(image, (x + (thumb_w - image.width) // 2, y + 8))
    draw.text((x + 12, y + thumb_h + 6), file.name, fill="#17282b", font=font)

output = root / "snapshots" / "contact-sheet.jpg"
sheet.save(output, quality=88, optimize=True)
print(output)
