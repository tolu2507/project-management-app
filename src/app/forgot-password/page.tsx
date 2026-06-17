'use client';

import { useState } from 'react';
import { forgotPasswordMock } from '@/api/services/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Loader2, Mail, LayoutDashboard } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const response = await forgotPasswordMock(email);
      setIsSent(true);
      toast.success(response.message);
    } catch (error: any) {
      toast.error(error.message || 'Failed to send reset link');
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
          <h1 className="text-3xl font-bold tracking-tight">Forgot Password</h1>
          <p className="text-slate-500 mt-2 text-sm text-center">Enter your email and we'll send you a reset link</p>
        </div>

        <Card className="border border-slate-200 shadow-sm rounded-2xl bg-white overflow-hidden">
          <CardContent className="pt-8 px-8 pb-6">
            {!isSent ? (
              <form onSubmit={handleForgotPassword} className="space-y-5">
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
                <Button 
                  type="submit" 
                  className="w-full h-11 text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm transition-all mt-6" 
                  disabled={isLoading}
                >
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  {isLoading ? 'Sending link...' : 'Send Reset Link'}
                </Button>
              </form>
            ) : (
              <div className="text-center py-4">
                <p className="text-slate-700 mb-6">Check your email for a link to reset your password. If it doesn't appear within a few minutes, check your spam folder.</p>
                <Button variant="outline" className="w-full" onClick={() => setIsSent(false)}>
                  Try another email
                </Button>
              </div>
            )}
          </CardContent>
          <div className="bg-slate-50 px-8 py-4 border-t border-slate-100 flex flex-col gap-3">
            <div className="text-sm text-center text-slate-600">
              Remember your password? <Link href="/login" className="text-blue-600 hover:underline font-medium">Log in</Link>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
