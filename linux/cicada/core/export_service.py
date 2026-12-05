from __future__ import annotations

import csv
import io
import json
import os
import shutil
import zipfile
from datetime import datetime

from . import session_store
from .support import clock


FORMATS = ("markdown", "txt", "json", "csv", "srt", "vtt", "docx", "pdf", "audio")


def _safe_name(name: str) -> str:
    name = (name or "meeting").strip() or "meeting"
    bad = '<>:"/\\|?*\n\r\t'
    out = "".join("_" if c in bad or ord(c) < 32 else c for c in name)
    out = out.strip(" .")
    return out[:120] or "meeting"


def _lines(s):
    return list(getattr(s, "lines", []) or [])


def export_markdown(s, voices: bool = False) -> str:
    return session_store.markdown(s, voices=voices)


def export_txt(s, voices: bool = False) -> str:
    md = export_markdown(s, voices=voices)
    out = []
    for line in md.splitlines():
        l = line
        if l.startswith("# "):
            l = l[2:]
        elif l.startswith("## "):
            l = l[3:]
        elif l.startswith("### "):
            l = l[4:]
        elif l.startswith("> "):
            l = "  " + l[2:]
        elif l.startswith("- [ ] "):
            l = "[ ] " + l[6:]
        elif l.startswith("- "):
            l = "- " + l[2:]
        l = l.replace("**", "").replace("`", "")
        if l.endswith("  "):
            l = l[:-2]
        out.append(l)
    return "\n".join(out).strip() + "\n"


def export_json(s) -> str:
    return s.write()


def export_csv(s) -> str:
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(["id", "start_seconds", "speaker", "source_language", "source_text", "target_language", "translated_text"])
    for l in _lines(s):
        w.writerow([l.id, "%.3f" % l.t, l.speaker, l.srcLang, l.src, l.dstLang, l.dst or ""])
    return buf.getvalue()


def _fmt_ts(seconds: float, sep: str = ",") -> str:
    if seconds < 0:
        seconds = 0
    ms = int(round(seconds * 1000))
    h = ms // 3600000
    m = (ms % 3600000) // 60000
    sec = (ms % 60000) // 1000
    milli = ms % 1000
    return "%02d:%02d:%02d%s%03d" % (h, m, sec, sep, milli)


def export_srt(s, use_translation: bool = False) -> str:
    lines = _lines(s)
    out = []
    for i, l in enumerate(lines, 1):
        start = l.t
        end = lines[i].t if i < len(lines) else l.t + max(2.0, min(8.0, len((l.src or "").split()) * 0.5))
        text = (l.dst if use_translation and l.dst else l.src) or ""
        out.append(str(i))
        out.append("%s --> %s" % (_fmt_ts(start, ","), _fmt_ts(end, ",")))
        out.append(text)
        out.append("")
    return "\n".join(out).strip() + "\n"


def export_vtt(s, use_translation: bool = False) -> str:
    lines = _lines(s)
    out = ["WEBVTT", ""]
    for i, l in enumerate(lines, 1):
        start = l.t
        end = lines[i].t if i < len(lines) else l.t + max(2.0, min(8.0, len((l.src or "").split()) * 0.5))
        text = (l.dst if use_translation and l.dst else l.src) or ""
        out.append("%s --> %s" % (_fmt_ts(start, "."), _fmt_ts(end, ".")))
        out.append(text)
        out.append("")
    return "\n".join(out).strip() + "\n"


def _esc_xml(s: str) -> str:
    return (s or "").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;").replace("'", "&apos;")


def export_docx(s, voices: bool = False) -> bytes:
    # Minimal DOCX (WordprocessingML) without third-party deps.
    title = session_store.display_title(s)
    body = export_txt(s, voices=voices)
    paras = []
    for line in body.splitlines():
        paras.append(
            "<w:p><w:r><w:t xml:space=\"preserve\">%s</w:t></w:r></w:p>" % _esc_xml(line)
        )
    document = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:wpc="http://schemas.microsoft.com/office/word/2010/wordprocessingCanvas"
 xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
 xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"
 xmlns:v="urn:schemas-microsoft-com:vml"
 xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
 xmlns:w10="urn:schemas-microsoft-com:office:word"
 xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
 xmlns:wne="http://schemas.microsoft.com/office/word/2006/wordml"
 mc:Ignorable="w14 wp14">
