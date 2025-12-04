# chatbot_app/test_real_api.py
import os
import django
from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

class RealGeminiTests(APITestCase):
    """
    Tests qui appellent l'API Gemini réelle
    À utiliser seulement pour le développement local
    """
    
    def test_real_gemini_response(self):
        """Test avec l'API Gemini réelle"""
        print("\n=== TEST API GEMINI RÉELLE ===")
        
        url = reverse('chat-message')
        data = {
            'message': 'Bonjour, peux-tu me recommander un bon cardiologue ?',
            'session_id': 'real-test-001'
        }
        
        response = self.client.post(url, data, format='json')
        
        print(f"Status: {response.status_code}")
        print(f"Session ID: {response.data.get('session_id')}")
        print(f"Réponse Gemini: {response.data.get('bot_response')}")
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('session_id', response.data)
        self.assertIn('bot_response', response.data)
        
        # Vérifier que la réponse n'est pas le message d'erreur
        error_message = "Le service de chatbot n'est pas configuré"
        self.assertNotEqual(response.data['bot_response'], error_message)
        
        # Vérifier que la réponse contient du texte utile
        self.assertGreater(len(response.data['bot_response']), 10)

    def test_real_gemini_medical_question(self):
        """Test avec une question médicale spécifique"""
        print("\n=== TEST QUESTION MÉDICALE ===")
        
        url = reverse('chat-message')
        data = {
            'message': 'Quels sont les symptômes du diabète ?',
            'session_id': 'real-test-002'
        }
        
        response = self.client.post(url, data, format='json')
        
        print(f"Réponse: {response.data.get('bot_response')}")
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # La réponse devrait contenir des informations médicales
        self.assertIn('diabète', response.data['bot_response'].lower())