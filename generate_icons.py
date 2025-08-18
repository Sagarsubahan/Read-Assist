#!/usr/bin/env python3
"""
Icon generation script for ReadAssist Chrome extension
Converts SVG to PNG icons in required sizes
"""

import os
import sys

try:
    from cairosvg import svg2png
    print("✓ cairosvg found - generating PNG icons...")
except ImportError:
    print("❌ cairosvg not found. Installing...")
    os.system("pip install cairosvg")
    try:
        from cairosvg import svg2png
        print("✓ cairosvg installed successfully")
    except ImportError:
        print("❌ Failed to install cairosvg. Please install manually:")
        print("   pip install cairosvg")
        sys.exit(1)

def generate_icons():
    """Generate PNG icons from SVG source"""
    
    # Icon sizes required by Chrome extension
    sizes = [16, 48, 128]
    
    # Read the SVG source
    svg_path = "icons/icon.svg"
    if not os.path.exists(svg_path):
        print(f"❌ SVG source not found: {svg_path}")
        return False
    
    with open(svg_path, 'r') as f:
        svg_content = f.read()
    
    # Generate each size
    for size in sizes:
        output_path = f"icons/icon{size}.png"
        
        # Update SVG viewBox for the specific size
        size_svg = svg_content.replace('width="128" height="128"', f'width="{size}" height="{size}"')
        
        try:
            svg2png(bytestring=size_svg.encode('utf-8'), 
                    write_to=output_path,
                    output_width=size,
                    output_height=size)
            print(f"✓ Generated {output_path}")
        except Exception as e:
            print(f"❌ Failed to generate {output_path}: {e}")
            return False
    
    return True

if __name__ == "__main__":
    print("🎨 ReadAssist Icon Generator")
    print("=" * 30)
    
    if generate_icons():
        print("\n🎉 All icons generated successfully!")
        print("You can now load the extension in Chrome.")
    else:
        print("\n❌ Icon generation failed.")
        print("Please check the error messages above.")
        sys.exit(1)
