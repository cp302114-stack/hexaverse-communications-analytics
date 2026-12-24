"""Build a Task 5 Subtask Word report from its Markdown source.

Usage (from the coding/ folder):
    python build-docx.py          # builds Subtask 1
    python build-docx.py 2        # builds Subtask 2
    python build-docx.py 3        # builds Subtask 3
    python build-docx.py 3-log    # builds the standalone Subtask 3 issue log
    python build-docx.py 4        # builds Subtask_4 report
    python build-docx.py 4-guide  # builds the Subtask 4 handover guide
    python build-docx.py 4-trial  # builds the Subtask 4 trial record
"""

import os
import re
import sys

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

SUBTASK = sys.argv[1] if len(sys.argv) > 1 else '1'

HERE = os.path.dirname(os.path.abspath(__file__))
DOCS_DIR = os.path.normpath(os.path.join(HERE, '..', 'docs'))
if SUBTASK == '3-log':
    SRC_MD = os.path.join(DOCS_DIR, 'Hexaverse_Milestone_2_Task_5_Subtask_3_Issue_Log.md')
    OUT_DOCX = os.path.join(DOCS_DIR, 'Hexaverse_Milestone_2_Task_5_Subtask_3_Issue_Log.docx')
elif SUBTASK == '4-guide':
    SRC_MD = os.path.join(DOCS_DIR, 'Hexaverse_Milestone_2_Task_5_Subtask_4_Handover_Guide.md')
    OUT_DOCX = os.path.join(DOCS_DIR, 'Hexaverse_Milestone_2_Task_5_Subtask_4_Handover_Guide.docx')
elif SUBTASK == '4-trial':
    SRC_MD = os.path.join(DOCS_DIR, 'Hexaverse_Milestone_2_Task_5_Subtask_4_Trial_Record.md')
    OUT_DOCX = os.path.join(DOCS_DIR, 'Hexaverse_Milestone_2_Task_5_Subtask_4_Trial_Record.docx')
else:
    SRC_MD = os.path.join(DOCS_DIR, f'Hexaverse_Milestone_2_Task_5_Subtask_{SUBTASK}.md')
    OUT_DOCX = os.path.join(DOCS_DIR, f'Hexaverse_Milestone_2_Task_5_Subtask_{SUBTASK}.docx')

GREEN_DARK = RGBColor(0x1F, 0x4E, 0x3D)
GREEN_MED = RGBColor(0x2E, 0x5E, 0x4E)
TEXT = RGBColor(0x1A, 0x1A, 0x1A)
GREY = RGBColor(0x55, 0x55, 0x55)
WARN = RGBColor(0x9C, 0x00, 0x06)

doc = Document()

for section in doc.sections:
    section.left_margin = Cm(2.0)
    section.right_margin = Cm(2.0)
    section.top_margin = Cm(1.8)
    section.bottom_margin = Cm(1.8)

INLINE_RE = re.compile(r'(\*\*.*?\*\*|`[^`]*`|\*[^*]+\*)')


def add_inline(paragraph, text, size=None, color=None, bold_all=False):
    for part in INLINE_RE.split(text):
        if not part:
            continue
        if part.startswith('**') and part.endswith('**') and len(part) >= 4:
            run = paragraph.add_run(part[2:-2])
            run.bold = True
        elif part.startswith('`') and part.endswith('`') and len(part) >= 2:
            run = paragraph.add_run(part[1:-1])
            run.font.name = 'Consolas'
            if size:
                run.font.size = Pt(max(7.5, size - 0.5))
            run.font.color.rgb = GREEN_MED
            continue
        elif part.startswith('*') and part.endswith('*') and len(part) >= 2:
            run = paragraph.add_run(part[1:-1])
            run.italic = True
        else:
            run = paragraph.add_run(part)
        if bold_all:
            run.bold = True
        if size:
            run.font.size = Pt(size)
        if color:
            run.font.color.rgb = color


def shade(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), fill)
    tc_pr.append(shd)


