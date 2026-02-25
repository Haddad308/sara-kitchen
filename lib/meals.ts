import { 
  collection, 
  query, 
  where, 
  getDocs, 
  doc, 
  getDoc,
  addDoc,
  deleteDoc,
  Query,
  DocumentData,
} from 'firebase/firestore';
import { db } from './firebase';

export type Meal = {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  descriptionEn: string;
  priceLevel: 'budget' | 'moderate' | 'luxury';
  season: 'spring' | 'summer' | 'winter' | 'autumn';
  healthiness: 'poor' | 'moderate' | 'good' | 'excellent';
  ingredients: Array<{
    name: string;
    amount: number;
    unit: string;
  }>;
  createdAt: Date;
};

export type Favorite = {
  id: string;
  userId: string;
  mealId: string;
  createdAt: Date;
};

export async function getAllMeals(): Promise<Meal[]> {
  try {
    const mealsRef = collection(db, 'meals');
    const snapshot = await getDocs(mealsRef);
    
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.() || new Date(),
    })) as Meal[];
  } catch (error) {
    console.error('Error fetching meals:', error);
    return [];
  }
}

export type CreateMealInput = Omit<Meal, 'id' | 'createdAt'>;

export async function createMeal(
  meal: CreateMealInput
): Promise<Meal | null> {
  try {
    const mealsRef = collection(db, 'meals');
    const docRef = await addDoc(mealsRef, {
      ...meal,
      createdAt: new Date(),
    });

    return {
      id: docRef.id,
      ...meal,
      createdAt: new Date(),
    };
  } catch (error) {
    console.error('Error creating meal:', error);
    return null;
  }
}

export async function getMealById(id: string): Promise<Meal | null> {
  try {
    const mealRef = doc(db, 'meals', id);
    const mealSnap = await getDoc(mealRef);

    if (mealSnap.exists()) {
      return {
        id: mealSnap.id,
        ...mealSnap.data(),
        createdAt: mealSnap.data().createdAt?.toDate?.() || new Date(),
      } as Meal;
    }

    return null;
  } catch (error) {
    console.error('Error fetching meal:', error);
    return null;
  }
}

export async function getUserFavorites(userId: string): Promise<Meal[]> {
  try {
    // Get user's favorite meal IDs
    const favoritesRef = collection(db, 'favorites');
    const q = query(favoritesRef, where('userId', '==', userId));
    const snapshot = await getDocs(q);

    const mealIds = snapshot.docs.map((doc) => doc.data().mealId);

    if (mealIds.length === 0) {
      return [];
    }

    // Get the actual meal documents
    const mealsRef = collection(db, 'meals');
    const mealDocs = await Promise.all(
      mealIds.map((id) => getDoc(doc(db, 'meals', id)))
    );

    return mealDocs
      .filter((doc) => doc.exists())
      .map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.() || new Date(),
      })) as Meal[];
  } catch (error) {
    console.error('Error fetching favorites:', error);
    return [];
  }
}

export async function toggleFavorite(
  userId: string,
  mealId: string
): Promise<boolean> {
  try {
    const favoritesRef = collection(db, 'favorites');
    const q = query(
      favoritesRef,
      where('userId', '==', userId),
      where('mealId', '==', mealId)
    );
    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
      // Remove favorite
      const favDoc = snapshot.docs[0];
      await deleteDoc(favDoc.ref);
      return false;
    } else {
      // Add favorite
      await addDoc(favoritesRef, {
        userId,
        mealId,
        createdAt: new Date(),
      });
      return true;
    }
  } catch (error) {
    console.error('Error toggling favorite:', error);
    return false;
  }
}

export async function isFavorited(
  userId: string,
  mealId: string
): Promise<boolean> {
  try {
    const favoritesRef = collection(db, 'favorites');
    const q = query(
      favoritesRef,
      where('userId', '==', userId),
      where('mealId', '==', mealId)
    );
    const snapshot = await getDocs(q);

    return !snapshot.empty;
  } catch (error) {
    console.error('Error checking favorite:', error);
    return false;
  }
}

export function filterMealsByPriceLevel(
  meals: Meal[],
  level: 'budget' | 'moderate' | 'luxury'
): Meal[] {
  return meals.filter((meal) => meal.priceLevel === level);
}

export function filterMealsBySeason(
  meals: Meal[],
  season: 'spring' | 'summer' | 'winter' | 'autumn'
): Meal[] {
  return meals.filter((meal) => meal.season === season);
}

export function filterMealsByHealthiness(
  meals: Meal[],
  level: 'poor' | 'moderate' | 'good' | 'excellent'
): Meal[] {
  return meals.filter((meal) => meal.healthiness === level);
}
