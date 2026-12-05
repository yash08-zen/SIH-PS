#!/bin/bash
# Renders handout.html to PatientCase_AI_Handout.pdf with headless Chrome (A4 landscape, 2 pages).
cd "$(dirname "$0")" || exit 1
D=$(pwd -W 2>/dev/null || pwd)
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --allow-file-access-from-files --no-pdf-header-footer "--print-to-pdf=$D/PatientCase_AI_Handout.pdf" "file:///$D/handout.html" 2>&1 | grep -v extensions | tail -1
