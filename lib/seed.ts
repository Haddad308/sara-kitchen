import { collection, query, limit, getDocs, addDoc } from 'firebase/firestore';
import { db } from './firebase';
import { SARA_MEALS } from './constants';

export async function seedMeals() {
  try {
    // Check if meals already exist
    const mealsRef = collection(db, 'meals');
    const q = query(mealsRef, limit(1));
    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
      console.log('Meals already seeded');
      return;
    }

    // Insert meals
    const mealsToInsert = SARA_MEALS.map((meal) => ({
      name: meal.name,
      nameEn: meal.nameEn,
      description: meal.description,
      descriptionEn: meal.descriptionEn,
      priceLevel: meal.priceLevel,
      season: meal.season,
      healthiness: meal.healthiness,
      ingredients: meal.ingredients,
      createdAt: new Date(),
    }));

    for (const meal of mealsToInsert) {
      await addDoc(mealsRef, meal);
    }

    console.log('Meals seeded successfully');
  } catch (error) {
    console.error('Error seeding meals:', error);
  }
}

