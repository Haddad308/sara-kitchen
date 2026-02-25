import {
  collection,
  query,
  where,
  gte,
  getDocs,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  orderBy,
  limit,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { Meal } from './meals';

export type WeeklyPlan = {
  id: string;
  userId: string;
  weekNumber: number;
  year: number;
  meals: {
    day: number;
    mealId: string;
  }[];
  createdAt: Date;
  updatedAt: Date;
};

export async function generateWeeklyPlan(
  userId: string,
  availableMeals: Meal[],
  filters?: {
    priceLevel?: 'budget' | 'moderate' | 'luxury';
    healthiness?: 'poor' | 'moderate' | 'good' | 'excellent';
  }
): Promise<Meal[]> {
  if (availableMeals.length === 0) {
    throw new Error('No meals available for planning');
  }

  // Filter meals based on criteria
  let filteredMeals = availableMeals;

  if (filters?.priceLevel) {
    filteredMeals = filteredMeals.filter(
      (m) => m.priceLevel === filters.priceLevel
    );
  }

  if (filters?.healthiness) {
    filteredMeals = filteredMeals.filter(
      (m) => m.healthiness === filters.healthiness
    );
  }

  if (filteredMeals.length < 7) {
    // If not enough filtered meals, use all available
    filteredMeals = availableMeals;
  }

  // Get previous plans to avoid repetition (14-day gap)
  const now = new Date();
  const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

  const plansRef = collection(db, 'weeklyPlans');
  const q = query(
    plansRef,
    where('userId', '==', userId),
    where('createdAt', '>=', Timestamp.fromDate(twoWeeksAgo)),
    orderBy('createdAt', 'desc'),
    limit(2)
  );

  const snapshot = await getDocs(q);
  
  // Extract recently used meal IDs
  const recentMealIds = new Set<string>();
  snapshot.docs.forEach((doc) => {
    const plan = doc.data() as any;
    plan.meals?.forEach((m: { mealId: string }) => {
      recentMealIds.add(m.mealId);
    });
  });

  // Shuffle and select meals
  const selectedMeals: Meal[] = [];
  const availablePool = filteredMeals.filter(
    (m) => !recentMealIds.has(m.id)
  );

  // If not enough new meals, include some recent ones
  if (availablePool.length < 7) {
    availablePool.push(
      ...filteredMeals.filter((m) => recentMealIds.has(m.id))
    );
  }

  // Fisher-Yates shuffle
  const shuffled = [...availablePool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled.slice(0, 7);
}

export async function saveWeeklyPlan(
  userId: string,
  meals: Meal[]
): Promise<WeeklyPlan | null> {
  try {
    const now = new Date();
    const weekNumber = Math.ceil(
      (now.getDate() - now.getDay() + 1) / 7
    );
    const year = now.getFullYear();

    const mealsData = meals.map((meal, index) => ({
      day: index,
      mealId: meal.id,
    }));

    // Check if plan exists for this week
    const plansRef = collection(db, 'weeklyPlans');
    const q = query(
      plansRef,
      where('userId', '==', userId),
      where('weekNumber', '==', weekNumber),
      where('year', '==', year)
    );

    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
      // Update existing plan
      const planDoc = snapshot.docs[0];
      await updateDoc(planDoc.ref, {
        meals: mealsData,
        updatedAt: Timestamp.fromDate(new Date()),
      });

      return {
        id: planDoc.id,
        userId,
        weekNumber,
        year,
        meals: mealsData,
        createdAt: planDoc.data().createdAt?.toDate?.() || new Date(),
        updatedAt: new Date(),
      };
    } else {
      // Create new plan
      const newPlanRef = doc(collection(db, 'weeklyPlans'));
      await setDoc(newPlanRef, {
        userId,
        weekNumber,
        year,
        meals: mealsData,
        createdAt: Timestamp.fromDate(now),
        updatedAt: Timestamp.fromDate(now),
      });

      return {
        id: newPlanRef.id,
        userId,
        weekNumber,
        year,
        meals: mealsData,
        createdAt: now,
        updatedAt: now,
      };
    }
  } catch (error) {
    console.error('Error saving weekly plan:', error);
    return null;
  }
}

export async function getCurrentWeeklyPlan(
  userId: string
): Promise<WeeklyPlan | null> {
  try {
    const now = new Date();
    const weekNumber = Math.ceil(
      (now.getDate() - now.getDay() + 1) / 7
    );
    const year = now.getFullYear();

    const plansRef = collection(db, 'weeklyPlans');
    const q = query(
      plansRef,
      where('userId', '==', userId),
      where('weekNumber', '==', weekNumber),
      where('year', '==', year)
    );

    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return null;
    }

    const planDoc = snapshot.docs[0];
    const data = planDoc.data();

    return {
      id: planDoc.id,
      userId: data.userId,
      weekNumber: data.weekNumber,
      year: data.year,
      meals: data.meals,
      createdAt: data.createdAt?.toDate?.() || new Date(),
      updatedAt: data.updatedAt?.toDate?.() || new Date(),
    };
  } catch (error) {
    console.error('Error fetching weekly plan:', error);
    return null;
  }
}
