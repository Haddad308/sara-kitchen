'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/providers';
import { Button } from '@/components/ui/button';

export default function LoginPage() {
  const router = useRouter();
  const { user, isLoading, signInWithGoogle } = useAuth();

  useEffect(() => {
    if (user && !isLoading) {
      router.push('/');
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">جاري تحميل...</p>
        </div>
      </div>
    );
  }

  if (user) {
    return null;
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-secondary to-background px-4">
      <div className="w-full max-w-md">
        <div className="bg-card rounded-lg shadow-lg p-8 text-center">
          <div className="text-5xl mb-4 text-center">👨‍🍳</div>
          <h1 className="text-4xl font-bold text-primary mb-2">
            مطبخ سارة
          </h1>
          <p className="text-muted-foreground mb-8 text-lg">
            خطط وجباتك الأسبوعية مع وصفات سارة اللذيذة 🍲✨
          </p>

          <Button
            onClick={signInWithGoogle}
            size="lg"
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            <svg
              className="mr-2 h-4 w-4"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M15.545 6.558a9.42 9.42 0 0 1 .139 1.626c0 2.889-.823 5.505-2.247 7.753a9.53 9.53 0 0 1-3.07 2.36 9.481 9.481 0 0 1-1.842.455c-.584.055-1.17.055-1.753 0a9.548 9.548 0 0 1-3.684-1.115 9.403 9.403 0 0 1-2.85-2.464c-.766-1.084-1.227-2.378-1.337-3.8.168-3.738 3.144-6.8 6.958-6.8.56 0 1.116.069 1.659.207a8.945 8.945 0 0 1 2.773 1.299c.403.269.783.578 1.130.925.35.35.668.730.938 1.132.27.404.505.834.697 1.284a8.94 8.94 0 0 1 .545 2.064z" />
            </svg>
            دخول مع جوجل
          </Button>

          <p className="text-sm text-muted-foreground mt-6">
            سيتم إنشاء حساب جديد إذا لم تكن مسجلاً من قبل
          </p>
        </div>
      </div>
    </div>
  );
}
