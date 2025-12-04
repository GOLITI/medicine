import google.generativeai as genai
import os
from user_app.models import DoctorProfile
from doctor_app.models import ConsultationType
from appointment_app.models import Appointment
from django.db.models import Q, Avg, Count
from datetime import datetime, timedelta
import re


class IntentDetectionService:
    """Détecte l'intention de l'utilisateur dans son message"""
    
    SPECIALTY_KEYWORDS = {
        'cardiologie': ['cardiologue', 'cardiologie', 'cœur', 'coeur', 'cardiaque'],
        'dermatologie': ['dermatologue', 'dermatologie', 'peau', 'acné', 'eczéma'],
        'pédiatrie': ['pédiatre', 'pédiatrie', 'enfant', 'bébé', 'nourrisson'],
        'gynécologie': ['gynécologue', 'gynécologie', 'femme', 'grossesse', 'accouchement'],
        'ophtalmologie': ['ophtalmologue', 'ophtalmologie', 'yeux', 'vue', 'vision'],
        'dentisterie': ['dentiste', 'dent', 'dentaire', 'carie'],
        'psychiatrie': ['psychiatre', 'psychiatrie', 'mental', 'dépression', 'anxiété'],
        'médecine générale': ['généraliste', 'médecin généraliste', 'médecin de famille'],
        'neurologie': ['neurologue', 'neurologie', 'cerveau', 'migraine', 'maux de tête'],
        'orthopédie': ['orthopédiste', 'orthopédie', 'os', 'fracture', 'articulation'],
    }
    
    LOCATION_KEYWORDS = ['à', 'dans', 'sur', 'près de', 'autour de']
    URGENCY_KEYWORDS = ['urgent', 'urgence', 'maintenant', 'immédiatement', 'rapidement', 'aujourd\'hui']
    
    @staticmethod
    def detect_intent(message):
        """Détecte l'intention principale du message"""
        message_lower = message.lower()
        
        result = {
            'intent': 'general_question',
            'specialty': None,
            'location': None,
            'is_urgent': False,
            'keywords': []
        }
        
        # D'abord, détecter la spécialité (même si mentionnée seule)
        for specialty, keywords in IntentDetectionService.SPECIALTY_KEYWORDS.items():
            for keyword in keywords:
                if keyword in message_lower:
                    result['specialty'] = specialty
                    result['keywords'].append(keyword)
                    result['intent'] = 'doctor_search'  # Si une spécialité est mentionnée, c'est une recherche
                    break
        
        # Détecter la recherche de médecin avec patterns explicites
        search_patterns = [
            r'cherche\s+(un|une|le|la|des)?\s*',
            r'trouver\s+(un|une|le|la|des)?\s*',
            r'voir\s+(un|une|le|la|des)?\s*',
            r'consulter\s+(un|une|le|la|des)?\s*',
            r'besoin\s+d[\'e]\s*(un|une|le|la)?\s*',
            r'recommand(er|ez)\s+(un|une|le|la|des)?\s*',
            r'chercher\s+(un|une|le|la|des)?\s*',
            r'avoir\s+(un|une|le|la)?\s*',
            r'contacter\s+(un|une|le|la)?\s*',
        ]
        
        is_doctor_search = any(re.search(pattern, message_lower) for pattern in search_patterns)
        
        if is_doctor_search:
            result['intent'] = 'doctor_search'
        
        # Si le message est court et contient juste une spécialité, c'est une recherche
        if len(message_lower.split()) <= 3 and result['specialty']:
            result['intent'] = 'doctor_search'
        
        # Détecter la localisation
        for loc_keyword in IntentDetectionService.LOCATION_KEYWORDS:
            if loc_keyword in message_lower:
                pattern = rf'{loc_keyword}\s+([a-záàâäçéèêëïîôùûü\s-]+?)(?:\s|$|,|\?)'
                match = re.search(pattern, message_lower, re.IGNORECASE)
                if match:
                    result['location'] = match.group(1).strip()
                    break
        
        # Détecter l'urgence
        result['is_urgent'] = any(keyword in message_lower for keyword in IntentDetectionService.URGENCY_KEYWORDS)
        
        # Détecter la prise de rendez-vous
        appointment_patterns = [
            r'prendre\s+(un\s+)?rendez-vous',
            r'rdv',
            r'réserver',
            r'disponibilité',
        ]
        
        if any(re.search(pattern, message_lower) for pattern in appointment_patterns):
            if result['intent'] == 'general_question':
                result['intent'] = 'appointment_request'
        
        return result


