"""
Script pour ajouter des données de tarification de test
python manage.py shell < add_pricing_test_data.py
"""

from user_app.models import DoctorProfile
from doctor_app.models import ConsultationType, MedicalAct

# Récupérer un médecin (ID 2 - Issouf Fofana)
try:
    doctor = DoctorProfile.objects.get(id=2)
    print(f"✅ Médecin trouvé: Dr. {doctor.user.get_full_name()}")
    
    # Ajouter des types de consultation
    print("\n📋 Ajout des types de consultation...")
    
    consultation_types = [
        {
            'type': 'standard',
            'fee': 15000,
            'duration': 30,
            'description': 'Consultation médicale standard'
        },
        {
            'type': 'urgence',
            'fee': 25000,
            'duration': 20,
            'description': 'Consultation en urgence'
        },
        {
            'type': 'suivi',
            'fee': 10000,
            'duration': 15,
            'description': 'Consultation de suivi'
        },
        {
            'type': 'teleconsultation',
            'fee': 12000,
            'duration': 20,
            'description': 'Consultation par vidéo'
        },
    ]
    
    for ct_data in consultation_types:
        ct, created = ConsultationType.objects.get_or_create(
            doctor=doctor,
            type=ct_data['type'],
            defaults={
                'fee': ct_data['fee'],
                'duration': ct_data['duration'],
                'description': ct_data['description'],
                'is_active': True
            }
        )
        if created:
            print(f"  ✅ {ct.get_type_display()}: {ct.fee} FCFA ({ct.duration} min)")
        else:
            print(f"  ⏭️  {ct.get_type_display()} existe déjà")
    
    # Ajouter des actes médicaux
    print("\n💉 Ajout des actes médicaux...")
    
    medical_acts = [
        {
            'name': 'ECG (Électrocardiogramme)',
            'category': 'diagnostic',
            'price': 5000,
            'description': 'Examen cardiaque'
        },
        {
            'name': 'Pansement simple',
            'category': 'therapeutic',
            'price': 2000,
            'description': 'Soin et pansement d\'une plaie'
        },
        {
            'name': 'Injection intramusculaire',
            'category': 'therapeutic',
            'price': 1500,
            'description': 'Administration d\'un médicament par injection'
        },
        {
            'name': 'Certificat médical',
            'category': 'administrative',
            'price': 3000,
            'description': 'Délivrance d\'un certificat médical'
        },
        {
            'name': 'Test de glycémie',
            'category': 'diagnostic',
            'price': 1000,
            'description': 'Mesure du taux de sucre dans le sang'
        },
        {
            'name': 'Prise de tension',
            'category': 'diagnostic',
            'price': 500,
            'description': 'Mesure de la tension artérielle'
        },
    ]
    
    for act_data in medical_acts:
        act, created = MedicalAct.objects.get_or_create(
            doctor=doctor,
            name=act_data['name'],
            defaults={
                'category': act_data['category'],
                'price': act_data['price'],
                'description': act_data['description'],
                'is_active': True
            }
        )
        if created:
            print(f"  ✅ {act.name}: {act.price} FCFA")
        else:
            print(f"  ⏭️  {act.name} existe déjà")
    
    # Mettre à jour les moyens de paiement
    print("\n💳 Mise à jour des moyens de paiement...")
    doctor.accepts_mobile_money = True
    doctor.payment_methods = ['cash', 'mobile_money', 'card']
    doctor.accepts_insurance = True
    doctor.insurance_partners = ['IPRESS', 'WARI', 'IPM']
    doctor.offers_payment_plans = False
    doctor.save()
    print("  ✅ Moyens de paiement configurés")
    
    print("\n✨ Données de test ajoutées avec succès!")
    print(f"\n📊 Résumé:")
    print(f"  - {doctor.consultation_types.count()} types de consultation")
    print(f"  - {doctor.medical_acts.count()} actes médicaux")
    print(f"  - Mobile Money: {'Oui' if doctor.accepts_mobile_money else 'Non'}")
    print(f"  - Assurance: {'Oui' if doctor.accepts_insurance else 'Non'}")
    print(f"  - Mutuelles partenaires: {', '.join(doctor.insurance_partners)}")

except DoctorProfile.DoesNotExist:
    print("❌ Médecin avec ID 2 introuvable")
    print("Veuillez ajuster l'ID dans le script")
