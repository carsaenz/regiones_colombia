
import json
import re
import os

def get_image_path_from_data_url(data_url, default_name="placeholder.png"):
    # This function tries to infer the image name from the DataURL or its context.
    # This is a simplified version and might need adjustments based on actual DataURL content.
    
    # Try to extract a meaningful name if possible
    match = re.search(r'image/(jpeg|png|gif);base64,.*', data_url)
    if match:
        # In a real scenario, you'd decode base64 and save the file, then return its path.
        # For this task, we're inferring names based on existing file structure.
        # This part is highly dependent on how the DataURLs were generated and what they represent.
        
        # Example: if DataURL was for 'carbon-2015.JPG', we need to infer that.
        # This is a heuristic and might not cover all cases.
        
        # Let's try to map common patterns
        if "carbon" in data_url:
            year_match = re.search(r'carbon-(\d{4})', data_url)
            if year_match:
                return f"/ imagenes/carbon-{year_match.group(1)}.JPG"
            return "/imagenes/carbon-2015.JPG" # Fallback
        
        if "esmeralda" in data_url:
            year_match = re.search(r'esmeralda-(\d{4})', data_url)
            if year_match:
                return f"/imagenes/esmeralda-{year_match.group(1)}.JPG"
            return "/imagenes/esmeralda-2015.JPG" # Fallback
            
        if "oro" in data_url:
            year_match = re.search(r'oro-(\d{4})', data_url)
            if year_match:
                return f"/imagenes/oro-{year_match.group(1)}.JPG"
            return "/imagenes/oro-2015.JPG" # Fallback
            
        if "petroleo" in data_url:
            year_match = re.search(r'petroleo-(\d{4})', data_url)
            if year_match:
                return f"/imagenes/petroleo-{year_match.group(1)}.JPG"
            return "/imagenes/petroleo-2015.jpg" # Fallback

        if "ecopetrol" in data_url:
            return "/imagenes/ecopetrol-1.jpg"
        if "cerrejon" in data_url:
            return "/imagenes/cerrejon-1.jpg"
        if "mineros" in data_url:
            return "/imagenes/mineros-1.jpg"
        if "muzo" in data_url:
            return "/imagenes/muzo-1.jpg"
        
        # Logos
        if "logo-carbon" in data_url:
            return "/logo-carbon.png"
        if "logo-esmeraldas" in data_url:
            return "/logo-esmeraldas.png"
        if "logo-oro" in data_url:
            return "/logo-oro.png"
        if "logo-petroleo" in data_url:
            return "/logo-petroleo.png"

        # Generic maps
        if "mapa-esmeraldas" in data_url:
            return "/imagenes/mapa-esmeraldas.png"
        if "mapa-oro" in data_url:
            return "/imagenes/mapa-oro.JPG"
        if "mapa-petroleo" in data_url:
            return "/imagenes/mapa-petroleo.png"
        if "minerales" in data_url:
            return "/imagenes/minerales.png"

    return f"/imagenes/{default_name}" # Generic fallback

def process_json_data(data):
    if isinstance(data, dict):
        for key, value in data.items():
            if isinstance(value, str) and value.startswith("data:image/"):
                # This is a DataURL, replace it with a path
                data[key] = get_image_path_from_data_url(value, default_name=f"{key}.png")
            else:
                data[key] = process_json_data(value)
    elif isinstance(data, list):
        for i, item in enumerate(data):
            data[i] = process_json_data(item)
    return data

if __name__ == "__main__":
    json_file_path = "c:\\Users\\carlos\\OneDrive\\Documentos\\.Trashes\\region-andina\\analisis-sector\\src\\data.json"
    
    if not os.path.exists(json_file_path):
        print(f"Error: El archivo {json_file_path} no se encontró.")
    else:
        with open(json_file_path, 'r', encoding='utf-8') as f:
            app_data = json.load(f)
        
        updated_app_data = process_json_data(app_data)
        
        with open(json_file_path, 'w', encoding='utf-8') as f:
            json.dump(updated_app_data, f, indent=4, ensure_ascii=False)
        
        print(f"Archivo {json_file_path} actualizado exitosamente. Se reemplazaron las DataURLs con rutas de imagen.")