class DoctorSearchService:
    """Service de recherche de médecins avec filtres"""
    
    @staticmethod
    def search_doctors(specialty=None, location=None, limit=5):
        """Recherche des médecins selon les critères"""
        doctors = DoctorProfile.objects.select_related('user')
        
        # Filtrer par spécialité
        if specialty:
            doctors = doctors.filter(
                Q(specialty__icontains=specialty) |
                Q(bio__icontains=specialty)
            )
        
        # Filtrer par localisation
        if location:
            doctors = doctors.filter(
                Q(user__address__icontains=location) |
                Q(user__city__icontains=location)
            )
        
        # Annoter avec les statistiques (utiliser des noms différents pour éviter les conflits)
        doctors = doctors.annotate(
            calculated_avg_rating=Avg('reviews__rating'),
            calculated_review_count=Count('reviews')
        ).distinct()
        
        # Trier par note moyenne
        doctors = doctors.order_by('-calculated_avg_rating', '-calculated_review_count')
        
        return doctors[:limit]
    
    @staticmethod
    def get_doctor_next_availability(doctor_profile):
        """Obtient la prochaine disponibilité d'un médecin"""
        from doctor_app.models import Availability
        from django.utils import timezone
        from datetime import datetime, timedelta
        
        now = timezone.now()
        today_weekday = now.weekday()
        
        # Chercher les disponibilités actives du médecin
        availabilities = Availability.objects.filter(
            doctor=doctor_profile,
            is_active=True
        ).order_by('day_of_week', 'start_time')
        
        if not availabilities:
            return None
        
        # Trouver la prochaine disponibilité à partir d'aujourd'hui
        for avail in availabilities:
            days_ahead = (avail.day_of_week - today_weekday) % 7
            if days_ahead == 0:
                # Aujourd'hui - vérifier si l'heure n'est pas déjà passée
                if avail.start_time > now.time():
                    next_date = now.date()
                else:
                    next_date = now.date() + timedelta(days=7)
            else:
                next_date = now.date() + timedelta(days=days_ahead)
            
            weekday_names = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']
            
            return {
                'date': next_date,
                'time': avail.start_time,
                'datetime_str': f"{weekday_names[avail.day_of_week]} {next_date.strftime('%d/%m/%Y')} à {avail.start_time.strftime('%H:%M')}"
            }
        
        return None
    
    @staticmethod
    def get_doctor_consultation_types(doctor_profile):
        """Obtient les types de consultation avec tarifs"""
        consultation_types = ConsultationType.objects.filter(
            doctor=doctor_profile
        ).values('type', 'duration', 'fee')
        
        return list(consultation_types)
    
    @staticmethod
    def format_doctor_for_chatbot(doctor_profile):
        """Formate les données d'un médecin pour le chatbot"""
        user = doctor_profile.user
        
        # Utiliser les valeurs annotées si disponibles, sinon calculer
        if hasattr(doctor_profile, 'calculated_avg_rating'):
            avg_rating = doctor_profile.calculated_avg_rating or 0
            review_count = doctor_profile.calculated_review_count or 0
        else:
            avg_rating = doctor_profile.reviews.aggregate(Avg('rating'))['rating__avg'] or 0
            review_count = doctor_profile.reviews.count()
        
        next_availability = DoctorSearchService.get_doctor_next_availability(doctor_profile)
        consultation_types = DoctorSearchService.get_doctor_consultation_types(doctor_profile)
        min_price = min([float(ct['fee']) for ct in consultation_types]) if consultation_types else None
        
        return {
            'id': doctor_profile.id,
            'name': f"Dr. {user.first_name} {user.last_name}",
            'specialties': doctor_profile.specialty,
            'location': user.address if user.address else 'Abidjan',
            'address': user.address or 'Non spécifié',
            'phone': user.phone_number or 'Non disponible',
            'rating': round(avg_rating, 1),
            'review_count': review_count,
            'next_availability': next_availability,
            'min_price': min_price,
            'min_price': min_price,
            'profile_url': f"/doctors/{doctor_profile.id}",
            'bio': doctor_profile.bio[:150] + '...' if len(doctor_profile.bio) > 150 else doctor_profile.bio
        }


