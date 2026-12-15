@echo off
setlocal
echo This copies the eight competition folders from your extracted here.zip into this repository.
echo.
set /p "SOURCE=Enter the full path to the extracted here.zip folder: "
if not exist "%SOURCE%" (
  echo Folder not found: %SOURCE%
  pause
  exit /b 1
)
for %%C in (aime amc8 amc12 BMC BWMO imo PAMO usajmo) do (
  if exist "%SOURCE%\%%C\" (
    echo Copying %%C...
    robocopy "%SOURCE%\%%C" "%~dp0papers\%%C" /E /COPY:DAT /R:1 /W:1
  ) else (
    echo Skipping %%C - folder not found in source.
  )
)
echo.
echo PDF folders copied. GitHub Desktop should now show the new files.
echo Commit and Push origin to upload the papers.
pause
