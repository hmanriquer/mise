"""Build the overviews.

    python3 make_overviews.py      -> OVERVIEW.png, the 20 locked v1 shots (2026-11-20)
    python3 make_overviews.py v2   -> OVERVIEW-v2.png, the 40 v2 shots (2026-12-04)

The v1 overview is never rebuilt by the v2 run, so the locked set stays byte-identical.
"""
from __future__ import annotations

import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

DIR = Path(__file__).resolve().parent
SHOTS = DIR / "shots"
OUT = DIR / "OVERVIEW.png"
OUT_V2 = DIR / "OVERVIEW-v2.png"

# Rows of (label, filename)
ROWS = [
    [
        ("Entrar · PC", "login-pc.png"),
        ("Inicio · PC", "inicio-pc.png"),
        ("Tablero · PC", "tablero-pc.png"),
        ("Vender · PC", "vender-pc.png"),
        ("Cobro · PC", "cobro-pc.png"),
    ],
    [
        ("Entrar · tablet", "login-tablet.png"),
        ("Inicio · tablet", "inicio-tablet.png"),
        ("Tablero · tablet", "tablero-tablet.png"),
        ("Vender · tablet", "vender-tablet.png"),
        ("Cobro · tablet", "cobro-tablet.png"),
    ],
    [
        ("Vender, catálogo · PC", "vender-grid-pc.png"),
        ("Vender, catálogo · tablet", "vender-grid-tablet.png"),
        ("Vender, DiDi · PC", "vender-didi-pc.png"),
        ("Vender, DiDi · tablet", "vender-didi-tablet.png"),
        ("Cobro DiDi · PC", "cobro-didi-pc.png"),
    ],
    [
        ("Cobro DiDi · tablet", "cobro-didi-tablet.png"),
        ("Entrar, contraseña · PC", "login-password-pc.png"),
        ("Entrar, contraseña · tablet", "login-password-tablet.png"),
        ("Inicio sin conexión · PC", "inicio-offline-pc.png"),
        ("Inicio sin conexión · tablet", "inicio-offline-tablet.png"),
    ],
]

V2_STATES = [
    ("Pedidos", "pedidos"),
    ("Pedido, detalle", "pedidos-detalle"),
    ("Anular pedido", "pedidos-anular"),
    ("Pedido anulado", "pedidos-anulado"),
    ("Pedidos sin conexión", "pedidos-offline"),
    ("Exportar CSV", "exportar"),
    ("Exportar, otro rango", "exportar-rango"),
    ("Exportar en Tablero", "exportar-tablero"),
    ("Gastos", "gastos"),
    ("Registrar gasto", "gastos-nuevo"),
    ("Gasto, conflicto", "gastos-conflicto"),
    ("Catálogo", "catalogo"),
    ("Editar producto", "catalogo-editar"),
    ("Producto, conflicto", "catalogo-conflicto"),
    ("Sugerir costos", "catalogo-sugerir"),
    ("Sugerir, faltan datos", "catalogo-sugerir-insuficiente"),
    ("Ajustes, negocio", "ajustes"),
    ("Ajustes, impresora", "ajustes-impresora"),
    ("Ajustes, dispositivos", "ajustes-dispositivos"),
    ("Ajustes, seguridad", "ajustes-seguridad"),
]

# Two states per row: PC then tablet for each.
ROWS_V2 = [
    [
        (f"{label} · {device}", f"{name}-{suffix}.png")
        for label, name in pair
        for device, suffix in (("PC", "pc"), ("tablet", "tablet"))
    ]
    for pair in zip(V2_STATES[0::2], V2_STATES[1::2])
]

THUMB_W = 480
PAD = 28
GAP = 16
LABEL_H = 32
TITLE_H = 72
BG = (247, 247, 248)
FG = (30, 24, 32)
MUTED = (90, 80, 92)
CARD = (255, 255, 255)


def font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for path in candidates:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def thumb(path: Path, width: int) -> Image.Image:
    im = Image.open(path).convert("RGB")
    ratio = width / im.width
    return im.resize((width, max(1, int(im.height * ratio))), Image.Resampling.LANCZOS)


def build(rows, out: Path, title: str, subtitle: str) -> None:
    thumbs = []
    for row in rows:
        items = []
        for label, name in row:
            im = thumb(SHOTS / name, THUMB_W)
            items.append((label, im))
        thumbs.append(items)

    row_heights = [max(im.height for _, im in row) + LABEL_H + GAP for row in thumbs]
    cols = max(len(row) for row in thumbs)
    width = PAD * 2 + cols * THUMB_W + (cols - 1) * GAP
    height = TITLE_H + PAD + sum(row_heights) + PAD

    canvas = Image.new("RGB", (width, height), BG)
    draw = ImageDraw.Draw(canvas)
    title_font = font(26, bold=True)
    sub_font = font(14)
    label_font = font(13, bold=True)

    draw.text((PAD, 22), title, font=title_font, fill=FG)
    draw.text((PAD, 54), subtitle, font=sub_font, fill=MUTED)

    y = TITLE_H
    for row in thumbs:
        x = PAD
        for label, im in row:
            # card backdrop
            card = Image.new("RGB", (im.width + 2, im.height + 2), (220, 218, 222))
            canvas.paste(card, (x, y + LABEL_H))
            canvas.paste(im, (x + 1, y + LABEL_H + 1))
            draw.text((x, y + 8), label, font=label_font, fill=FG)
            x += THUMB_W + GAP
        y += max(im.height for _, im in row) + LABEL_H + GAP

    canvas.save(out, "PNG", optimize=True)
    print("wrote", out, canvas.size)


def main() -> None:
    if sys.argv[1:] == ["v2"]:
        build(
            ROWS_V2,
            OUT_V2,
            "Mise · Reina de Espadas · mocks v2 (2026-12-04)",
            "Pedidos, Exportar CSV, Gastos, Catálogo y Ajustes en PC 1366×768 y tablet 1280×800.",
        )
        return
    build(
        ROWS,
        OUT,
        "Mise · Reina de Espadas",
        "Cinco pantallas en PC 1366×768 y tablet 1280×800, con variantes de catálogo, DiDi, contraseña y sin conexión.",
    )


if __name__ == "__main__":
    main()
