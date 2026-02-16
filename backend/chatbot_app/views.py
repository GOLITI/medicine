# backend/chatbot_app/views.py
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
import os
from dotenv import load_dotenv
from drf_spectacular.utils import extend_schema, OpenApiParameter, OpenApiExample
from drf_spectacular.types import OpenApiTypes
from .models import ChatSession, ChatMessage
from .services import (
    IntentDetectionService,
    DoctorSearchService,
    AppointmentService,
    ChatbotResponseFormatter,
    GeminiChatService
)

load_dotenv()

# Instance du service Gemini
chat_service = GeminiChatService()

@extend_schema(
    summary="Envoyer un message au chatbot",
    description="""
    Envoie un message au chatbot IA qui peut :
    - Rechercher des médecins par spécialité et localisation
    - Aider à prendre un rendez-vous
    - Répondre aux questions générales sur la plateforme
    
    Le chatbot utilise Google Gemini 2.0 Flash pour les questions générales.
    """,
    parameters=[
        OpenApiParameter(
            name='message',
            type=OpenApiTypes.STR,
            location=OpenApiParameter.QUERY,
            description='Message de l\'utilisateur',
            required=True,
        ),
        OpenApiParameter(
            name='session_id',
            type=OpenApiTypes.UUID,
            location=OpenApiParameter.QUERY,
            description='ID de session (optionnel, sera créé automatiquement si absent)',
            required=False,
        ),
    ],
    examples=[
        OpenApiExample(
            'Recherche de cardiologue',
            value={
                'message': 'Je cherche un cardiologue à Paris',
                'session_id': None
            },
            request_only=True,
        ),
        OpenApiExample(
            'Question générale',
            value={
                'message': 'Comment prendre rendez-vous ?',
                'session_id': 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'
            },
            request_only=True,
        ),
    ],
    tags=['Chatbot'],
)
@api_view(['POST'])
@permission_classes([AllowAny])
def chat_message(request):
    message = request.data.get('message')
    session_id = request.data.get('session_id')
    user = request.user if request.user.is_authenticated else None
    
    if not message:
        return Response({"error": "Le message est requis"}, status=status.HTTP_400_BAD_REQUEST)
    
    print(f"💬 Message reçu: {message}")
    
    # Créer ou récupérer la session de chat
    if session_id:
        try:
            session = ChatSession.objects.get(session_id=session_id)
            print(f"🔄 Session existante: {session_id}")
        except ChatSession.DoesNotExist:
            session = ChatSession.objects.create(session_id=session_id)
            print(f"🆕 Nouvelle session créée: {session_id}")
    else:
        session = ChatSession.objects.create()
        session_id = session.session_id
        print(f"🆕 Session auto-générée: {session_id}")
    
    # Sauvegarder le message de l'utilisateur
    user_message = ChatMessage.objects.create(
        session=session,
        message_type='user',
        content=message
    )
    
    # 🎯 ÉTAPE 1 : Détecter l'intention
    intent_info = IntentDetectionService.detect_intent(message)
    print(f"🎯 Intention détectée: {intent_info}")
    
    bot_response = None
    response_data = None
    
    # 🎯 ÉTAPE 2 : Traiter selon l'intention
    if intent_info['intent'] == 'doctor_search':
        print("🔍 Recherche de médecins...")
        
        # Rechercher les médecins
        doctors = DoctorSearchService.search_doctors(
            specialty=intent_info.get('specialty'),
            location=intent_info.get('location'),
            limit=5
        )
        
        # Formater les données des médecins
        doctors_data = [
            DoctorSearchService.format_doctor_for_chatbot(doctor)
            for doctor in doctors
        ]
        
        # Créer la réponse formatée
        response_data = ChatbotResponseFormatter.format_doctor_list_response(
            doctors_data,
            intent_info
        )
        
        bot_response = response_data['message']
        print(f"✅ {len(doctors_data)} médecin(s) trouvé(s)")
    
    elif intent_info['intent'] == 'appointment_request':
        print("📅 Demande de rendez-vous...")
        
        # Vérifier si l'utilisateur peut prendre rendez-vous
        can_book, error_message = AppointmentService.can_user_book_appointment(user)
        
        if not can_book:
            bot_response = f"❌ {error_message}\n\n{AppointmentService.get_appointment_booking_instructions()}"
            response_data = {
                'type': 'appointment_help',
                'message': bot_response,
                'suggestions': [
                    "Se connecter",
                    "Créer un compte patient",
                    "Chercher un médecin"
                ],
                'doctors': []
            }
        else:
            response_data = ChatbotResponseFormatter.format_appointment_help_response()
            bot_response = response_data['message']
    
    else:
        # Question générale - utiliser Gemini AI
        print("🤖 Question générale - Appel à Gemini...")
        bot_response = chat_service.get_response(message)
        response_data = {
            'type': 'general_question',
            'message': bot_response,
            'suggestions': [
                "Chercher un médecin",
                "Prendre rendez-vous",
                "Voir les spécialités"
            ],
            'doctors': []
        }
    
    print(f"🤖 Réponse générée: {bot_response[:100]}...")
    
    # Sauvegarder la réponse du bot
    bot_message = ChatMessage.objects.create(
        session=session,
        message_type='bot',
        content=bot_response
    )
    
    return Response({
        'session_id': session_id,
        'bot_response': bot_response,
        'response_data': response_data,  # Données structurées pour le frontend
        'message_id': bot_message.id,
        'intent': intent_info['intent']
    })

@extend_schema(
    summary="Récupérer l'historique d'une session de chat",
    description="Retourne tous les messages d'une session de chat spécifique",
    parameters=[
        OpenApiParameter(
            name='session_id',
            type=OpenApiTypes.UUID,
            location=OpenApiParameter.PATH,
            description='ID de la session de chat',
            required=True,
        ),
    ],
    tags=['Chatbot'],
)
@api_view(['GET'])
@permission_classes([AllowAny])
def chat_history(request, session_id):
    try:
        session = ChatSession.objects.get(session_id=session_id)
        messages = session.messages.all().values('message_type', 'content', 'timestamp')
        return Response({
            'session_id': session_id,
            'messages': list(messages)
        })
    except ChatSession.DoesNotExist:
        return Response({"error": "Session non trouvée"}, status=status.HTTP_404_NOT_FOUND)