# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Restore the missing weight names of the two older variable font subsets.

Run python3 _redesign/_tools/repair-names.py on the original or repaired files.
Each first cut omitted name 17. The corresponding fvar instance has the
exact same name. Point STAT at that label, leaving the files' licences
and the complete glyph data in place. Reproduced with fontTools 4.61.1 and
Brotli 1.2.1. Future subsets keep all the referenced names in letters.cut.
"""
from io import BytesIO
from pathlib import Path

from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[1]
FONTS = (
    ("fireworks/assets/site/type/kalnia.woff2", 100, "Thin"),
    ("marble/assets/site/type/signika.woff2", 300, "Light"),
)


def repair(source, weight, label):
    original = TTFont(BytesIO(source), recalcTimestamp=False)
    before = {tag: original.getTableData(tag) for tag in original.reader.keys()}
    names = original["name"]
    values = original["STAT"].table.AxisValueArray.AxisValue
    axes = original["STAT"].table.DesignAxisRecord.Axis
    value, = (v for v in values if v.Format == 1 and v.Value == weight and axes[v.AxisIndex].AxisTag == "wght")
    instance, = (i for i in original["fvar"].instances if i.coordinates == {"wght": weight})
    wanted = instance.subfamilyNameID
    if names.getDebugName(wanted) != label:
        raise ValueError(f"Expected weight {weight} to be named {label}")
    if value.ValueNameID == wanted:
        return source
    if value.ValueNameID != 17 or names.getDebugName(17):
        raise ValueError("This is not the original missing STAT reference")
    value.ValueNameID = wanted

    out = BytesIO()
    original.save(out)
    proof = TTFont(BytesIO(out.getvalue()), recalcTimestamp=False)
    # Compare every decompressed table, including glyf, gvar, fvar and
    # metrics. Only the name ID and the global checksum can differ.
    if set(proof.reader.keys()) != set(before):
        raise ValueError("Unexpected change to the table directory")
    for tag, data in before.items():
        encoded = proof.getTableData(tag)
        if tag == "head":
            data, encoded = data[:8] + data[12:], encoded[:8] + encoded[12:]
        if tag == "STAT":
            data = original.getTableData(tag)
        if data != encoded:
            raise ValueError(f"Unexpected change to {tag}")
    return out.getvalue()


if __name__ == "__main__":
    for name, weight, label in FONTS:
        font = ROOT / name
        data = font.read_bytes()
        fixed = repair(data, weight, label)
        if fixed != data:
            font.write_bytes(fixed)
            print("Repaired", name)