def parse_table_row(line):
    stripped = line.strip()
    if stripped.startswith('|'):
        stripped = stripped[1:]
    if stripped.endswith('|'):
        stripped = stripped[:-1]
    return [cell.strip() for cell in stripped.split('|')]


def add_table(rows):
    if not rows:
        return
    header = rows[0]
    data = rows[1:]
    ncols = len(header)
    table = doc.add_table(rows=1, cols=ncols)
    try:
        table.style = 'Table Grid'
    except Exception:
        pass
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = True

    for i, value in enumerate(header):
        cell = table.rows[0].cells[i]
        cell.text = ''
        paragraph = cell.paragraphs[0]
        paragraph.paragraph_format.space_after = Pt(0)
        add_inline(paragraph, value, size=8.5, color=RGBColor(0xFF, 0xFF, 0xFF), bold_all=True)
        shade(cell, '1F4E3D')

    for ridx, row in enumerate(data):
        cells = table.add_row().cells
        for i in range(ncols):
            value = row[i] if i < len(row) else ''
            cell = cells[i]
            cell.text = ''
            paragraph = cell.paragraphs[0]
            paragraph.paragraph_format.space_after = Pt(0)
            add_inline(paragraph, value, size=8.5, color=TEXT)
            if ridx % 2 == 1:
                shade(cell, 'F2F7F4')

    spacer = doc.add_paragraph()
    spacer.paragraph_format.space_after = Pt(2)


def add_code_block(code_lines):
    paragraph = doc.add_paragraph()
    paragraph.paragraph_format.left_indent = Cm(0.25)
    paragraph.paragraph_format.right_indent = Cm(0.1)
    paragraph.paragraph_format.space_before = Pt(2)
    paragraph.paragraph_format.space_after = Pt(6)
    paragraph.paragraph_format.line_spacing = 1.0
    p_pr = paragraph._p.get_or_add_pPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), 'F4F6F5')
    p_pr.append(shd)
    for i, line in enumerate(code_lines):
        run = paragraph.add_run(line if line else ' ')
        run.font.name = 'Consolas'
        run.font.size = Pt(7.5)
        run.font.color.rgb = TEXT
        if i < len(code_lines) - 1:
            run.add_break()


def add_image(alt, relative_path, width_cm=16.0):
    image_path = os.path.join(DOCS_DIR, relative_path)
    if not os.path.exists(image_path):
        raise FileNotFoundError(image_path)
    picture_paragraph = doc.add_paragraph()
    picture_paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    picture_paragraph.paragraph_format.space_after = Pt(2)
    picture_paragraph.add_run().add_picture(image_path, width=Cm(width_cm))
    caption = doc.add_paragraph()
    caption.alignment = WD_ALIGN_PARAGRAPH.CENTER
    caption.paragraph_format.space_after = Pt(8)
    run = caption.add_run(alt)
    run.italic = True
    run.font.size = Pt(8.5)
    run.font.color.rgb = GREY


def add_body(text, size=10.5, color=TEXT, justify=True):
    paragraph = doc.add_paragraph()
    if justify:
        paragraph.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    paragraph.paragraph_format.space_after = Pt(4)
    add_inline(paragraph, text, size=size, color=color)
    return paragraph


with open(SRC_MD, encoding='utf-8') as handle:
    md_lines = handle.read().splitlines()

# ---- Cover section: everything before the "**Document control**" line ----
cover = []
idx = 0
while idx < len(md_lines):
    line = md_lines[idx]
    if line.strip() == '**Document control**':
        break
    if line.strip():
        cover.append(line.strip())
    idx += 1

