#!/usr/bin/env python3
"""Generate favicons and social share images from the Kora brand mark.

Run manually after a brand change; the outputs are committed under public/:

    python3 scripts/generate-brand-assets.py

Pillow is the only dependency, and text is drawn with Liberation fonts
(metric-compatible stand-ins for the site's serif/mono display faces).
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
SOURCE_ICON = ROOT / "public" / "brand" / "kora-icon-dark.png"
PUBLIC = ROOT / "public"
SOCIAL = PUBLIC / "social"

BG = (19, 28, 43)          # --bg dark
INK = (240, 240, 245)
INK_2 = (168, 178, 196)
ACCENT = (255, 179, 217)   # --accent (Kora pink)
ACCENT_2 = (196, 181, 253) # --accent-2 (lavender)
HAIR = (46, 58, 80)

DISPLAY_BOLD = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"
DISPLAY = "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"
MONO = "/usr/share/fonts/truetype/liberation/LiberationMono-Regular.ttf"
MONO_BOLD = "/usr/share/fonts/truetype/liberation/LiberationMono-Bold.ttf"

OG_SIZE = (1200, 630)

# eyebrow, headline (list of lines), supporting line
OG_PAGES = {
    "og-default": ("KORA BY SELA", ["Sistemas internos", "y webs a medida."], "Dashboards · backends · automatizaciones"),
    "og-home": ("KORA BY SELA // OPERACIONES", ["Tu sistema interno,", "funcionando en semanas."], "Precio cerrado · entrega en 2-4 semanas"),
    "og-projects": ("KORA BY SELA // CASOS", ["Sistemas en", "producción."], "Portales, apps móviles e infraestructura en uso"),
    "og-about": ("KORA BY SELA // SOBRE", ["Jose,", "alias Sela."], "Soporte técnico, producción y sistemas a medida"),
    "og-contact": ("KORA BY SELA // CONTACTO", ["Cotiza", "tu sistema."], "Alcance, precio y tiempo · respuesta en <24h"),
    "og-case-fares": ("KORA BY SELA // CASO", ["FARES: cuatro etapas,", "una relación de años."], "Web · portal · app móvil offline-first · infraestructura"),
    "og-case-contago": ("KORA BY SELA // CASO", ["ContaGO: portal", "contable automatizado."], "Causación de documentos · APIs de Siigo, Drive y Sheets"),
    "og-demos": ("KORA BY SELA // DEMOS", ["Cómo se ve", "lo que construyo."], "Dashboard · automatización · roles · CMS"),
}


def _glyph():
    """The brand mark cropped to its glyph, plus a transparency mask."""
    img = Image.open(SOURCE_ICON).convert("RGB")
    source_bg = img.getpixel((4, 4))
    mask = Image.new("L", img.size)
    mask.putdata([0 if pixel == source_bg else 255 for pixel in img.getdata()])

    box = mask.getbbox()
    return img.crop(box), mask.crop(box), source_bg


def trimmed_mark(padding_ratio=0.10, background=None):
    """Square tile of the brand mark, evenly padded, on `background`."""
    glyph, mask, source_bg = _glyph()
    fill = background or source_bg

    side = max(glyph.size)
    pad = int(side * padding_ratio)
    canvas = Image.new("RGB", (side + 2 * pad, side + 2 * pad), fill)
    canvas.paste(glyph, ((canvas.width - glyph.width) // 2, (canvas.height - glyph.height) // 2), mask)
    return canvas


def write_icons():
    mark = trimmed_mark()

    # Multi-resolution .ico for legacy tab/bookmark rendering.
    ico_sizes = [(16, 16), (32, 32), (48, 48), (64, 64)]
    mark.resize((256, 256), Image.LANCZOS).save(PUBLIC / "favicon.ico", sizes=ico_sizes)

    for size, name in [(32, "favicon-32x32.png"), (96, "favicon-96x96.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        mark.resize((size, size), Image.LANCZOS).save(PUBLIC / name, optimize=True)

    # Maskable icon: extra safe-zone padding so Android can crop it to any shape.
    maskable = trimmed_mark(padding_ratio=0.30).resize((512, 512), Image.LANCZOS)
    maskable.save(PUBLIC / "icon-512-maskable.png", optimize=True)


def fit_font(draw, text, path, start, max_width):
    size = start
    while size > 20:
        font = ImageFont.truetype(path, size)
        if draw.textlength(text, font=font) <= max_width:
            return font
        size -= 2
    return ImageFont.truetype(path, 20)


def write_og_image(name, eyebrow, headline, support):
    img = Image.new("RGB", OG_SIZE, BG)
    draw = ImageDraw.Draw(img)

    margin = 72
    inner = OG_SIZE[0] - margin * 2

    # Frame + corner ticks, echoing the site's panel treatment.
    draw.rectangle([margin - 24, margin - 24, OG_SIZE[0] - margin + 24, OG_SIZE[1] - margin + 24], outline=HAIR, width=2)
    for cx, cy in [(margin - 24, margin - 24), (OG_SIZE[0] - margin + 24, margin - 24), (margin - 24, OG_SIZE[1] - margin + 24), (OG_SIZE[0] - margin + 24, OG_SIZE[1] - margin + 24)]:
        draw.line([cx - 10, cy, cx + 10, cy], fill=ACCENT, width=3)
        draw.line([cx, cy - 10, cx, cy + 10], fill=ACCENT, width=3)

    mark = trimmed_mark(padding_ratio=0.06, background=BG).resize((96, 96), Image.LANCZOS)
    img.paste(mark, (margin, margin))

    eyebrow_font = ImageFont.truetype(MONO_BOLD, 22)
    draw.text((margin + 124, margin + 34), eyebrow, font=eyebrow_font, fill=ACCENT_2)

    y = 260
    for line in headline:
        font = fit_font(draw, line, DISPLAY_BOLD, 76, inner)
        draw.text((margin, y), line, font=font, fill=INK)
        y += font.size + 14

    support_font = fit_font(draw, support, DISPLAY, 29, inner)
    draw.text((margin, y + 18), support, font=support_font, fill=INK_2)

    footer_font = ImageFont.truetype(MONO, 24)
    footer = "korabysela.dev"
    draw.text((margin, OG_SIZE[1] - margin - 12), footer, font=footer_font, fill=ACCENT)

    status = "BOGOTÁ · REMOTO LATAM"
    status_font = ImageFont.truetype(MONO, 22)
    draw.text(
        (OG_SIZE[0] - margin - draw.textlength(status, font=status_font), OG_SIZE[1] - margin - 10),
        status,
        font=status_font,
        fill=INK_2,
    )

    SOCIAL.mkdir(parents=True, exist_ok=True)
    img.save(SOCIAL / f"{name}.png", optimize=True)


def main():
    write_icons()
    for name, (eyebrow, headline, support) in OG_PAGES.items():
        write_og_image(name, eyebrow, headline, support)
    print(f"brand assets: {len(OG_PAGES)} social images + 8 icons written")


if __name__ == "__main__":
    main()
