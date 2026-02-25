import {
  collection,
  query,
  where,
  getDocs,
  doc,
  setDoc,
  updateDoc,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { Meal } from './meals';

export type ShoppingItem = {
  name: string;
  amount: number;
  unit: string;
};

export type ShoppingList = {
  id: string;
  userId: string;
  weekNumber: number;
  year: number;
  items: ShoppingItem[];
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export function aggregateIngredientsFromMeals(meals: Meal[]): ShoppingItem[] {
  const ingredientMap = new Map<string, ShoppingItem>();

  meals.forEach((meal) => {
    meal.ingredients?.forEach((ingredient) => {
      const key = `${ingredient.name}|${ingredient.unit}`;

      if (ingredientMap.has(key)) {
        const existing = ingredientMap.get(key)!;
        existing.amount += ingredient.amount;
      } else {
        ingredientMap.set(key, {
          name: ingredient.name,
          amount: ingredient.amount,
          unit: ingredient.unit,
        });
      }
    });
  });

  return Array.from(ingredientMap.values()).sort((a, b) =>
    a.name.localeCompare(b.name)
  );
}

export async function saveShoppingList(
  userId: string,
  items: ShoppingItem[]
): Promise<ShoppingList | null> {
  try {
    const now = new Date();
    const weekNumber = Math.ceil(
      (now.getDate() - now.getDay() + 1) / 7
    );
    const year = now.getFullYear();

    // Check if shopping list exists for this week
    const listsRef = collection(db, 'shoppingLists');
    const q = query(
      listsRef,
      where('userId', '==', userId),
      where('weekNumber', '==', weekNumber),
      where('year', '==', year)
    );

    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
      // Update existing list
      const listDoc = snapshot.docs[0];
      await updateDoc(listDoc.ref, {
        items: items,
        updatedAt: Timestamp.fromDate(new Date()),
      });

      return {
        id: listDoc.id,
        userId,
        weekNumber,
        year,
        items,
        completed: listDoc.data().completed || false,
        createdAt: listDoc.data().createdAt?.toDate?.() || new Date(),
        updatedAt: new Date(),
      };
    } else {
      // Create new list
      const newListRef = doc(collection(db, 'shoppingLists'));
      await setDoc(newListRef, {
        userId,
        weekNumber,
        year,
        items,
        completed: false,
        createdAt: Timestamp.fromDate(now),
        updatedAt: Timestamp.fromDate(now),
      });

      return {
        id: newListRef.id,
        userId,
        weekNumber,
        year,
        items,
        completed: false,
        createdAt: now,
        updatedAt: now,
      };
    }
  } catch (error) {
    console.error('Error saving shopping list:', error);
    return null;
  }
}

export async function getCurrentShoppingList(
  userId: string
): Promise<ShoppingList | null> {
  try {
    const now = new Date();
    const weekNumber = Math.ceil(
      (now.getDate() - now.getDay() + 1) / 7
    );
    const year = now.getFullYear();

    const listsRef = collection(db, 'shoppingLists');
    const q = query(
      listsRef,
      where('userId', '==', userId),
      where('weekNumber', '==', weekNumber),
      where('year', '==', year)
    );

    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return null;
    }

    const listDoc = snapshot.docs[0];
    const data = listDoc.data();

    return {
      id: listDoc.id,
      userId: data.userId,
      weekNumber: data.weekNumber,
      year: data.year,
      items: data.items,
      completed: data.completed || false,
      createdAt: data.createdAt?.toDate?.() || new Date(),
      updatedAt: data.updatedAt?.toDate?.() || new Date(),
    };
  } catch (error) {
    console.error('Error fetching shopping list:', error);
    return null;
  }
}

export async function toggleShoppingListCompletion(
  listId: string,
  completed: boolean
): Promise<boolean> {
  try {
    const listRef = doc(db, 'shoppingLists', listId);
    await updateDoc(listRef, {
      completed: completed,
      updatedAt: Timestamp.fromDate(new Date()),
    });

    return true;
  } catch (error) {
    console.error('Error updating shopping list:', error);
    return false;
  }
}
