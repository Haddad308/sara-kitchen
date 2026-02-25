'use client';

import { useAuth } from '@/app/providers';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';

interface HeaderProps {
  userId: string;
}

export function Header({ userId }: HeaderProps) {
  const router = useRouter();
  const { signOut, user } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOut();
      router.push('/login');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <header className="border-b border-border bg-card">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between py-4">
          <div className="flex items-center gap-2">
            <span className="text-3xl">👨‍🍳</span>
            <h1 className="text-2xl font-bold text-primary">مطبخ سارة</h1>
          </div>

          <div className="flex items-center gap-4">
            {user && (
              <>
                <div className="text-sm text-muted-foreground">
                  👋 أهلاً {user.displayName || user.email}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSignOut}
                  className="flex items-center gap-2"
                >
                  <LogOut className="h-4 w-4" />
                  خروج
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
