"""
Script de démonstration du calcul des étoiles
Montre comment la moyenne est calculée avec plusieurs avis
"""

def calculate_star_display(reviews):
    """
    Calcule l'affichage des étoiles basé sur une liste d'avis
    
    Args:
        reviews: Liste de notes (entre 1 et 5)
    
    Returns:
        dict avec average_rating, review_count, et visual
    """
    if not reviews:
        return {
            'average_rating': 0,
            'review_count': 0,
            'visual': '☆☆☆☆☆',
            'display': 'Nouveau'
        }
    
    # Calcul de la moyenne
    total = sum(reviews)
    count = len(reviews)
    average = total / count
    
    # Arrondi pour l'affichage visuel
    rounded = round(average)
    
    # Création de l'affichage visuel
    stars_filled = '⭐' * rounded
    stars_empty = '☆' * (5 - rounded)
    visual = stars_filled + stars_empty
    
    return {
        'average_rating': round(average, 1),
        'review_count': count,
        'visual': visual,
        'display': f'{average:.1f} ⭐ ({count} avis)'
    }


if __name__ == '__main__':
    print('╔════════════════════════════════════════════════════════════════════╗')
    print('║            🧮 DÉMONSTRATION DU CALCUL DES ÉTOILES                  ║')
    print('╚════════════════════════════════════════════════════════════════════╝')
    print()
    
    # Scénario 1 : Un seul avis excellent
    print('📋 SCÉNARIO 1 : Un patient donne 5 étoiles')
    print('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    reviews1 = [5]
    result1 = calculate_star_display(reviews1)
    print(f'   Notes reçues: {reviews1}')
    print(f'   Calcul: {sum(reviews1)} ÷ {len(reviews1)} = {result1["average_rating"]}')
    print(f'   Affichage: {result1["visual"]} {result1["display"]}')
    print()
    
    # Scénario 2 : Deux avis différents
    print('📋 SCÉNARIO 2 : Deux patients notent différemment')
    print('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    reviews2 = [5, 4]
    result2 = calculate_star_display(reviews2)
    print(f'   Patient A: 5 ⭐⭐⭐⭐⭐')
    print(f'   Patient B: 4 ⭐⭐⭐⭐')
    print(f'   Calcul: ({" + ".join(map(str, reviews2))}) ÷ {len(reviews2)} = {result2["average_rating"]}')
    print(f'   Affichage: {result2["visual"]} {result2["display"]}')
    print()
    
    # Scénario 3 : Plusieurs avis variés
    print('📋 SCÉNARIO 3 : Cinq patients avec des notes variées')
    print('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    reviews3 = [5, 4, 5, 3, 5]
    result3 = calculate_star_display(reviews3)
    print(f'   Patient A: 5 ⭐⭐⭐⭐⭐ (Excellent)')
    print(f'   Patient B: 4 ⭐⭐⭐⭐   (Bien)')
    print(f'   Patient C: 5 ⭐⭐⭐⭐⭐ (Excellent)')
    print(f'   Patient D: 3 ⭐⭐⭐     (Moyen)')
    print(f'   Patient E: 5 ⭐⭐⭐⭐⭐ (Excellent)')
    print(f'   Calcul: ({" + ".join(map(str, reviews3))}) ÷ {len(reviews3)} = {result3["average_rating"]}')
    print(f'   Affichage: {result3["visual"]} {result3["display"]}')
    print()
    
    # Scénario 4 : Avec des avis négatifs
    print('📋 SCÉNARIO 4 : Mélange d\'avis positifs et négatifs')
    print('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    reviews4 = [5, 2, 4, 1, 5, 3]
    result4 = calculate_star_display(reviews4)
    print(f'   Patient A: 5 ⭐⭐⭐⭐⭐')
    print(f'   Patient B: 2 ⭐⭐       (Mécontent)')
    print(f'   Patient C: 4 ⭐⭐⭐⭐')
    print(f'   Patient D: 1 ⭐         (Très mécontent)')
    print(f'   Patient E: 5 ⭐⭐⭐⭐⭐')
    print(f'   Patient F: 3 ⭐⭐⭐')
    print(f'   Calcul: ({" + ".join(map(str, reviews4))}) ÷ {len(reviews4)} = {result4["average_rating"]}')
    print(f'   Affichage: {result4["visual"]} {result4["display"]}')
    print()
    
    # Scénario 5 : Nouveau docteur
    print('📋 SCÉNARIO 5 : Nouveau docteur sans avis')
    print('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    reviews5 = []
    result5 = calculate_star_display(reviews5)
    print(f'   Nombre d\'avis: 0')
    print(f'   Affichage: {result5["visual"]} {result5["display"]}')
    print()
    
    print('╔════════════════════════════════════════════════════════════════════╗')
    print('║                          ⚠️ IMPORTANT                              ║')
    print('╚════════════════════════════════════════════════════════════════════╝')
    print()
    print('🚫 IL N\'EST PAS POSSIBLE de donner 40 étoiles !')
    print('   • L\'échelle est STRICTEMENT de 1 à 5 étoiles')
    print('   • Validation dans le modèle: MinValueValidator(1), MaxValueValidator(5)')
    print('   • Si quelqu\'un essaie de donner 40, l\'API retournera une erreur')
    print()
    print('✅ Le système calcule toujours une MOYENNE :')
    print('   • 10 patients donnent 5 étoiles = Moyenne 5.0 ⭐')
    print('   • 5 patients donnent 5 étoiles + 5 donnent 3 = Moyenne 4.0 ⭐')
    print('   • Plus il y a d\'avis, plus la note est représentative')
    print()
