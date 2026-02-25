'use client';

import { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Trash2, Sparkles } from 'lucide-react';
import { MEAL_ADDED_MESSAGES } from '@/lib/constants';
import {
  Meal,
  toggleFavorite,
  createMeal,
  CreateMealInput,
  getUserFavorites,
} from '@/lib/meals';

interface MealsTabProps {
  userId: string;
  meals: Meal[];
  onMealCreated?: () => void;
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

const defaultIngredient = { name: '', amount: 1, unit: 'كيلو' };

type CreateMealFormValues = CreateMealInput & {
  ingredients: Array<{ name: string; amount: number; unit: string }>;
};

export function MealsTab({ userId, meals, onMealCreated }: MealsTabProps) {
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mealAddedPopup, setMealAddedPopup] = useState<{
    message: string;
    isHealthy: boolean;
  } | null>(null);

  const form = useForm<CreateMealFormValues>({
    defaultValues: {
      name: '',
      nameEn: '',
      description: '',
      descriptionEn: '',
      priceLevel: 'moderate',
      season: 'spring',
      healthiness: 'moderate',
      ingredients: [defaultIngredient],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'ingredients',
  });

  const handleCreateMeal = async (values: CreateMealFormValues) => {
    setIsSubmitting(true);
    try {
      const validIngredients = values.ingredients.filter((i) => i.name.trim());
      const result = await createMeal({
        ...values,
        ingredients: validIngredients.map((i) => ({
          name: i.name.trim(),
          amount: Number(i.amount) || 1,
          unit: i.unit.trim() || 'كيلو',
        })),
      });
      if (result) {
        const isHealthy = result.healthiness === 'good' || result.healthiness === 'excellent';
        const messages = isHealthy ? MEAL_ADDED_MESSAGES.healthy : MEAL_ADDED_MESSAGES.unhealthy;
        const msg = messages[Math.floor(Math.random() * messages.length)];
        form.reset();
        setCreateDialogOpen(false);
        setMealAddedPopup({ message: msg, isHealthy });
        setTimeout(() => setMealAddedPopup(null), 4000);
        onMealCreated?.();
      }
    } catch (error) {
      console.error('Error creating meal:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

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
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="size-4 ml-2" />
              إضافة وجبة جديدة
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>إضافة وجبة جديدة</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(handleCreateMeal)}
                className="space-y-4"
              >
                <FormField
                  control={form.control}
                  name="name"
                  rules={{ required: 'الاسم مطلوب' }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الاسم (عربي)</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="مثال: مجبوس الدجاج" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="nameEn"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الاسم (إنجليزي)</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="e.g. Chicken Majboos" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  rules={{ required: 'الوصف مطلوب' }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الوصف (عربي)</FormLabel>
                      <FormControl>
                        <Textarea {...field} placeholder="وصف وجيز للوجبة" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="descriptionEn"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الوصف (إنجليزي)</FormLabel>
                      <FormControl>
                        <Textarea {...field} placeholder="Brief description" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="priceLevel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>السعر</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="budget">
                              {priceLabels.budget}
                            </SelectItem>
                            <SelectItem value="moderate">
                              {priceLabels.moderate}
                            </SelectItem>
                            <SelectItem value="luxury">
                              {priceLabels.luxury}
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="season"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>الموسم</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="spring">
                              {seasonLabels.spring}
                            </SelectItem>
                            <SelectItem value="summer">
                              {seasonLabels.summer}
                            </SelectItem>
                            <SelectItem value="autumn">
                              {seasonLabels.autumn}
                            </SelectItem>
                            <SelectItem value="winter">
                              {seasonLabels.winter}
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="healthiness"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>الصحة</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="poor">
                              {healthLabels.poor}
                            </SelectItem>
                            <SelectItem value="moderate">
                              {healthLabels.moderate}
                            </SelectItem>
                            <SelectItem value="good">
                              {healthLabels.good}
                            </SelectItem>
                            <SelectItem value="excellent">
                              {healthLabels.excellent}
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div>
                  <FormLabel className="mb-2 block">المكونات</FormLabel>
                  <div className="space-y-2">
                    {fields.map((field, index) => (
                      <div
                        key={field.id}
                        className="flex gap-2 items-end"
                      >
                        <FormField
                          control={form.control}
                          name={`ingredients.${index}.name`}
                          render={({ field: f }) => (
                            <FormItem className="flex-1">
                              <FormControl>
                                <Input {...f} placeholder="اسم المكون" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`ingredients.${index}.amount`}
                          render={({ field: f }) => (
                            <FormItem className="w-24">
                              <FormControl>
                                <Input
                                  {...f}
                                  type="number"
                                  min={0.5}
                                  step={0.5}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    f.onChange(val === '' ? 1 : parseFloat(val) || 1);
                                  }}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`ingredients.${index}.unit`}
                          render={({ field: f }) => (
                            <FormItem className="w-24">
                              <FormControl>
                                <Input {...f} placeholder="وحدة" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => remove(index)}
                          disabled={fields.length <= 1}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => append(defaultIngredient)}
                    >
                      <Plus className="size-4 ml-1" />
                      إضافة مكون
                    </Button>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setCreateDialogOpen(false)}
                  >
                    إلغاء
                  </Button>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'جاري الحفظ...' : 'إضافة الوجبة'}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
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

      {/* Popup مبهج بعد إضافة وجبة */}
      {mealAddedPopup && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-300"
          role="alert"
        >
          <div
            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            onClick={() => setMealAddedPopup(null)}
            aria-hidden
          />
          <div
            className={`relative rounded-2xl p-8 shadow-2xl max-w-sm w-full animate-in zoom-in-95 duration-300 ring-4 ring-white/50 ${
              mealAddedPopup.isHealthy
                ? 'bg-gradient-to-br from-emerald-400 via-teal-400 to-cyan-500 text-white'
                : 'bg-gradient-to-br from-amber-400 via-orange-400 to-rose-500 text-white'
            }`}
          >
            <div className="absolute -top-2 -right-2 size-12 rounded-full bg-white/30 flex items-center justify-center">
              <Sparkles className="size-6 text-white" />
            </div>
            <p className="text-xl font-bold text-center leading-relaxed drop-shadow-sm">
              {mealAddedPopup.message}
            </p>
            <p className="text-center text-white/90 text-sm mt-2">
              {mealAddedPopup.isHealthy ? '🥗 أكلة حلوة وصحية!' : '😄 متلذذين!'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
