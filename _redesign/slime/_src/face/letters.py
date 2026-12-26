# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""The letters as lines, before anything has grown along them. A letter is a width and a list of strokes; a stroke is a list of points.
y goes up from the baseline. r is half as thick as a line, so that the outline of an x ends at the baseline and at x height."""
import math

r = 47
LOW, X, CAP, ASC, DESC = r, 500 - r, 700 - r, 740 - r, -205 + r
MID = (LOW + X) / 2
RX, RY = 178, (X - LOW) / 2  # the round part of a small letter


def arc(x, y, rx, ry, a, b):
    n = max(6, int(abs(b - a) / 6))
    at = [math.radians(a + (b - a) * i / n) for i in range(n + 1)]
    return [(x + rx * math.cos(t), y + ry * math.sin(t)) for t in at]


def bend(*p):
    """a smooth line through a few points"""
    out = [p[0]]
    for i in range(len(p) - 1):
        a, b, c, d = p[max(0, i - 1)], p[i], p[i + 1], p[min(len(p) - 1, i + 2)]
        for j in range(1, 11):
            t = j / 10
            out.append(tuple(b[k] + 0.5 * t * (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k]))) for k in (0, 1)))
    return out


ring = lambda x=RX, y=MID, rx=RX, ry=RY: arc(x, y, rx, ry, 0, 360)
stem = lambda x, a, b: [(x, a), (x, b)]
dot = lambda x, y: [(x, y), (x + 0.1, y)]
W = RX * 2


def arch(x, w, foot=LOW):
    """out of a stem, over, and down"""
    return [(x, X - 175)] + arc(x + w / 2, X - w * 0.52, w / 2, w * 0.52, 165, 0) + [(x + w, foot)]


small = {
    'a': (W, [ring(), stem(W, X, LOW)]),
    'b': (W, [ring(), stem(0, ASC, LOW)]),
    'c': (300, [arc(RX, MID, RX, RY, 48, 312)]),
    'd': (W, [ring(), stem(W, ASC, LOW)]),
    'e': (W - 4, [[(6, MID + 6), (W - 4, MID + 6)], arc(RX, MID, RX, RY, 2, 318)]),
    'f': (215, [bend((230, ASC - 8), (150, ASC - 6), (92, ASC - 60), (84, ASC - 160)) + [(84, LOW)], [(0, X - 4), (205, X - 4)]]),
    'g': (W, [ring(), stem(W, X, -40) + bend((W, -40), (W - 24, DESC + 40), (W * 0.52, DESC), (30, DESC + 26))[1:]]),
    'h': (330, [stem(0, ASC, LOW), arch(0, 330)]),
    'i': (0, [stem(0, X, LOW), dot(0, 645)]),
    'j': (70, [stem(70, X, -50) + bend((70, -50), (52, DESC + 34), (0, DESC), (-46, DESC + 10))[1:], dot(70, 645)]),
    'k': (300, [stem(0, ASC, LOW), [(286, X), (0, 200)], [(108, 296), (300, LOW)]]),
    'l': (84, [stem(0, ASC, 150) + bend((0, 150), (10, 78), (44, LOW + 2), (92, LOW + 4))[1:]]),
    'm': (560, [stem(0, X, LOW), arch(0, 280), arch(280, 280)]),
    'n': (330, [stem(0, X, LOW), arch(0, 330)]),
    'o': (W, [ring()]),
    'p': (W, [ring(), stem(0, X, DESC)]),
    'q': (W, [ring(), stem(W, X, DESC)]),
    'r': (200, [stem(0, X, LOW), bend((0, X - 190), (34, X - 84), (110, X - 14), (212, X - 12))]),
    's': (290, [bend((276, X - 66), (206, X - 6), (110, X - 6), (34, X - 62), (40, MID + 52), (142, MID), (252, MID - 50), (262, LOW + 62), (186, LOW + 4), (84, LOW + 4), (6, LOW + 66))]),
    't': (210, [stem(84, 640, 150) + bend((84, 150), (96, 78), (140, LOW + 2), (212, LOW + 14))[1:], [(0, X - 4), (205, X - 4)]]),
    'u': (330, [[(0, X)] + arc(165, LOW + 172, 165, 172, 180, 345) + [(330, LOW + 175)], stem(330, X, LOW)]),
    'v': (326, [[(0, X), (163, LOW), (326, X)]]),
    'w': (500, [[(0, X), (125, LOW), (250, X - 70), (375, LOW), (500, X)]]),
    'x': (310, [[(0, X), (310, LOW)], [(310, X), (0, LOW)]]),
    'y': (330, [[(0, X), (170, LOW + 10)], [(330, X), (170, LOW + 10)] + bend((170, LOW + 10), (118, -90), (62, DESC + 12), (-22, DESC + 6))[1:]]),
    'z': (290, [[(10, X), (284, X), (0, LOW), (294, LOW)]]),
}
CM = (LOW + CAP) / 2


def bowl(top, low, w):
    ry = (top - low) / 2
    return [(0, top), (w - ry * 0.92, top)] + arc(w - ry * 0.92, (top + low) / 2, ry * 0.92, ry, 90, -90) + [(0, low)]


big = {
    'A': (440, [[(0, LOW), (220, CAP), (440, LOW)], [(78, 236), (362, 236)]]),
    'B': (370, [stem(0, CAP, LOW), bowl(CAP, CM + 26, 330), bowl(CM + 26, LOW, 372)]),
    'C': (440, [arc(270, CM, 270, CAP - CM, 48, 312)]),
    'D': (430, [stem(0, CAP, LOW), bowl(CAP, LOW, 440)]),
    'E': (320, [[(320, CAP), (0, CAP), (0, LOW), (320, LOW)], [(0, CM + 10), (270, CM + 10)]]),
    'F': (310, [[(312, CAP), (0, CAP), (0, LOW)], [(0, CM - 6), (262, CM - 6)]]),
    'G': (470, [arc(270, CM, 270, CAP - CM, 48, 352) + [(502, CM - 20), (316, CM - 20)]]),
    'H': (410, [stem(0, CAP, LOW), stem(410, CAP, LOW), [(0, CM), (410, CM)]]),
    'I': (0, [stem(0, CAP, LOW)]),
    'J': (290, [stem(290, CAP, 210) + arc(145, 206, 145, 163, 0, -170)[1:]]),
    'K': (390, [stem(0, CAP, LOW), [(376, CAP), (0, 268)], [(130, 384), (394, LOW)]]),
    'L': (300, [[(0, CAP), (0, LOW), (300, LOW)]]),
    'M': (510, [[(0, LOW), (24, CAP), (255, 210), (486, CAP), (510, LOW)]]),
    'N': (420, [[(0, LOW), (0, CAP), (420, LOW), (420, CAP)]]),
    'O': (550, [ring(275, CM, 275, CAP - CM)]),
    'P': (350, [stem(0, CAP, LOW), bowl(CAP, 284, 366)]),
    'Q': (550, [ring(275, CM, 275, CAP - CM), [(330, 196), (524, 20)]]),
    'R': (376, [stem(0, CAP, LOW), bowl(CAP, 296, 360), [(150, 296), (380, LOW)]]),
    'S': (380, [bend((362, CAP - 88), (276, CAP - 6), (150, CAP - 4), (38, CAP - 84), (50, CM + 74), (186, CM), (336, CM - 66), (352, LOW + 92), (248, LOW + 4), (112, LOW + 4), (4, LOW + 90))]),
    'T': (420, [[(0, CAP), (420, CAP)], stem(210, CAP, LOW)]),
    'U': (410, [[(0, CAP), (0, 246)] + arc(205, 246, 205, 203, 180, 360) + [(410, CAP)]]),
    'V': (430, [[(0, CAP), (215, LOW), (430, CAP)]]),
    'W': (650, [[(0, CAP), (160, LOW), (325, CAP - 90), (490, LOW), (650, CAP)]]),
    'X': (400, [[(0, CAP), (400, LOW)], [(400, CAP), (0, LOW)]]),
    'Y': (400, [[(0, CAP), (200, CM - 20), (400, CAP)], stem(200, CM - 20, LOW)]),
    'Z': (380, [[(10, CAP), (372, CAP), (0, LOW), (384, LOW)]]),
}
figures = {
    '0': (390, [ring(195, CM, 195, CAP - CM)]),
    '1': (150, [[(0, CAP - 120), (150, CAP), (150, LOW)]]),
    '2': (350, [bend((8, CAP - 130), (62, CAP - 26), (180, CAP), (306, CAP - 60), (322, CAP - 190), (230, 290), (0, LOW)) + [(356, LOW)]]),
    '3': (350, [bend((12, CAP - 70), (100, CAP - 2), (230, CAP - 8), (306, CAP - 100), (270, CM + 80), (150, CM + 26)), bend((150, CM + 26), (290, CM - 12), (346, 206), (270, LOW + 36), (140, LOW), (4, LOW + 80))]),
    '4': (390, [[(268, LOW), (268, CAP), (0, 216), (392, 216)]]),
    '5': (350, [[(312, CAP), (52, CAP), (30, CM + 20)] + bend((30, CM + 20), (170, CM + 70), (318, CM - 20), (336, 196), (246, LOW + 14), (110, LOW), (0, LOW + 76))[1:]]),
    '6': (360, [ring(182, 226, 182, 183), bend((2, 250), (24, 430), (120, 590), (276, CAP))]),
    '7': (350, [[(0, CAP), (350, CAP), (110, LOW)]]),
    '8': (360, [ring(180, CAP - 142, 150, 142), ring(180, LOW + 165, 182, 165)]),
    '9': (360, [ring(182, CAP - 183, 182, 183), bend((362, CAP - 206), (340, 270), (244, 110), (88, LOW))]),
}
signs = {
    '.': (0, [dot(0, LOW)]),
    ',': (20, [bend((24, LOW + 6), (22, -20), (-14, -84))]),
    ':': (0, [dot(0, LOW), dot(0, X - 20)]),
    ';': (20, [bend((24, LOW + 6), (22, -20), (-14, -84)), dot(22, X - 20)]),
    '!': (0, [stem(0, CAP, 236), dot(0, LOW)]),
    '?': (290, [bend((0, CAP - 120), (60, CAP - 16), (170, CAP), (276, CAP - 78), (258, CAP - 214), (152, 330), (146, 236)), dot(146, LOW)]),
    '’': (20, [bend((24, CAP + 6), (22, CAP - 40), (-10, CAP - 116))]),
    '‘': (20, [bend((-10, CAP - 110), (-8, CAP - 60), (24, CAP + 12))]),
    "'": (0, [stem(0, CAP + 6, CAP - 110)]),
    '"': (130, [stem(0, CAP + 6, CAP - 110), stem(130, CAP + 6, CAP - 110)]),
    '(': (110, [bend((110, ASC + 10), (24, 520), (0, 290), (24, 60), (110, -130))]),
    ')': (110, [bend((0, ASC + 10), (86, 520), (110, 290), (86, 60), (0, -130))]),
    '-': (190, [[(0, 262), (190, 262)]]),
    '–': (360, [[(0, 262), (360, 262)]]),
    '/': (260, [[(0, -60), (260, ASC)]]),
    '+': (300, [[(0, 300), (300, 300)], stem(150, 450, 150)]),
    '&': (440, [bend((440, LOW), (280, 210), (120, 440), (96, 560), (170, CAP), (268, CAP - 40), (268, CAP - 160), (130, 370), (20, 250), (14, 130), (110, LOW), (250, LOW + 20), (370, 150), (420, 290))]),
    '…': (380, [dot(0, LOW), dot(190, LOW), dot(380, LOW)]),
}
signs['“'] = (170, signs['‘'][1] + [[(x + 150, y) for x, y in signs['‘'][1][0]]])
signs['”'] = (170, signs['’'][1] + [[(x + 150, y) for x, y in signs['’'][1][0]]])
letters = {**small, **big, **figures, **signs}
marks = {
    '\u0301': [[(-26, 0), (44, 74)]],
    '\u0300': [[(26, 0), (-44, 74)]],
    '\u0302': [[(-84, 0), (0, 74), (84, 0)]],
    '\u0308': [dot(-84, 30), dot(84, 30)],
    '\u0303': [bend((-100, 6), (-44, 46), (44, 10), (100, 50))],
    '\u030a': [ring(0, 48, 46, 46)],
}
for both in 'éèêëáàâäåãíìîïóòôöõúùûüñÉÈÊÁÀÂÄÅÓÒÔÖÚÙÛÜÑ':
    import unicodedata
    base, mark = unicodedata.normalize('NFD', both)
    w, lines = letters[base]
    if base == 'i':
        lines = lines[:1]
    up = (CAP if base.isupper() else X) + 142
    letters[both] = (w, lines + [[(x + w / 2, y + up) for x, y in q] for q in marks[mark]])
letters['ç'] = (300, small['c'][1] + [bend((RX, LOW), (RX + 22, -50), (RX - 40, -100))])
