import React, { useState, useRef } from 'react';
import { Camera, X, Upload, Trash2 } from 'lucide-react';
import { authAPI } from '../../services/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../Common/LoadingSpinner';

const ProfilePictureModal = ({ isOpen, onClose, currentPicture, onUpdate }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Vérifier le type de fichier
      if (!file.type.startsWith('image/')) {
        toast.error('Veuillez sélectionner une image');
        return;
      }
      
      // Vérifier la taille (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('L\'image ne doit pas dépasser 5 MB');
        return;
      }

      setSelectedFile(file);
      
      // Créer un aperçu
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error('Veuillez sélectionner une image');
      return;
    }

    setUploading(true);
    try {
      const response = await authAPI.uploadProfilePicture(selectedFile);
      toast.success('Photo de profil mise à jour avec succès');
      onUpdate(response.data.profile_picture);
      handleClose();
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(error.response?.data?.error || 'Erreur lors de la mise à jour');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer votre photo de profil ?')) {
      return;
    }

    setUploading(true);
    try {
      await authAPI.deleteProfilePicture();
      toast.success('Photo de profil supprimée');
      onUpdate(null);
      handleClose();
    } catch (error) {
      console.error('Delete error:', error);
      toast.error(error.response?.data?.error || 'Erreur lors de la suppression');
    } finally {
      setUploading(false);
    }
  };

  const handleClose = () => {
    setSelectedFile(null);
    setPreview(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-base-100 rounded-2xl p-8 w-full max-w-md shadow-2xl border-2 border-base-300">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-bold text-2xl text-base-content">Photo de profil</h3>
          <button
            onClick={handleClose}
            className="btn btn-ghost btn-sm btn-circle"
            disabled={uploading}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Aperçu de l'image */}
          <div className="flex flex-col items-center">
            <div className="relative w-48 h-48 rounded-full overflow-hidden border-4 border-base-300 bg-base-200">
              {preview || currentPicture ? (
                <img
                  src={preview || currentPicture}
                  alt="Aperçu"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Camera className="h-16 w-16 text-base-content/40" />
                </div>
              )}
            </div>
            
            <p className="text-sm text-base-content/60 mt-4 text-center">
              {selectedFile ? selectedFile.name : 'Aucune image sélectionnée'}
            </p>
          </div>

          {/* Boutons d'action */}
          <div className="space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />

            <button
              onClick={() => fileInputRef.current?.click()}
              className="btn btn-outline w-full"
              disabled={uploading}
            >
              <Upload className="h-5 w-5" />
              Choisir une image
            </button>

            {selectedFile && (
              <button
                onClick={handleUpload}
                className="btn btn-primary w-full shadow-lg"
                disabled={uploading}
              >
                {uploading ? (
                  <>
                    <LoadingSpinner size="sm" />
                    Envoi en cours...
                  </>
                ) : (
                  <>
                    <Camera className="h-5 w-5" />
                    Mettre à jour
                  </>
                )}
              </button>
            )}

            {currentPicture && (
              <button
                onClick={handleDelete}
                className="btn btn-outline btn-error w-full"
                disabled={uploading}
              >
                <Trash2 className="h-5 w-5" />
                Supprimer la photo
              </button>
            )}
          </div>

          <div className="bg-info/10 border border-info/30 rounded-xl p-4">
            <p className="text-xs text-info">
              <strong>Conseils :</strong>
            </p>
            <ul className="text-xs text-info/80 mt-2 space-y-1">
              <li>• Format: JPG, PNG, GIF</li>
              <li>• Taille max: 5 MB</li>
              <li>• Recommandé: image carrée</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePictureModal;
