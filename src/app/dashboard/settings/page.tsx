'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '@/store/authStore';
import { useDbStore } from '@/store/dbStore';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

export default function SettingsPage() {
  const { user, login } = useAuthStore();
  const addNotification = useDbStore(state => state.addNotification);
  const roles = useDbStore(state => state.roles);
  const addRole = useDbStore(state => state.addRole);
  
  const [activeTab, setActiveTab] = useState('profile');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [newRoleName, setNewRoleName] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  const handleSave = () => {
    if (!user) return;
    
    // Update local auth store to reflect the UI change immediately
    const updatedUser = { ...user, name, email };
    login(updatedUser);
    
    // Notify user of success
    addNotification({
      id: `n${Date.now()}`,
      userId: user.id,
      message: 'Your profile settings have been updated.',
      read: false,
      timestamp: new Date().toISOString()
    });

    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex justify-between items-center bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-800">Settings</h1>
          <p className="text-slate-500 mt-1">Manage your account and preferences.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-4">
          <nav className="flex flex-col space-y-1">
            <Button 
              onClick={() => setActiveTab('profile')} 
              variant="ghost" 
              className={`justify-start rounded-xl ${activeTab === 'profile' ? 'bg-blue-50 text-blue-700 hover:bg-blue-100 hover:text-blue-800' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              Profile Information
            </Button>
            <Button 
              onClick={() => setActiveTab('security')} 
              variant="ghost" 
              className={`justify-start rounded-xl ${activeTab === 'security' ? 'bg-blue-50 text-blue-700 hover:bg-blue-100 hover:text-blue-800' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              Account Security
            </Button>
            <Button 
              onClick={() => setActiveTab('notifications')} 
              variant="ghost" 
              className={`justify-start rounded-xl ${activeTab === 'notifications' ? 'bg-blue-50 text-blue-700 hover:bg-blue-100 hover:text-blue-800' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              Notifications
            </Button>
            <Button 
              onClick={() => setActiveTab('workspace')} 
              variant="ghost" 
              className={`justify-start rounded-xl ${activeTab === 'workspace' ? 'bg-blue-50 text-blue-700 hover:bg-blue-100 hover:text-blue-800' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              Workspace Preferences
            </Button>
            {user?.role === 'Admin' && (
              <Button 
                onClick={() => setActiveTab('roles')} 
                variant="ghost" 
                className={`justify-start rounded-xl ${activeTab === 'roles' ? 'bg-blue-50 text-blue-700 hover:bg-blue-100 hover:text-blue-800' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                Roles Management
              </Button>
            )}
          </nav>
        </div>

        <div className="md:col-span-2 space-y-6">
          <AnimatePresence mode="wait">
            {activeTab === 'profile' && (
              <motion.div key="profile" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <Card className="bg-white border border-slate-200 shadow-sm rounded-2xl">
                  <CardHeader>
                    <CardTitle>Profile Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-slate-700">Full Name</label>
                      <Input 
                        value={name} 
                        onChange={(e) => setName(e.target.value)} 
                        className="mt-1 bg-slate-50 border-slate-200 focus-visible:ring-blue-500" 
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-700">Email Address</label>
                      <Input 
                        value={email} 
                        onChange={(e) => setEmail(e.target.value)} 
                        className="mt-1 bg-slate-50 border-slate-200 focus-visible:ring-blue-500" 
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-700">Role</label>
                      <Input className="mt-1 bg-slate-100 border-slate-200 text-slate-500" value={user?.role || ''} disabled />
                    </div>
                    
                    <div className="flex items-center gap-4 mt-6">
                      <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl">Save Changes</Button>
                      <AnimatePresence>
                        {showSuccess && (
                          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="flex items-center text-green-600 text-sm font-medium">
                            <CheckCircle2 className="w-4 h-4 mr-1" /> Saved
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {activeTab === 'security' && (
              <motion.div key="security" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <Card className="bg-white border border-slate-200 shadow-sm rounded-2xl">
                  <CardHeader>
                    <CardTitle>Account Security</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-slate-700">Current Password</label>
                      <Input type="password" placeholder="••••••••" className="mt-1 bg-slate-50 border-slate-200" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-700">New Password</label>
                      <Input type="password" placeholder="••••••••" className="mt-1 bg-slate-50 border-slate-200" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-700">Confirm New Password</label>
                      <Input type="password" placeholder="••••••••" className="mt-1 bg-slate-50 border-slate-200" />
                    </div>
                    <div className="pt-4 border-t border-slate-100 mt-6">
                      <Button onClick={() => toast.success('Password updated successfully')} className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl">Update Password</Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {activeTab === 'notifications' && (
              <motion.div key="notifications" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <Card className="bg-white border border-slate-200 shadow-sm rounded-2xl">
                  <CardHeader>
                    <CardTitle>Notification Preferences</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-semibold text-slate-800">Email Notifications</h4>
                        <p className="text-xs text-slate-500">Receive daily summaries and critical alerts via email.</p>
                      </div>
                      <div className="w-10 h-6 bg-blue-600 rounded-full relative cursor-pointer">
                        <div className="w-4 h-4 bg-white rounded-full absolute right-1 top-1"></div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-semibold text-slate-800">Push Notifications</h4>
                        <p className="text-xs text-slate-500">Receive real-time alerts on your devices.</p>
                      </div>
                      <div className="w-10 h-6 bg-slate-200 rounded-full relative cursor-pointer">
                        <div className="w-4 h-4 bg-white rounded-full absolute left-1 top-1"></div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-semibold text-slate-800">Mentions & Tags</h4>
                        <p className="text-xs text-slate-500">Notify me when someone mentions me.</p>
                      </div>
                      <div className="w-10 h-6 bg-blue-600 rounded-full relative cursor-pointer">
                        <div className="w-4 h-4 bg-white rounded-full absolute right-1 top-1"></div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {activeTab === 'workspace' && (
              <motion.div key="workspace" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <Card className="bg-white border border-slate-200 shadow-sm rounded-2xl">
                  <CardHeader>
                    <CardTitle>Workspace Preferences</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-slate-700">Time Zone</label>
                      <select className="flex h-10 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option>UTC (Coordinated Universal Time)</option>
                        <option>PST (Pacific Standard Time)</option>
                        <option>EST (Eastern Standard Time)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-700">Language</label>
                      <select className="flex h-10 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option>English (US)</option>
                        <option>Spanish</option>
                        <option>French</option>
                      </select>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {activeTab === 'roles' && user?.role === 'Admin' && (
              <motion.div key="roles" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <Card className="bg-white border border-slate-200 shadow-sm rounded-2xl">
                  <CardHeader>
                    <CardTitle>Dynamic Roles Management</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <h4 className="text-sm font-semibold text-slate-800">Current Roles</h4>
                      <div className="flex flex-wrap gap-2">
                        {roles.map(r => (
                          <div key={r.id} className="bg-slate-100 border border-slate-200 text-slate-700 px-3 py-1 rounded-full text-sm font-medium">
                            {r.name}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="pt-4 border-t border-slate-100">
                      <h4 className="text-sm font-semibold text-slate-800 mb-3">Add New Role</h4>
                      <div className="flex gap-3">
                        <Input 
                          placeholder="e.g. Guest Viewer" 
                          value={newRoleName}
                          onChange={(e) => setNewRoleName(e.target.value)}
                          className="bg-slate-50 border-slate-200"
                        />
                        <Button 
                          onClick={() => {
                            if (newRoleName.trim()) {
                              addRole({ id: `r${Date.now()}`, name: newRoleName.trim(), permissions: [] });
                              setNewRoleName('');
                              toast.success('New role added successfully');
                            }
                          }}
                          className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl"
                        >
                          Add Role
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
