'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart } from 'lucide-react';
import { Meal, toggleFavorite, isFavorited, getUserFavorites } from '@/lib/meals';

interface MealsTabProps {
  userId: string;
  meals: Meal[];
}

const priceLabels = {
  budget: '💰 اقتصادي',
  moderate: '💵 متوسط',
  luxury: '💎 فاخر',
};

const seasonLabels = {
  spring: '🌸 ربيع',
  summer: '☀️ صيف',
  winter: '❄️ شتاء',
  autumn: '🍂 خريف',
};

const healthLabels = {
  poor: '❌ منخفض',
  moderate: '⚠️ متوسط',
  good: '✅ جيد',
  excellent: '⭐ ممتاز',
};

const badgeVariants = {
  budget: 'secondary',
  moderate: 'default',
  luxury: 'destructive',
} as const;

export function MealsTab({ userId, meals }: MealsTabProps) {
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFavorites = async () => {
      try {
        const favoriteMeals = await getUserFavorites(userId);
        setFavorites(new Set(favoriteMeals.map((m) => m.id)));
      } catch (error) {
        console.error('Error loading favorites:', error);
      } finally {
        setLoading(false);
      }
    };

    loadFavorites();
  }, [userId]);

  const handleToggleFavorite = async (mealId: string) => {
    try {
      const isFav = favorites.has(mealId);
      await toggleFavorite(userId, mealId);

      if (isFav) {
        setFavorites((prev) => {
          const newSet = new Set(prev);
          newSet.delete(mealId);
          return newSet;
        });
      } else {
        setFavorites((prev) => new Set(prev).add(mealId));
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  return (
    <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
      {meals.map((meal) => (
        <Card
          key={meal.id}
          className="hover:shadow-lg transition-shadow overflow-hidden"
        >
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <CardTitle className="text-xl mb-1">{meal.name}</CardTitle>
                <CardDescription className="text-sm">
                  {meal.description}
                </CardDescription>
              </div>
              <button
                onClick={() => handleToggleFavorite(meal.id)}
                className="text-2xl transition-transform hover:scale-110"
              >
                {favorites.has(meal.id) ? '❤️' : '🤍'}
              </button>
            </div>
          </CardHeader>

          <CardContent>
            <div className="space-y-4">
              {/* Badges */}
              <div className="flex flex-wrap gap-2">
                <Badge
                  variant={
                    badgeVariants[
                      meal.priceLevel as keyof typeof badgeVariants
                    ]
                  }
                >
                  {priceLabels[meal.priceLevel as keyof typeof priceLabels]}
                </Badge>
                <Badge variant="outline">
                  {seasonLabels[meal.season as keyof typeof seasonLabels]}
                </Badge>
                <Badge variant="secondary">
                  صحة:{' '}
                  {healthLabels[meal.healthiness as keyof typeof healthLabels]}
                </Badge>
              </div>

              {/* Ingredients */}
              <div>
                <h4 className="font-semibold text-sm mb-2">🥘 المكونات:</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  {meal.ingredients?.slice(0, 3).map((ing, idx) => (
                    <li key={idx}>
                      ✨ {ing.name} - {ing.amount} {ing.unit}
                    </li>
                  ))}
                  {meal.ingredients && meal.ingredients.length > 3 && (
                    <li className="text-xs italic">
                      + {meal.ingredients.length - 3} مكونات أخرى
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
