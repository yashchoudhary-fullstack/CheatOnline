import fitz

# Open the second PDF
pdf_path = "Ai.pdf"
doc = fitz.open(pdf_path)

for page_num in range(len(doc)):
    page = doc.load_page(page_num)
    # zoom factor for higher resolution
    zoom_x = 2.0
    zoom_y = 2.0
    mat = fitz.Matrix(zoom_x, zoom_y)
    pix = page.get_pixmap(matrix=mat)
    
    # Save as image in ai folder
    output_path = f"images/ai/{page_num + 1}.jpg"
    pix.save(output_path)
    print(f"Saved {output_path}")

doc.close()
