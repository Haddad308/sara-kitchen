import { collection, query, limit, getDocs, addDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { SARA_MEALS } from '@/lib/constants';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    // Check if meals already exist
    const mealsRef = collection(db, 'meals');
    const q = query(mealsRef, limit(1));
    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
      return NextResponse.json(
        { message: 'Meals already seeded' },
        { status: 200 }
      );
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

    return NextResponse.json(
      { message: 'Meals seeded successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error seeding meals:', error);
    return NextResponse.json(
      { error: 'Failed to seed meals' },
      { status: 500 }
    );
  }
}
