'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Meal } from '@/lib/meals';
import {
  generateWeeklyPlan,
  saveWeeklyPlan,
  getCurrentWeeklyPlan,
  WeeklyPlan,
} from '@/lib/weekly-plan';
import { ENCOURAGEMENT_MESSAGES, SARA_MESSAGES } from '@/lib/constants';
import { LoadingSpinner } from '@/components/loading-spinner';

interface WeeklyPlanTabProps {
  userId: string;
  meals: Meal[];
}

const dayNames = [
  'الأحد',
  'الإثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
];

export function WeeklyPlanTab({ userId, meals }: WeeklyPlanTabProps) {
  const [currentPlan, setCurrentPlan] = useState<WeeklyPlan | null>(null);
  const [planMeals, setPlanMeals] = useState<Meal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [message, setMessage] = useState('');
  const [selectedFilters, setSelectedFilters] = useState<{
    priceLevel?: 'budget' | 'moderate' | 'luxury';
    healthiness?: 'poor' | 'moderate' | 'good' | 'excellent';
  }>({});

  useEffect(() => {
    loadCurrentPlan();
  }, [userId]);

  const loadCurrentPlan = async () => {
    setIsLoading(true);
    try {
      const plan = await getCurrentWeeklyPlan(userId);
      setCurrentPlan(plan);

      if (plan && plan.meals) {
        const planMealsData = plan.meals
          .map((p) => meals.find((m) => m.id === p.mealId))
          .filter(Boolean) as Meal[];
        setPlanMeals(planMealsData);
      }
    } catch (error) {
      console.error('Error loading plan:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGeneratePlan = async () => {
    setIsGenerating(true);
    setMessage('');

    try {
      const generated = await generateWeeklyPlan(userId, meals, selectedFilters);
      const saved = await saveWeeklyPlan(userId, generated);

      if (saved) {
        setPlanMeals(generated);
        setCurrentPlan(saved);
        const randomMsg =
          ENCOURAGEMENT_MESSAGES[
            Math.floor(Math.random() * ENCOURAGEMENT_MESSAGES.length)
          ];
        setMessage(randomMsg);
      }
    } catch (error) {
      console.error('Error generating plan:', error);
      const randomMsg =
        SARA_MESSAGES[Math.floor(Math.random() * SARA_MESSAGES.length)];
      setMessage(randomMsg);
    } finally {
      setIsGenerating(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      {/* Filters and Generate Button */}
      <Card>
        <CardHeader>
          <CardTitle>توليد جدول جديد</CardTitle>
          <CardDescription>
            اختاري معايير وسيتم توليد جدول مناسب لك
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                مستوى السعر
              </label>
              <select
                value={selectedFilters.priceLevel || ''}
                onChange={(e) =>
                  setSelectedFilters({
                    ...selectedFilters,
                    priceLevel: (e.target.value as any) || undefined,
                  })
                }
                className="w-full px-3 py-2 border border-border rounded-md bg-background"
              >
                <option value="">الكل</option>
                <option value="budget">اقتصادي</option>
                <option value="moderate">متوسط</option>
                <option value="luxury">فاخر</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">
                درجة الصحة
              </label>
              <select
                value={selectedFilters.healthiness || ''}
                onChange={(e) =>
                  setSelectedFilters({
                    ...selectedFilters,
                    healthiness: (e.target.value as any) || undefined,
                  })
                }
                className="w-full px-3 py-2 border border-border rounded-md bg-background"
              >
                <option value="">الكل</option>
                <option value="poor">منخفض</option>
                <option value="moderate">متوسط</option>
                <option value="good">جيد</option>
                <option value="excellent">ممتاز</option>
              </select>
            </div>
          </div>

          <Button
            onClick={handleGeneratePlan}
            disabled={isGenerating}
            className="w-full bg-primary hover:bg-primary/90"
            size="lg"
          >
            {isGenerating ? 'جاري التوليد...' : 'توليد جدول جديد'}
          </Button>

          {message && (
            <div className="p-3 bg-secondary/20 border border-secondary rounded-md text-center text-sm">
              {message}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Current Plan Display */}
      {planMeals.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>جدولك الأسبوعي</CardTitle>
            <CardDescription>
              الوجبات المقررة لكل يوم من أيام الأسبوع
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
              {planMeals.map((meal, index) => (
                <Card key={meal.id} className="bg-secondary/50">
                  <CardContent className="p-4">
                    <div className="text-xs text-muted-foreground font-semibold mb-2">
                      {dayNames[index]}
                    </div>
                    <h3 className="font-semibold text-sm mb-2">{meal.name}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {meal.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