class AppointmentService:
    """Service de gestion des rendez-vous"""
    
    @staticmethod
    def can_user_book_appointment(user):
        """Vérifie si l'utilisateur peut prendre un rendez-vous"""
        if not user or not user.is_authenticated:
            return False, "Vous devez être connecté pour prendre un rendez-vous."
        
        if user.user_type != 'patient':
            return False, "Seuls les patients peuvent prendre des rendez-vous."
        
        return True, None
    
    @staticmethod
    def get_appointment_booking_instructions():
        """Retourne les instructions pour prendre un rendez-vous"""
        return """Pour prendre un rendez-vous :

1. Cliquez sur "Voir le profil" du médecin choisi
2. Consultez ses disponibilités dans son profil
3. Sélectionnez un créneau disponible
4. Choisissez le type de consultation
5. Confirmez votre rendez-vous

Vous recevrez une confirmation par email."""


class ChatbotResponseFormatter:
    """Formate les réponses du chatbot avec des données structurées"""
    
    @staticmethod
    def format_doctor_list_response(doctors_data, query_info):
        """Formate une liste de médecins pour le chatbot"""
        if not doctors_data:
            specialty_text = f" en **{query_info.get('specialty', '')}**" if query_info.get('specialty') else ""
            location_text = f" à **{query_info.get('location', '')}**" if query_info.get('location') else ""
            
            suggestions = []
            if query_info.get('specialty'):
                suggestions.extend([
                    "Médecin généraliste",
                    "Élargir la zone de recherche",
                    "Voir tous les médecins"
                ])
            else:
                suggestions.extend([
                    "Trouver un cardiologue",
                    "Chercher un dentiste",
                    "Médecin généraliste",
                    "Voir toutes les spécialités"
                ])
            
            return {
                'type': 'no_results',
                'message': f"😔 Désolé, je n'ai trouvé aucun médecin{specialty_text}{location_text}.\n\n"
                          f"💡 **Suggestions :**\n"
                          f"• Essayez une autre spécialité\n"
                          f"• Élargissez votre zone de recherche\n"
                          f"• Contactez notre support pour plus d'aide",
                'suggestions': suggestions,
                'doctors': []
            }
        
        # Construire le message
        count = len(doctors_data)
        specialty_text = query_info.get('specialty', 'médecins')
        location_text = f" à **{query_info.get('location')}**" if query_info.get('location') else ""
        
        message = f"✅ **Excellent !** J'ai trouvé **{count} {specialty_text}** disponible{'s' if count > 1 else ''}{location_text} :\n\n"
        
        for i, doctor in enumerate(doctors_data, 1):
            stars = '⭐' * min(int(doctor['rating']), 5)
            message += f"{i}. **{doctor['name']}** {stars} ({doctor['rating']}/5)\n"
            message += f"   📍 {doctor['location']}\n"
            message += f"   🏥 {doctor['specialties']}\n"
            
            if doctor['next_availability']:
                message += f"   📅 Prochaine dispo: {doctor['next_availability']['datetime_str']}\n"
            else:
                message += f"   📅 Contactez pour les disponibilités\n"
            
            if doctor['min_price']:
                message += f"   💰 À partir de {doctor['min_price']:,} FCFA\n"
            
            message += "\n"
        
        message += "💡 **Que souhaitez-vous faire ?**\n"
        message += "• Voir le profil complet d'un médecin\n"
        message += "• Obtenir plus de détails sur une spécialité\n"
        message += "• Prendre rendez-vous"
        
        return {
            'type': 'doctor_list',
            'message': message,
            'doctors': doctors_data,
            'count': count,
            'suggestions': [
                "Comment prendre rendez-vous ?",
                "Voir les tarifs",
                "Chercher une autre spécialité"
            ]
        }
    
    @staticmethod
    def format_appointment_help_response():
        """Formate une réponse d'aide pour les rendez-vous"""
        return {
            'type': 'appointment_help',
            'message': AppointmentService.get_appointment_booking_instructions(),
            'suggestions': [
                "Chercher un médecin",
                "Voir mes rendez-vous",
                "Annuler un rendez-vous"
            ],
            'doctors': []
        }


class GeminiChatService:
    def __init__(self):
        api_key = os.getenv('GEMINI_API_KEY')
        if api_key:
            genai.configure(api_key=api_key)
            self.model = genai.GenerativeModel('models/gemini-2.0sh-fla')
        else:
            self.model = None
    
    def get_response(self, message):
        if not self.model:
            return "Service chatbot non configuré"
        
        try:
            prompt = f"""
            Tu es Clinia Assistant, un assistant médical virtuel.
            Aide les utilisateurs avec leurs questions médicales générales.
            Réponds en français de manière professionnelle et empathique.
            
            Question: {message}
            """
            response = self.model.generate_content(prompt)
            return response.text
        except Exception as e:
            return f"Erreur: {str(e)}"


chat_service = GeminiChatService()
