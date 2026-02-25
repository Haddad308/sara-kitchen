'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  getCurrentWeeklyPlan,
  WeeklyPlan,
} from '@/lib/weekly-plan';
import {
  getCurrentShoppingList,
  saveShoppingList,
  aggregateIngredientsFromMeals,
  ShoppingList,
  ShoppingItem,
  toggleShoppingListCompletion,
} from '@/lib/shopping-list';
import { Meal } from '@/lib/meals';
import { getAllMeals } from '@/lib/meals';
import { LoadingSpinner } from '@/components/loading-spinner';

interface ShoppingListTabProps {
  userId: string;
}

export function ShoppingListTab({ userId }: ShoppingListTabProps) {
  const [shoppingList, setShoppingList] = useState<ShoppingList | null>(null);
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    loadShoppingList();
  }, [userId]);

  const loadShoppingList = async () => {
    setIsLoading(true);
    try {
      const list = await getCurrentShoppingList(userId);
      setShoppingList(list);

      if (list) {
        setItems(list.items || []);
      }
    } catch (error) {
      console.error('Error loading shopping list:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateFromPlan = async () => {
    setIsGenerating(true);
    try {
      const plan = await getCurrentWeeklyPlan(userId);

      if (!plan || !plan.meals || plan.meals.length === 0) {
        alert('لم تقم بإنشاء جدول أسبوعي بعد!');
        return;
      }

      const allMeals = await getAllMeals();
      const planMeals = plan.meals
        .map((p) => allMeals.find((m) => m.id === p.mealId))
        .filter(Boolean) as Meal[];

      const aggregated = aggregateIngredientsFromMeals(planMeals);
      const saved = await saveShoppingList(userId, aggregated);

      if (saved) {
        setShoppingList(saved);
        setItems(saved.items || []);
      }
    } catch (error) {
      console.error('Error generating shopping list:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleToggleCompletion = async () => {
    if (!shoppingList) return;

    try {
      const newStatus = !shoppingList.completed;
      await toggleShoppingListCompletion(shoppingList.id, newStatus);
      setShoppingList({
        ...shoppingList,
        completed: newStatus,
      });
    } catch (error) {
      console.error('Error updating shopping list:', error);
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      {/* Generate Button */}
      <Card>
        <CardHeader>
          <CardTitle>توليد قائمة التسوق</CardTitle>
          <CardDescription>
            سيتم حساب جميع المكونات المطلوبة للوجبات المخطط لها
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            onClick={handleGenerateFromPlan}
            disabled={isGenerating}
            className="w-full bg-primary hover:bg-primary/90"
            size="lg"
          >
            {isGenerating
              ? 'جاري التوليد...'
              : 'توليد قائمة من الجدول الأسبوعي'}
          </Button>
        </CardContent>
      </Card>

      {/* Shopping List Display */}
      {items.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>قائمة التسوق</CardTitle>
              <CardDescription>
                {items.length} عنصر في القائمة
              </CardDescription>
            </div>
            {shoppingList && (
              <Button
                variant={shoppingList.completed ? 'default' : 'outline'}
                size="sm"
                onClick={handleToggleCompletion}
              >
                {shoppingList.completed ? '✓ مكتمل' : 'وضع علامة مكتمل'}
              </Button>
            )}
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {items.map((item, index) => (
                <div
                  key={index}
                  className={`flex items-center gap-3 p-3 rounded-lg border border-border transition-opacity ${
                    shoppingList?.completed ? 'opacity-60' : ''
                  }`}
                >
                  <Checkbox
                    id={`item-${index}`}
                    disabled={shoppingList?.completed}
                  />
                  <label
                    htmlFor={`item-${index}`}
                    className="flex-1 cursor-pointer"
                  >
                    <div className="font-medium">{item.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {item.amount} {item.unit}
                    </div>
                  </label>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {items.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <p className="text-muted-foreground mb-4">
              لم تقم بإنشاء قائمة تسوق بعد
            </p>
            <p className="text-sm text-muted-foreground">
              قم بإنشاء جدول أسبوعي أولاً ثم اضغط على الزر أعلاه لتوليد القائمة
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
