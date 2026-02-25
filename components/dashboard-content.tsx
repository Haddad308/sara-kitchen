'use client';

import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MealsTab } from '@/components/tabs/meals-tab';
import { WeeklyPlanTab } from '@/components/tabs/weekly-plan-tab';
import { ShoppingListTab } from '@/components/tabs/shopping-list-tab';
import { Header } from '@/components/header';
import { getAllMeals } from '@/lib/meals';
import { Meal } from '@/lib/meals';
import { LoadingSpinner } from './loading-spinner';

interface DashboardContentProps {
  userId: string;
}

export function DashboardContent({ userId }: DashboardContentProps) {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('meals');

  const loadMeals = async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const mealsData = await getAllMeals();
      setMeals(mealsData);
    } catch (error) {
      console.error('Error loading meals:', error);
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMeals();
  }, []);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header userId={userId} />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-primary mb-2">
              📋 جدول وجباتك الأسبوعي
            </h1>
            <p className="text-muted-foreground text-lg">
              اختاري من وصفات سارة اللذيذة وخطط لأسبوعك 🥗🍽️
            </p>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-8">
              <TabsTrigger value="meals">🥘 الوجبات</TabsTrigger>
              <TabsTrigger value="weekly-plan">📅 الجدول الأسبوعي</TabsTrigger>
              <TabsTrigger value="shopping-list">🛒 قائمة التسوق</TabsTrigger>
            </TabsList>

            <TabsContent value="meals">
              <MealsTab
                userId={userId}
                meals={meals}
                onMealCreated={() => loadMeals(true)}
              />
            </TabsContent>

            <TabsContent value="weekly-plan">
              <WeeklyPlanTab userId={userId} meals={meals} />
            </TabsContent>

            <TabsContent value="shopping-list">
              <ShoppingListTab userId={userId} />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
