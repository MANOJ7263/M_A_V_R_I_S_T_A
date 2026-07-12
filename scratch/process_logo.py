from PIL import Image

def make_transparent_and_variant(img_path, trans_path, light_path):
    img = Image.open(img_path).convert("RGBA")
    datas = img.getdata()
    
    new_data_trans = []
    new_data_light = []
    
    for item in datas:
        # Check if the pixel is near white
        # item is (R, G, B, A)
        r, g, b, a = item[:4]
        # if r, g, b are all high, it's white/near white background
        if r > 240 and g > 240 and b > 240:
            # Make transparent
            new_data_trans.append((255, 255, 255, 0))
            new_data_light.append((255, 255, 255, 0))
        else:
            # Keep original for transparent version
            new_data_trans.append(item)
            
            # For light/white version, convert colored pixels to light grey/white
            # Let's preserve alpha, but make RGB white/light-grey (e.g. 230, 230, 235)
            # Or we can make it pure white (255, 255, 255)
            # Let's do pure white or light grey. Let's make it pure white for maximum legibility.
            new_data_light.append((240, 240, 245, a))
            
    img.putdata(new_data_trans)
    img.save(trans_path, "PNG")
    
    img.putdata(new_data_light)
    img.save(light_path, "PNG")

make_transparent_and_variant(
    "C:/Mavrrix/public/logo-mavrista.png",
    "C:/Mavrrix/public/logo-mavrista-transparent.png",
    "C:/Mavrrix/public/logo-mavrista-light.png"
)
print("Logos processed successfully!")
