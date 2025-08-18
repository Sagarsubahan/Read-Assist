# Icon Generation for ReadAssist

## Required Icon Sizes

Chrome extensions require the following icon sizes:
- `icon16.png` - 16x16 pixels
- `icon48.png` - 48x48 pixels  
- `icon128.png` - 128x128 pixels

## How to Generate Icons

### Option 1: Use the Python Script
```bash
# Install dependencies
pip install cairosvg

# Run the generator
python generate_icons.py
```

### Option 2: Manual Conversion
1. Open `icon.svg` in any SVG editor (Inkscape, Figma, etc.)
2. Export to PNG at the required sizes
3. Save as `icon16.png`, `icon48.png`, and `icon128.png`

### Option 3: Online Converters
- Use online SVG to PNG converters
- Convert the `icon.svg` file to each required size
- Download and save with the correct filenames

## Icon Design

The current SVG icon features:
- Gradient background (blue to purple)
- Book symbol representing reading
- Microphone for voice recognition
- Sound waves for audio output
- Clean, modern design suitable for Chrome toolbar

## Temporary Solution

If you can't generate icons immediately, you can:
1. Use any 16x16, 48x48, and 128x128 PNG images
2. Rename them to match the required filenames
3. The extension will work without custom icons (Chrome will use defaults)

## Note

Icons are required for the extension to load properly in Chrome. Without them, you may see errors in the extension management page.
