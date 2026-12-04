"""Визитка 90×50 мм под печать: фото, имя, возраст, ссылка, QR-код на сайт.

Запуск: ~/work/steam-market-research/.venv/bin/python ~/work/visitka/make.py
Результат (рядом со скриптом):
  vizitka.pdf      — одна визитка 90×50 мм (для типографии; вылеты не нужны: до края ничего не доходит)
  vizitka-a4.pdf   — лист A4, 10 визиток 2×5 с метками реза (для домашнего принтера, печать 100%)
"""
import os
from datetime import date

from reportlab.graphics import renderPDF
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing
from reportlab.lib.colors import HexColor, white
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

HERE = os.path.dirname(os.path.abspath(__file__))
URL = 'https://strokov.me'
LINK_TEXT = 'strokov.me'
NAME = ('Максим', 'Строков')
BORN = date(2004, 1, 18)

W, H = 90 * mm, 50 * mm
TEXT = HexColor('#1d1d1b')
MUTED = HexColor('#6b6a66')
ACCENT = HexColor('#2f5fd0')

pdfmetrics.registerFont(TTFont('Sans', '/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf'))
pdfmetrics.registerFont(TTFont('Sans-Bold', '/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf'))


def age_text(today: date) -> str:
    y = today.year - BORN.year - ((today.month, today.day) < (BORN.month, BORN.day))
    a, b = y % 100, y % 10
    word = 'лет' if 11 <= a <= 14 else 'год' if b == 1 else 'года' if 2 <= b <= 4 else 'лет'
    return f'{y} {word}'


def card(c: canvas.Canvas, x0: float, y0: float) -> None:
    """Рисует одну визитку, левый нижний угол в (x0, y0)."""
    c.saveState()
    c.translate(x0, y0)
    c.setFillColor(white)
    c.rect(0, 0, W, H, stroke=0, fill=1)

    # Фото 40×40 мм со скруглёнными углами
    m, ph = 5 * mm, 40 * mm
    c.saveState()
    p = c.beginPath()
    p.roundRect(m, m, ph, ph, 3 * mm)
    c.clipPath(p, stroke=0, fill=0)
    c.drawImage(ImageReader(os.path.join(HERE, 'photo.jpg')), m, m, ph, ph)
    c.restoreState()

    # Правая колонка
    x = m + ph + 5 * mm
    c.setFillColor(TEXT)
    c.setFont('Sans-Bold', 15)
    c.drawString(x, H - m - 5.2 * mm, NAME[0])
    c.drawString(x, H - m - 11.2 * mm, NAME[1])
    c.setFillColor(MUTED)
    c.setFont('Sans', 9)
    c.drawString(x, H - m - 17 * mm, age_text(date.today()))
    c.setFillColor(ACCENT)
    c.setFont('Sans-Bold', 9)
    c.drawString(x, H - m - 22.2 * mm, LINK_TEXT)

    # QR-код внизу колонки + подпись рядом
    q = 16 * mm
    w = QrCodeWidget(URL, barLevel='M')
    bx0, by0, bx1, by1 = w.getBounds()
    d = Drawing(q, q, transform=[q / (bx1 - bx0), 0, 0, q / (by1 - by0), 0, 0])
    d.add(w)
    # у виджета есть свой белый отступ: сдвигаем, чтобы чёрные модули встали по краю колонки
    renderPDF.draw(d, c, x - 1.6 * mm, m - 1.6 * mm)
    c.setFillColor(MUTED)
    c.setFont('Sans', 6.5)
    tx = x + q + 0.6 * mm
    c.drawString(tx, m + 7.6 * mm, 'Наведи камеру —')
    c.drawString(tx, m + 4.8 * mm, 'там подробнее')
    c.restoreState()


def crop_marks(c: canvas.Canvas, x0: float, y0: float) -> None:
    """Метки реза у углов визитки (снаружи, 3 мм)."""
    c.setStrokeColor(HexColor('#999999'))
    c.setLineWidth(0.25)
    L, g = 3 * mm, 1 * mm
    for cx in (x0, x0 + W):
        for cy in (y0, y0 + H):
            sx = -1 if cx == x0 else 1
            sy = -1 if cy == y0 else 1
            c.line(cx + sx * g, cy, cx + sx * (g + L), cy)
            c.line(cx, cy + sy * g, cx, cy + sy * (g + L))


def main() -> None:
    one = canvas.Canvas(os.path.join(HERE, 'vizitka.pdf'), pagesize=(W, H))
    one.setTitle('Визитка — Максим Строков')
    card(one, 0, 0)
    one.showPage()
    one.save()

    sheet = canvas.Canvas(os.path.join(HERE, 'vizitka-a4.pdf'), pagesize=A4)
    sheet.setTitle('Визитки A4 — Максим Строков')
    pw, ph = A4
    cols, rows, gap = 2, 5, 6 * mm
    left = (pw - (cols * W + (cols - 1) * gap)) / 2
    bottom = (ph - (rows * H + (rows - 1) * gap)) / 2
    for r in range(rows):
        for col in range(cols):
            x, y = left + col * (W + gap), bottom + r * (H + gap)
            card(sheet, x, y)
            crop_marks(sheet, x, y)
    sheet.setFillColor(MUTED)
    sheet.setFont('Sans', 7)
    sheet.drawCentredString(pw / 2, 8 * mm, 'Печатать в масштабе 100% («фактический размер»), плотная бумага 250–300 г/м². Резать по меткам.')
    sheet.showPage()
    sheet.save()
    print('готово:', os.path.join(HERE, 'vizitka.pdf'), os.path.join(HERE, 'vizitka-a4.pdf'))


if __name__ == '__main__':
    main()
