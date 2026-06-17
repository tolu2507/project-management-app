'use client';

import { useAuthStore } from '@/store/authStore';
import { useDbStore } from '@/store/dbStore';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LayoutDashboard, FolderKanban, CheckCircle2, MessageSquare, Calendar, FileText, Users, Settings, LogOut, Bell, Search, BarChart3, Clock, FolderOpen, PenTool, Link as LinkIcon, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';

const NavLink = ({ href, icon: Icon, label, pathname, onClick }: { href: string, icon: any, label: string, pathname: string, onClick?: () => void }) => {
  const isActive = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
  return (
    <Link href={href} className="block w-full" onClick={onClick}>
      <div 
        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors duration-200 ${
          isActive 
            ? 'bg-blue-600 text-white font-semibold' 
            : 'text-slate-400 hover:bg-slate-800 hover:text-white font-medium'
        }`}
      >
        <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
        <span className="text-sm">{label}</span>
      </div>
    </Link>
  );
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, logout } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
  
  const allNotifications = useDbStore(state => state.notifications);
  const notifications = allNotifications.filter(n => n.userId === user?.id);
  const markNotificationsRead = useDbStore(state => state.markNotificationsRead);
  const unreadCount = notifications.filter(n => !n.read).length;
  
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSignOutDialog, setShowSignOutDialog] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) return null;

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden text-slate-900">
      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeMobileMenu}
            className="fixed inset-0 bg-slate-900/60 z-40 md:hidden"
          />
        )}
      </AnimatePresence>

      <aside className={`fixed md:relative inset-y-0 left-0 w-64 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0 z-50 transform transition-transform duration-300 ease-in-out ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-sm">
              <span className="text-white font-bold text-lg">P</span>
            </div>
            <h2 className="text-xl font-bold tracking-tight text-white">Project<span className="text-blue-500">Pro</span></h2>
          </div>
          <Button variant="ghost" size="icon" className="md:hidden text-slate-400 hover:text-white hover:bg-slate-800" onClick={closeMobileMenu}>
            <X className="w-5 h-5" />
          </Button>
        </div>
        
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto custom-scrollbar">
          <p className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 mt-6">Overview</p>
          <NavLink href="/dashboard" icon={LayoutDashboard} label="Dashboard" pathname={pathname} onClick={closeMobileMenu} />
          <NavLink href="/dashboard/projects" icon={FolderKanban} label="Projects" pathname={pathname} onClick={closeMobileMenu} />
          <NavLink href="/dashboard/tasks" icon={CheckCircle2} label="My Tasks" pathname={pathname} onClick={closeMobileMenu} />
          
          <p className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 mt-6">Collaboration</p>
          <NavLink href="/dashboard/messages" icon={MessageSquare} label="Messages" pathname={pathname} onClick={closeMobileMenu} />
          <NavLink href="/dashboard/calendar" icon={Calendar} label="Calendar" pathname={pathname} onClick={closeMobileMenu} />
          <NavLink href="/dashboard/documents" icon={FileText} label="Documents" pathname={pathname} onClick={closeMobileMenu} />
          
          <p className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 mt-6">Management</p>
          <NavLink href="/dashboard/team" icon={Users} label="Team Members" pathname={pathname} onClick={closeMobileMenu} />
          <NavLink href="/dashboard/settings" icon={Settings} label="Settings" pathname={pathname} onClick={closeMobileMenu} />

          <p className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 mt-6">Workspace Tools</p>
          <NavLink href="/dashboard/analytics" icon={BarChart3} label="Analytics" pathname={pathname} onClick={closeMobileMenu} />
          <NavLink href="/dashboard/timesheets" icon={Clock} label="Timesheets" pathname={pathname} onClick={closeMobileMenu} />
          <NavLink href="/dashboard/assets" icon={FolderOpen} label="Assets" pathname={pathname} onClick={closeMobileMenu} />
        </nav>

        <div className="p-4 border-t border-slate-800 bg-slate-900/50">
          <Link href="/dashboard/settings" className="flex items-center gap-3 mb-4 px-3 py-2 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer group">
            <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center text-slate-200 font-bold border border-slate-600 group-hover:border-slate-500 transition-colors">
              {user?.name.charAt(0)}
            </div>
            <div className="flex flex-col flex-1 min-w-0">
              <span className="text-sm font-semibold text-slate-200 truncate group-hover:text-white transition-colors">{user?.name}</span>
              <span className="text-xs text-slate-400 truncate">{user?.role}</span>
            </div>
          </Link>
          <button 
            onClick={() => setShowSignOutDialog(true)}
            className="flex items-center justify-center gap-2 w-full px-4 py-2 text-sm font-semibold text-slate-300 bg-slate-800 border border-slate-700 rounded-lg hover:bg-slate-700 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 relative flex flex-col z-10 overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center px-4 md:px-8 justify-between z-30 gap-4">
          <div className="flex items-center gap-3 flex-1">
            <Button variant="ghost" size="icon" className="md:hidden shrink-0" onClick={() => setIsMobileMenuOpen(true)}>
              <Menu className="w-5 h-5 text-slate-600" />
            </Button>
            <div className="relative w-full max-w-md hidden sm:block">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input 
                placeholder="Search projects, tasks, or members..." 
                className="pl-9 bg-slate-50 border-slate-200 focus-visible:ring-blue-500 text-slate-800 placeholder:text-slate-400 h-9 rounded-lg"
              />
            </div>
          </div>
          <div className="flex items-center gap-2 md:gap-4 relative shrink-0">
            <Button 
              variant="ghost" 
              size="icon" 
              className="relative text-slate-600 hover:bg-slate-100 rounded-lg"
              onClick={() => {
                setShowNotifications(!showNotifications);
                if (showNotifications && user) markNotificationsRead(user.id);
              }}
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
              )}
            </Button>

            <AnimatePresence>
              {showNotifications && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 top-12 w-80 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50"
                >
                  <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                    <h3 className="font-semibold text-slate-800 text-sm">Notifications</h3>
                    <Badge variant="secondary" className="bg-blue-50 text-blue-700">{unreadCount} New</Badge>
                  </div>
                  <div className="max-h-[300px] overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="text-slate-500 text-center p-6 text-sm">No notifications</p>
                    ) : (
                      notifications.map(n => (
                        <div key={n.id} className={`p-4 border-b border-slate-100 last:border-0 ${!n.read ? 'bg-blue-50/30' : ''}`}>
                          <p className="text-sm text-slate-800">{n.message}</p>
                          <p className="text-xs text-slate-400 mt-1">{new Date(n.timestamp).toLocaleString()}</p>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-slate-50">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.2 }}
              className="max-w-7xl mx-auto h-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <Dialog open={showSignOutDialog} onOpenChange={setShowSignOutDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Sign Out Confirmation</DialogTitle>
            <DialogDescription>
              Are you sure you want to sign out of ProjectPro?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-6 flex gap-3 sm:justify-end">
            <Button variant="outline" onClick={() => setShowSignOutDialog(false)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={() => { 
                setShowSignOutDialog(false); 
                logout(); 
                router.push('/login'); 
              }}
            >
              Sign Out
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
