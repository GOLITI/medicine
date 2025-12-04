import React, { useState, useRef, useEffect } from 'react';
import { chatbotAPI } from '../../services/api';
import { Send, Bot, User, Loader, Star, MapPin, Calendar, DollarSign, ExternalLink, Phone } from 'lucide-react';
import LoadingSpinner from '../Common/LoadingSpinner';
import { Link } from 'react-router-dom';

const ChatBot = () => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [sessionId, setSessionId] = useState(null);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Générer un sessionId unique au premier chargement
    const newSessionId = `chat-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    setSessionId(newSessionId);
    
    // Message de bienvenue
    setMessages([{
      id: 1,
      type: 'bot',
      content: 'Bonjour ! 👋 Je suis **Clinia Assistant**, votre assistant médical intelligent.\n\n' +
               'Je peux vous aider à :\n' +
               '• 🔍 **Trouver un médecin** par spécialité et localisation\n' +
               '• 📅 **Prendre rendez-vous** avec un praticien\n' +
               '• ❓ **Répondre à vos questions** médicales générales\n\n' +
               'Comment puis-je vous aider aujourd\'hui ?',
      timestamp: new Date(),
      responseType: 'general_question',
      suggestions: [
        'Trouver un cardiologue',
        'Chercher un dentiste',
        'Médecin généraliste',
        'Prendre rendez-vous',
        'Voir les spécialités'
      ]
    }]);
  }, []);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!inputMessage.trim() || loading) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const messageToSend = inputMessage;
    setInputMessage('');
    setLoading(true);

    try {
      const response = await chatbotAPI.sendMessage({
        message: messageToSend,
        session_id: sessionId
      });

      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: response.data.bot_response,
        timestamp: new Date(),
        responseType: response.data.response_data?.type || 'general_question',
        doctorsData: response.data.response_data?.doctors || [],
        suggestions: response.data.response_data?.suggestions || []
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: 'Désolé, une erreur s\'est produite. Veuillez réessayer.',
        timestamp: new Date(),
        responseType: 'error'
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const formatMessage = (content) => {
    // Convertir le markdown simple en HTML
    let formatted = content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Gras
      .replace(/\*(.*?)\*/g, '<em>$1</em>') // Italique
      .replace(/^• (.+)$/gm, '<div class="ml-2">• $1</div>') // Listes à puces
      .replace(/^(\d+)\. (.+)$/gm, '<div class="ml-2">$1. $2</div>') // Listes numérotées
      .replace(/\n\n/g, '<br/><br/>') // Double saut de ligne
      .replace(/\n/g, '<br/>'); // Simple saut de ligne
    
    return formatted;
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderStars = (rating) => {
    return (
      <div className="flex items-center space-x-1">
        {[...Array(5)].map((_, index) => (
          <Star
            key={index}
            className={`h-4 w-4 ${
              index < Math.floor(rating)
                ? 'text-yellow-400 fill-yellow-400'
                : 'text-gray-300'
            }`}
          />
        ))}
        <span className="text-sm font-medium text-gray-700 ml-1">{rating}</span>
      </div>
    );
  };

  const renderDoctorCard = (doctor) => {
    return (
      <div key={doctor.id} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start mb-3">
          <div>
            <h4 className="font-semibold text-gray-900">{doctor.name}</h4>
            <p className="text-sm text-gray-600">{doctor.specialties}</p>
          </div>
          {renderStars(doctor.rating)}
        </div>

        <div className="space-y-2 mb-3">
          <div className="flex items-start text-sm text-gray-600">
            <MapPin className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0 text-gray-400" />
            <span>{doctor.location}</span>
          </div>
          
          {doctor.next_availability && (
            <div className="flex items-center text-sm text-green-600">
              <Calendar className="h-4 w-4 mr-2 flex-shrink-0" />
              <span>Dispo: {doctor.next_availability.datetime_str}</span>
            </div>
          )}
          
          {doctor.min_price && (
            <div className="flex items-center text-sm text-gray-700">
              <DollarSign className="h-4 w-4 mr-2 flex-shrink-0 text-gray-400" />
              <span>À partir de {doctor.min_price.toLocaleString()} FCFA</span>
            </div>
          )}

          {doctor.phone && doctor.phone !== 'Non disponible' && (
            <div className="flex items-center text-sm text-gray-600">
              <Phone className="h-4 w-4 mr-2 flex-shrink-0 text-gray-400" />
              <span>{doctor.phone}</span>
            </div>
          )}
        </div>

        {doctor.bio && (
          <p className="text-xs text-gray-500 mb-3 line-clamp-2">{doctor.bio}</p>
        )}

        <div className="flex space-x-2">
          <Link
            to={doctor.profile_url}
            className="flex-1 btn btn-primary btn-sm"
          >
            <ExternalLink className="h-4 w-4 mr-1" />
            Voir le profil
          </Link>
          <Link
            to={`${doctor.profile_url}/book`}
            className="flex-1 btn btn-outline btn-primary btn-sm"
          >
            <Calendar className="h-4 w-4 mr-1" />
            Réserver
          </Link>
        </div>
      </div>
    );
  };

  const renderSuggestions = (suggestions) => {
    if (!suggestions || suggestions.length === 0) return null;

    return (
      <div className="mt-3 flex flex-wrap gap-2">
        {suggestions.map((suggestion, index) => (
          <button
            key={index}
            onClick={() => {
              setInputMessage(suggestion);
            }}
            className="inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-full 
                     bg-white border-2 border-primary-200 text-primary-700
                     hover:bg-primary-50 hover:border-primary-300 
                     transition-all duration-200 shadow-sm hover:shadow
                     cursor-pointer"
          >
            {suggestion}
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-[600px] bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-500 to-primary-600 text-white px-6 py-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center backdrop-blur-sm">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-semibold text-lg">Clinia Assistant</h3>
            <p className="text-primary-100 text-sm flex items-center">
              <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
              En ligne - Assistant médical IA
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`flex items-start space-x-3 max-w-[85%] ${
                message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''
              }`}
            >
              <div
                className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center shadow-sm ${
                  message.type === 'user'
                    ? 'bg-gradient-to-br from-primary-500 to-primary-600'
                    : 'bg-white border-2 border-gray-200'
                }`}
              >
                {message.type === 'user' ? (
                  <User className="h-5 w-5 text-white" />
                ) : (
                  <Bot className="h-5 w-5 text-primary-500" />
                )}
              </div>
              <div className="flex-1">
                <div
                  className={`px-4 py-3 rounded-2xl shadow-sm ${
                    message.type === 'user'
                      ? 'bg-gradient-to-br from-primary-500 to-primary-600 text-white rounded-br-none'
                      : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none'
                  }`}
                >
                  <div 
                    className="text-sm leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: formatMessage(message.content) }}
                  />
                  <p
                    className={`text-xs mt-2 ${
                      message.type === 'user'
                        ? 'text-primary-100'
                        : 'text-gray-400'
                    }`}
                  >
                    {formatTime(message.timestamp)}
                  </p>
                </div>

                {/* Doctor Cards */}
                {message.type === 'bot' && 
                 message.responseType === 'doctor_list' && 
                 message.doctorsData && 
                 message.doctorsData.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {message.doctorsData.map(doctor => renderDoctorCard(doctor))}
                  </div>
                )}

                {/* Suggestions */}
                {message.type === 'bot' && message.suggestions && (
                  renderSuggestions(message.suggestions)
                )}
              </div>
            </div>
          </div>
        ))}
        
        {loading && (
          <div className="flex justify-start">
            <div className="flex items-start space-x-3 max-w-[80%]">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-white border-2 border-gray-200 flex items-center justify-center">
                <Bot className="h-5 w-5 text-primary-500" />
              </div>
              <div className="px-4 py-3 rounded-2xl bg-white border border-gray-200 rounded-bl-none shadow-sm">
                <div className="flex items-center space-x-2">
                  <LoadingSpinner size="sm" />
                  <span className="text-sm text-gray-600">Clinia Assistant analyse votre demande...</span>
                </div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSendMessage} className="p-4 border-t-2 border-gray-100 bg-white">
        <div className="relative">
          <textarea
            rows={1}
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => {
              // Enter to send, Shift+Enter for newline
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage(e);
              }
            }}
            placeholder="Tapez votre message ici... (Ex: Je cherche un cardiologue à Cocody)"
            aria-label="Message"
            className="resize-none w-full pr-32 pl-4 py-3 rounded-xl border-2 border-gray-200 
                     focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
                     transition-all duration-200"
            disabled={loading}
          />

          <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center space-x-2">
            <button
              type="submit"
              disabled={!inputMessage.trim() || loading}
              className="btn btn-primary btn-sm flex items-center space-x-2 disabled:opacity-50 
                       disabled:cursor-not-allowed shadow-sm hover:shadow transition-all duration-200"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Envoyer</span>
            </button>
          </div>
        </div>

        <p className="text-xs text-gray-500 mt-2 text-left flex items-center">
          <span className="text-yellow-500 mr-1">⚠️</span>
          Clinia Assistant peut faire des erreurs. Consultez toujours un professionnel de santé.
        </p>
      </form>
    </div>
  );
};

export default ChatBot;