<w:body>
%s
<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr>
</w:body></w:document>""" % ("\n".join(paras))
    content_types = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>"""
    rels = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>"""
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("[Content_Types].xml", content_types)
        z.writestr("_rels/.rels", rels)
        z.writestr("word/document.xml", document)
    return buf.getvalue()


def _pdf_escape(text: str) -> str:
    # Latin-1 fallback; non-latin1 chars are replaced for a dependency-free minimal PDF.
    out = []
    for ch in text:
        if ch == "\\":
            out.append("\\\\")
        elif ch == "(":
            out.append("\\(")
        elif ch == ")":
            out.append("\\)")
        elif ord(ch) < 32 or ord(ch) > 126:
            # keep basic unicode readable as ? for minimal PDF; TXT/DOCX/MD keep full unicode
            # but better to encode as UTF-16BE hex text is complex without deps.
            # We'll use latin-1 when possible, else '?' to guarantee valid PDF.
            try:
                ch.encode("latin-1")
                out.append(ch)
            except UnicodeEncodeError:
                out.append("?")
        else:
            out.append(ch)
    return "".join(out)


def export_pdf(s, voices: bool = False) -> bytes:
    # Minimal, dependency-free single-font PDF. For full Unicode fidelity use DOCX/MD/TXT.
    lines = export_txt(s, voices=voices).splitlines() or [session_store.display_title(s)]
    # paginate roughly
    max_lines = 48
    pages = [lines[i:i + max_lines] for i in range(0, len(lines), max_lines)] or [[]]
    objects = []
    def add(obj: str) -> int:
        objects.append(obj)
        return len(objects)

    font_id = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>")
    pages_id = add("")  # placeholder
    page_ids = []
    content_ids = []
    for page in pages:
        y = 800
        cmds = ["BT", "/F1 10 Tf"]
        for line in page:
            cmds.append("1 0 0 1 50 %d Tm (%s) Tj" % (y, _pdf_escape(line[:200])))
            y -= 14
            if y < 40:
                break
        cmds.append("ET")
        stream = "\n".join(cmds).encode("latin-1", "replace")
        content_id = add("<< /Length %d >>\nstream\n%s\nendstream" % (len(stream), stream.decode("latin-1", "replace")))
        content_ids.append(content_id)
        page_ids.append(None)
    # Now create page objects referencing pages_id
    # rebuild with correct page refs
    objects = []
    font_id = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>")
    pages_id = add("")
    page_obj_ids = []
    for page in pages:
        y = 800
        cmds = ["BT", "/F1 10 Tf"]
        for line in page:
            cmds.append("1 0 0 1 50 %d Tm (%s) Tj" % (y, _pdf_escape(line[:180])))
            y -= 14
            if y < 40:
                break
        cmds.append("ET")
        stream = "\n".join(cmds)
        content_id = add("<< /Length %d >>\nstream\n%s\nendstream" % (len(stream.encode('latin-1','replace')), stream))
        page_obj_ids.append((content_id,))
    # patch pages
    # Need to rebuild properly: create page objects first then pages tree
    objects = []
    font_id = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>")
    # placeholder for pages
    pages_id = add("<< /Type /Pages /Kids [] /Count 0 >>")
    kids = []
    for page in pages:
        y = 800
        cmds = ["BT", "/F1 10 Tf"]
        for line in page:
            cmds.append("1 0 0 1 50 %d Tm (%s) Tj" % (y, _pdf_escape(line[:180])))
            y -= 14
            if y < 40:
                break
        cmds.append("ET")
        stream = "\n".join(cmds)
        content_id = add("<< /Length %d >>\nstream\n%s\nendstream" % (len(stream.encode('latin-1','replace')), stream))
        page_id = add("<< /Type /Page /Parent %d 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 %d 0 R >> >> /Contents %d 0 R >>" % (pages_id, font_id, content_id))
        kids.append("%d 0 R" % page_id)
    objects[pages_id - 1] = "<< /Type /Pages /Kids [%s] /Count %d >>" % (" ".join(kids), len(kids))
    catalog_id = add("<< /Type /Catalog /Pages %d 0 R >>" % pages_id)

    out = io.BytesIO()
    out.write(b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n")
    xref = []
    for i, obj in enumerate(objects, 1):
        xref.append(out.tell())
        out.write(("%d 0 obj\n%s\nendobj\n" % (i, obj)).encode("latin-1", "replace"))
    xref_pos = out.tell()
    out.write(("xref\n0 %d\n0000000000 65535 f \n" % (len(objects) + 1)).encode("latin-1"))
    for pos in xref:
        out.write(("%010d 00000 n \n" % pos).encode("latin-1"))
    out.write(("trailer\n<< /Size %d /Root %d 0 R >>\nstartxref\n%d\n%%%%EOF\n" % (len(objects) + 1, catalog_id, xref_pos)).encode("latin-1"))
    return out.getvalue()


def export_audio(s, store) -> tuple[str | None, str | None]:
    # Returns (source_path, suggested_ext) or (None, None)
    path = store.audio_path(s.id)
    if os.path.isfile(path):
        return path, ".m4a"
    # partial
    from . import aac
    p = aac.partial(path)
    if os.path.isfile(p):
        return p, ".m4a.part"
    return None, None


def default_filename(s, fmt: str) -> str:
    title = _safe_name(session_store.display_title(s))
    date = s.startedAt.astimezone().strftime("%Y%m%d")
    ext = {
        "markdown": ".md", "txt": ".txt", "json": ".json", "csv": ".csv",
        "srt": ".srt", "vtt": ".vtt", "docx": ".docx", "pdf": ".pdf", "audio": ".m4a",
    }[fmt]
    return f"{date}-{title}{ext}"


def export_session(s, store, fmt: str, out_path: str, voices: bool = False, use_translation: bool = False) -> str:
    os.makedirs(os.path.dirname(out_path) or ".", exist_ok=True)
    if fmt == "markdown":
        data = export_markdown(s, voices=voices).encode("utf-8")
    elif fmt == "txt":
        data = export_txt(s, voices=voices).encode("utf-8")
    elif fmt == "json":
        data = export_json(s).encode("utf-8")
    elif fmt == "csv":
        data = export_csv(s).encode("utf-8")
    elif fmt == "srt":
        data = export_srt(s, use_translation=use_translation).encode("utf-8")
    elif fmt == "vtt":
        data = export_vtt(s, use_translation=use_translation).encode("utf-8")
    elif fmt == "docx":
        data = export_docx(s, voices=voices)
    elif fmt == "pdf":
        data = export_pdf(s, voices=voices)
    elif fmt == "audio":
        src, _ext = export_audio(s, store)
        if not src:
            raise FileNotFoundError("No audio recording for this meeting")
        shutil.copy2(src, out_path)
        return out_path
    else:
        raise ValueError("Unsupported export format: %s" % fmt)
    tmp = out_path + ".tmp"
    with open(tmp, "wb") as f:
        f.write(data)
    os.replace(tmp, out_path)
    return out_path
