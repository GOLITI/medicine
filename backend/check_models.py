# check_models.py
import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv('GEMINI_API_KEY')
print(f"🔑 Clé API: {'✅ Présente' if api_key else '❌ Absente'}")

if api_key:
    try:
        genai.configure(api_key=api_key)
        
        print("📋 Recherche des modèles disponibles...")
        available_models = []
        
        for model in genai.list_models():
            if 'generateContent' in model.supported_generation_methods:
                available_models.append(model.name)
                print(f"✅ {model.name}")
        
        if not available_models:
            print("❌ Aucun modèle avec 'generateContent' trouvé")
        else:
            print(f"\n🎯 Modèles utilisables: {available_models}")
            
    except Exception as e:
        print(f"❌ Erreur lors de la récupération des modèles: {e}")