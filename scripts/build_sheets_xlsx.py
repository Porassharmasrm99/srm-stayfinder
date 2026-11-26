"""Builds the Excel templates (import into Google Sheets) from the CSVs.
Run after `npm run sheets:template`:  python3 scripts/build_sheets_xlsx.py
Requires openpyxl."""
import csv, os
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.worksheet.datavalidation import DataValidation

ROOT = os.path.join(os.path.dirname(__file__), "..", "sheets-template")
NAVY = PatternFill("solid", fgColor="0D2140")
DEMO = PatternFill("solid", fgColor="FFF7E6")
WHITE_BOLD = Font(bold=True, color="FFFFFF")

def read(name):
    with open(os.path.join(ROOT, name), newline="", encoding="utf-8") as f:
        return list(csv.reader(f))

def add_sheet(wb, title, rows, widths=None, demo=False):
    ws = wb.create_sheet(title)
    for r in rows:
        ws.append(r)
    for c in ws[1]:
        c.fill, c.font = NAVY, WHITE_BOLD
        c.alignment = Alignment(vertical="center")
    ws.freeze_panes = "B2"
    ws.row_dimensions[1].height = 22
    for i, col in enumerate(ws.columns, start=1):
        letter = col[0].column_letter
        header = str(col[0].value or "")
        w = (widths or {}).get(header, max(12, min(45, max(len(str(c.value or "")) for c in col) + 2)))
        ws.column_dimensions[letter].width = w
    if demo:
        for row in ws.iter_rows(min_row=2):
            for c in row:
                c.fill = DEMO
    # Treat every cell as plain text so IDs/phones aren't auto-formatted
    for row in ws.iter_rows(min_row=2, max_row=1000, max_col=ws.max_column):
        for c in row:
            c.number_format = "@"
    return ws

def col_of(ws, header):
    for c in ws[1]:
        if c.value == header:
            return c.column_letter

def dropdown(ws, header, options, allow_blank=False):
    letter = col_of(ws, header)
    dv = DataValidation(type="list", formula1='"' + ",".join(options) + '"', allow_blank=allow_blank, showErrorMessage=True,
                        errorTitle="Invalid value", error="Choose a value from the list: " + ", ".join(options))
    ws.add_data_validation(dv)
    dv.add(f"{letter}2:{letter}1000")

# ---------- Property workbook ----------
wb = Workbook()
guide = wb.active
guide.title = "How To Use"
lines = [
    ["SRM StayFinder – Property Sheet"],
    [""],
    ["1. Import this file into Google Sheets (File → Import → Upload → Replace spreadsheet)."],
    ["2. Tabs must be named exactly: Properties, Media, Societies. Keep the header row (row 1) unchanged."],
    ["3. One row = one property. PropertyID must be unique and never reused (e.g. AV101, ES201, PG601, IH701)."],
    ["4. Category: Society, PG or Independent House.   AvailabilityStatus: Available, Unavailable or Rented."],
    ["5. Only rows with AvailabilityStatus = Available appear on the website."],
    ["6. Society listings must have SocietyName exactly as written in the Societies tab."],
    ["7. Rent: numbers only (e.g. 42000)."],
    ["8. Photos/videos: paste Cloudinary URLs into ImageURLs / VideoURLs (one per line or separated by |),"],
    ["   OR add one row per file in the Media tab (PropertyID, MediaType = Image/Video, URL, Caption, SortOrder)."],
    ["   The first image is the main photo."],
    ["9. Featured = Yes shows the property on the homepage."],
    ["10. Changes appear on the website within about 5 minutes (or instantly if the refresh script is installed)."],
    ["11. Yellow rows are DEMO DATA – delete them and add your real properties before launch."],
    ["12. Share this sheet with the website's service account as VIEWER only. Never put customer data in this sheet."],
]
for l in lines:
    guide.append(l)
guide["A1"].font = Font(bold=True, size=14, color="0D2140")
guide.column_dimensions["A"].width = 110

ws = add_sheet(wb, "Properties", read("Properties.csv"), widths={"Description": 60, "Amenities": 45, "ImageURLs": 45, "VideoURLs": 35}, demo=True)
dropdown(ws, "Category", ["Society", "PG", "Independent House"])
dropdown(ws, "AvailabilityStatus", ["Available", "Unavailable", "Rented"])
dropdown(ws, "Featured", ["Yes", "No"], allow_blank=True)
dropdown(ws, "Furnishing", ["Fully Furnished", "Semi-Furnished", "Unfurnished"], allow_blank=True)
dropdown(ws, "PGType", ["Boys", "Girls", "Co-living"], allow_blank=True)
for c in ws[col_of(ws, "Description")]:
    c.alignment = Alignment(wrap_text=True, vertical="top")

ws = add_sheet(wb, "Media", read("Media.csv"), widths={"URL": 95})
dropdown(ws, "MediaType", ["Image", "Video"])
ws = add_sheet(wb, "Societies", read("Societies.csv"), widths={"Description": 60, "Amenities": 45, "MapURL": 40, "ImageURL": 40}, demo=True)
dropdown(ws, "Active", ["Yes", "No"], allow_blank=True)
wb.save(os.path.join(ROOT, "SRM-StayFinder-Properties-Template.xlsx"))

# ---------- Separate, private inquiry log workbook ----------
wb2 = Workbook()
wb2.remove(wb2.active)
add_sheet(wb2, "Inquiries", read("Inquiries.csv"), widths={"PropertyURL": 45, "LastError": 40})
wb2.save(os.path.join(ROOT, "SRM-StayFinder-Inquiry-Log-Template.xlsx"))
print("Wrote SRM-StayFinder-Properties-Template.xlsx and SRM-StayFinder-Inquiry-Log-Template.xlsx")