title_seen = 0
for entry in cover:
    if entry.startswith('### '):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_after = Pt(10)
        run = p.add_run(entry[4:].strip())
        run.font.size = Pt(12)
        run.font.color.rgb = GREY
    elif entry.startswith('## '):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(20)
        p.paragraph_format.space_after = Pt(4)
        run = p.add_run(entry[3:].strip())
        run.bold = True
        run.font.size = Pt(14)
        run.font.color.rgb = RGBColor(0x33, 0x33, 0x33)
    elif entry.startswith('# '):
        text = entry[2:].strip()
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        if title_seen == 0:
            p.paragraph_format.space_before = Pt(10)
            p.paragraph_format.space_after = Pt(4)
            run = p.add_run(text.upper())
            run.bold = True
            run.font.size = Pt(22)
            run.font.color.rgb = GREEN_DARK
        else:
            p.paragraph_format.space_before = Pt(14)
            p.paragraph_format.space_after = Pt(10)
            run = p.add_run(text)
            run.font.size = Pt(26)
            run.font.color.rgb = GREEN_DARK
        title_seen += 1
    elif entry.startswith('**') and entry.endswith('**'):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_after = Pt(4)
        run = p.add_run(entry.strip('*').strip())
        run.bold = True
        run.font.size = Pt(11)
        run.font.color.rgb = GREEN_MED

# ---- Document control heading and the rest of the document ----
control_heading = doc.add_paragraph('Document control')
control_heading.style = doc.styles['Heading 1']
idx += 1

in_code = False
code_lines = []
first_contents = True

while idx < len(md_lines):
    line = md_lines[idx]
    stripped = line.strip()

    if stripped.startswith('```'):
        if in_code:
            add_code_block(code_lines)
            code_lines = []
            in_code = False
        else:
            in_code = True
        idx += 1
        continue
    if in_code:
        code_lines.append(line)
        idx += 1
        continue

    if not stripped or stripped == '---':
        idx += 1
        continue

    if stripped.startswith('|'):
        rows = []
        while idx < len(md_lines) and md_lines[idx].strip().startswith('|'):
            cells = parse_table_row(md_lines[idx])
            if not all(re.fullmatch(r':?-{2,}:?', cell) for cell in cells if cell):
                rows.append(cells)
            idx += 1
        add_table(rows)
        continue

    image_match = re.fullmatch(r'!\[(.*?)\]\((.*?)\)', stripped)
    if image_match:
        add_image(image_match.group(1), image_match.group(2))
        idx += 1
        continue

    if stripped.startswith('#### '):
        heading = doc.add_paragraph(stripped[5:])
        heading.style = doc.styles['Heading 3']
    elif stripped.startswith('### '):
        heading = doc.add_paragraph(stripped[4:])
        heading.style = doc.styles['Heading 2']
    elif stripped.startswith('## '):
        title = stripped[3:]
        if title.lower() == 'contents' and first_contents:
            doc.add_page_break()
            first_contents = False
        heading = doc.add_paragraph(title)
        heading.style = doc.styles['Heading 1']
    elif stripped.startswith('# '):
        heading = doc.add_paragraph(stripped[2:])
        heading.style = doc.styles['Heading 1']
    elif stripped.startswith('>'):
        quote_lines = []
        while idx < len(md_lines) and md_lines[idx].strip().startswith('>'):
            quote = md_lines[idx].strip()
            quote = quote[2:] if quote.startswith('> ') else quote[1:].lstrip()
            quote_lines.append(quote)
            idx += 1
        paragraph = doc.add_paragraph()
        paragraph.paragraph_format.left_indent = Cm(0.3)
        paragraph.paragraph_format.space_after = Pt(6)
        add_inline(paragraph, ' '.join(quote_lines), size=9.5, color=WARN, bold_all=True)
        continue
    elif re.match(r'^\d+\.\s', stripped):
        paragraph = doc.add_paragraph(style='List Number')
        paragraph.paragraph_format.space_after = Pt(2)
        add_inline(paragraph, re.sub(r'^\d+\.\s+', '', stripped), size=10.5, color=TEXT)
    elif stripped.startswith('- '):
        paragraph = doc.add_paragraph(style='List Bullet')
        paragraph.paragraph_format.space_after = Pt(2)
        add_inline(paragraph, stripped[2:], size=10.5, color=TEXT)
    else:
        add_body(stripped)
    idx += 1

doc.save(OUT_DOCX)
print('saved', OUT_DOCX, 'paragraphs', len(doc.paragraphs), 'tables', len(doc.tables))
