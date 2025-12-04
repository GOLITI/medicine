#!/usr/bin/env python
"""
Script de migration des données experience_years vers practice_start_date
"""
import os
import sys
import django

# Setup Django
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from user_app.models import DoctorProfile
from django.utils import timezone
from datetime import timedelta

def migrate_experience_to_date():
    """Convertir experience_years en practice_start_date pour tous les docteurs"""
    
    doctors = DoctorProfile.objects.all()
    migrated_count = 0
    skipped_count = 0
    
    print(f"\n🔄 Migration de {doctors.count()} profils de médecins...\n")
    
    for doctor in doctors:
        # Si practice_start_date est déjà défini, ne rien faire
        if doctor.practice_start_date:
            print(f"⏭️  Dr. {doctor.user.get_full_name()} - practice_start_date déjà défini ({doctor.practice_start_date})")
            skipped_count += 1
            continue
        
        # Si experience_years existe, calculer practice_start_date
        if doctor.experience_years:
            years_ago = doctor.experience_years
            doctor.practice_start_date = timezone.now().date() - timedelta(days=years_ago * 365)
            doctor.save()
            
            print(f"✅ Dr. {doctor.user.get_full_name()}")
            print(f"   - Experience: {years_ago} ans")
            print(f"   - Date calculée: {doctor.practice_start_date}")
            print(f"   - Vérification: {doctor.calculated_experience_years} ans\n")
            migrated_count += 1
        else:
            print(f"⚠️  Dr. {doctor.user.get_full_name()} - pas de experience_years défini")
            skipped_count += 1
    
    print(f"\n{'='*60}")
    print(f"✅ Migration terminée!")
    print(f"{'='*60}")
    print(f"   - Migrés: {migrated_count}")
    print(f"   - Ignorés: {skipped_count}")
    print(f"   - Total: {doctors.count()}")
    print(f"{'='*60}\n")

if __name__ == '__main__':
    migrate_experience_to_date()
