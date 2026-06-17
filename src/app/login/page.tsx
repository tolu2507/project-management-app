'use client';

import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { loginMock } from '@/api/services/auth';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Loader2, Lock, Mail, LayoutDashboard } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('admin@example.com');
  const [password, setPassword] = useState('password');
  const [isLoading, setIsLoading] = useState(false);
  const login = useAuthStore((state) => state.login);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const { user, token } = await loginMock(email, password);
      login(user, token);
      toast.success('Welcome back!');
      router.push('/dashboard');
    } catch (error: any) {
      toast.error(error.message || 'Failed to login');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="w-full max-w-md px-4">
        <div className="flex flex-col items-center mb-8 text-slate-800">
          <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm mb-4">
            <LayoutDashboard className="w-6 h-6" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">ProjectPro</h1>
          <p className="text-slate-500 mt-2 text-sm">Sign in to your professional workspace</p>
        </div>

        <Card className="border border-slate-200 shadow-sm rounded-2xl bg-white overflow-hidden">
          <CardContent className="pt-8 px-8 pb-6">
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-slate-700 font-medium">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                  <Input 
                    id="email" 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required 
                    className="pl-10 bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 h-11 rounded-lg focus-visible:ring-blue-500 transition-colors"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label htmlFor="password" className="text-slate-700 font-medium">Password</Label>
                  <Link href="/forgot-password" className="text-xs text-blue-600 hover:underline">Forgot password?</Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                  <Input 
                    id="password" 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required 
                    className="pl-10 bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 h-11 rounded-lg focus-visible:ring-blue-500 transition-colors"
                  />
                </div>
              </div>
              <Button 
                type="submit" 
                className="w-full h-11 text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm transition-all mt-6" 
                disabled={isLoading}
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                {isLoading ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>
          </CardContent>
          <div className="bg-slate-50 px-8 py-4 border-t border-slate-100 flex flex-col gap-3">
            <div className="text-sm text-center text-slate-600">
              Don't have an account? <Link href="/signup" className="text-blue-600 hover:underline font-medium">Sign up</Link>
            </div>
            <div className="text-xs text-slate-500 flex justify-between items-center">
              <span>Demo Account:</span>
              <span className="font-mono bg-slate-200 text-slate-700 px-2 py-0.5 rounded">admin@example.com / password</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
