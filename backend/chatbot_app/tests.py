# backend/chatbot_app/tests.py
from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from .models import ChatSession, ChatMessage

class ChatbotTests(APITestCase):
    def setUp(self):
        self.chat_data = {
            'message': 'Bonjour, je cherche un cardiologue',
            'session_id': 'test-session-123'
        }
        
        self.chat_data_no_session = {
            'message': 'Bonjour, je cherche un dermatologue'
        }

    def test_chat_message_with_session_id(self):
        """Test d'envoi d'un message au chatbot avec session_id"""
        url = reverse('chat-message')
        response = self.client.post(url, self.chat_data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('session_id', response.data)
        self.assertIn('bot_response', response.data)
        self.assertIn('message_id', response.data)
        
        # Vérifier que la session a été créée
        self.assertEqual(ChatSession.objects.count(), 1)
        session = ChatSession.objects.first()
        self.assertEqual(session.session_id, 'test-session-123')
        
        # Vérifier que les messages ont été sauvegardés
        self.assertEqual(ChatMessage.objects.count(), 2)  # user + bot
        user_message = ChatMessage.objects.filter(message_type='user').first()
        bot_message = ChatMessage.objects.filter(message_type='bot').first()
        
        self.assertEqual(user_message.content, 'Bonjour, je cherche un cardiologue')
        self.assertIsNotNone(bot_message.content)

    def test_chat_message_without_session_id(self):
        """Test d'envoi d'un message au chatbot sans session_id"""
        url = reverse('chat-message')
        response = self.client.post(url, self.chat_data_no_session, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('session_id', response.data)
        self.assertIn('bot_response', response.data)
        
        # Vérifier qu'une session a été créée automatiquement
        self.assertEqual(ChatSession.objects.count(), 1)
        session = ChatSession.objects.first()
        self.assertIsNotNone(session.session_id)  # UUID généré automatiquement

    def test_chat_message_empty_message(self):
        """Test d'envoi d'un message vide"""
        url = reverse('chat-message')
        response = self.client.post(url, {'message': ''}, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('error', response.data)

    def test_chat_message_missing_message(self):
        """Test d'envoi sans message"""
        url = reverse('chat-message')
        response = self.client.post(url, {}, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('error', response.data)

    def test_chat_history_existing_session(self):
        """Test de récupération de l'historique d'une session existante"""
        # Créer d'abord une session avec des messages
        session = ChatSession.objects.create(session_id='test-history')
        ChatMessage.objects.create(
            session=session,
            message_type='user',
            content='Message test utilisateur'
        )
        ChatMessage.objects.create(
            session=session,
            message_type='bot',
            content='Réponse test bot'
        )
        
        url = reverse('chat-history', kwargs={'session_id': 'test-history'})
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['session_id'], 'test-history')
        self.assertEqual(len(response.data['messages']), 2)
        
        # Vérifier l'ordre des messages (plus ancien en premier)
        self.assertEqual(response.data['messages'][0]['message_type'], 'user')
        self.assertEqual(response.data['messages'][0]['content'], 'Message test utilisateur')
        self.assertEqual(response.data['messages'][1]['message_type'], 'bot')
        self.assertEqual(response.data['messages'][1]['content'], 'Réponse test bot')

    def test_chat_history_nonexistent_session(self):
        """Test de récupération de l'historique d'une session inexistante"""
        url = reverse('chat-history', kwargs={'session_id': 'session-inexistante'})
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertIn('error', response.data)

    def test_multiple_messages_same_session(self):
        """Test de plusieurs messages dans la même session"""
        session_id = 'multi-message-session'
        
        # Premier message
        response1 = self.client.post(reverse('chat-message'), {
            'message': 'Bonjour',
            'session_id': session_id
        }, format='json')
        
        self.assertEqual(response1.status_code, status.HTTP_200_OK)
        
        # Deuxième message
        response2 = self.client.post(reverse('chat-message'), {
            'message': 'Je cherche un médecin',
            'session_id': session_id
        }, format='json')
        
        self.assertEqual(response2.status_code, status.HTTP_200_OK)
        
        # Vérifier qu'il n'y a qu'une seule session
        self.assertEqual(ChatSession.objects.count(), 1)
        
        # Vérifier qu'il y a 4 messages (2 user + 2 bot)
        self.assertEqual(ChatMessage.objects.count(), 4)
        
        # Vérifier l'historique
        history_response = self.client.get(reverse('chat-history', kwargs={'session_id': session_id}))
        self.assertEqual(len(history_response.data['messages']), 4)

    def test_chat_message_structure(self):
        """Test de la structure de la réponse du chatbot"""
        url = reverse('chat-message')
        response = self.client.post(url, self.chat_data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        # Vérifier la structure de la réponse
        expected_keys = ['session_id', 'bot_response', 'message_id']
        for key in expected_keys:
            self.assertIn(key, response.data)
        
        # Vérifier les types de données
        self.assertIsInstance(response.data['session_id'], str)
        self.assertIsInstance(response.data['bot_response'], str)
        self.assertIsInstance(response.data['message_id'], int)