
import json

def remove_base64_images(data):
    if isinstance(data, dict):
        for key, value in data.items():
            if isinstance(value, str) and value.startswith("data:image/"):
                data[key] = ""
            else:
                data[key] = remove_base64_images(value)
    elif isinstance(data, list):
        data = [remove_base64_images(item) for item in data]
    return data

with open("c:\\Users\\carlos\\OneDrive\\Documentos\\.Trashes\\region-andina\\analisis-sector\\src\\data.json", "r", encoding="utf-8") as f:
    app_data = json.load(f)

modified_app_data = remove_base64_images(app_data)

with open("c:\\Users\\carlos\\OneDrive\\Documentos\\.Trashes\\region-andina\\analisis-sector\\src\\data.json", "w", encoding="utf-8") as f:
    json.dump(modified_app_data, f, indent=4, ensure_ascii=False)

print("Base64 image data removed from data.json")
