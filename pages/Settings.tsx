import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { User, Theme } from '../types';
import { Monitor, Moon, Sun, User as UserIcon, Shield, Trash2, Plus, LogOut, Check, X } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

export const Settings = () => {
  const { user, users, updateUser, addUser, deleteUser, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  
  const [activeTab, setActiveTab] = useState<'general' | 'profile' | 'users'>('general');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

  // New User State
  const [newUser, setNewUser] = useState({ username: '', password: '', role: 'staff' as 'admin' | 'staff' });
  const [isAddingUser, setIsAddingUser] = useState(false);

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: "Passwords don't match" });
      return;
    }
    
    if (user) {
        // Find the full user object including current password (from the users array) to not lose it if we were sending partial updates, 
        // but our updateUser implementation expects a full object.
        const currentUserFull = users.find(u => u.id === user.id);
        if (currentUserFull) {
             updateUser({ ...currentUserFull, password: newPassword });
             setMessage({ type: 'success', text: "Password updated successfully" });
             setNewPassword('');
             setConfirmPassword('');
        }
    }
  };

  const handleAddUser = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newUser.username || !newUser.password) return;

      if (users.some(u => u.username.toLowerCase() === newUser.username.toLowerCase())) {
          setMessage({ type: 'error', text: "Username already exists" });
          return;
      }

      addUser({
          id: uuidv4(),
          username: newUser.username,
          password: newUser.password,
          role: newUser.role
      });
      setNewUser({ username: '', password: '', role: 'staff' });
      setIsAddingUser(false);
      setMessage({ type: 'success', text: "User added successfully" });
  };

  const handleTerminateAll = () => {
      // In a real backend app, this would invalidate tokens.
      // Here we will just logout the current user to simulate the action for them.
      if (window.confirm("Are you sure you want to sign out from all devices? (This will log you out now)")) {
          logout();
      }
  };

  const TabButton = ({ id, icon: Icon, label }: { id: typeof activeTab, icon: any, label: string }) => (
    <button
      onClick={() => { setActiveTab(id); setMessage(null); }}
      className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
        activeTab === id 
          ? 'bg-blue-600 text-white shadow-md' 
          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
      }`}
    >
      <Icon size={18} />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Settings</h2>
      <p className="text-slate-500 dark:text-slate-400 mb-8">Manage application preferences and access control</p>

      {message && (
        <div className={`mb-6 p-4 rounded-lg flex items-center justify-between ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
            <span>{message.text}</span>
            <button onClick={() => setMessage(null)}><X size={16} /></button>
        </div>
      )}

      <div className="flex space-x-2 mb-8 overflow-x-auto pb-2">
        <TabButton id="general" icon={Monitor} label="Appearance" />
        <TabButton id="profile" icon={UserIcon} label="My Profile" />
        {user?.role === 'admin' && <TabButton id="users" icon={Shield} label="User Management" />}
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 min-h-[400px]">
        {/* Appearance Tab */}
        {activeTab === 'general' && (
          <div className="space-y-8 animate-fade-in">
             <section>
                <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">Theme Preferences</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl">
                    {(['light', 'dark', 'system'] as Theme[]).map((t) => (
                        <button
                            key={t}
                            onClick={() => setTheme(t)}
                            className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center space-y-3 transition-all ${
                                theme === t 
                                ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300' 
                                : 'border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700 text-slate-600 dark:text-slate-400'
                            }`}
                        >
                            {t === 'light' && <Sun size={24} />}
                            {t === 'dark' && <Moon size={24} />}
                            {t === 'system' && <Monitor size={24} />}
                            <span className="capitalize font-medium">{t} Mode</span>
                        </button>
                    ))}
                </div>
             </section>
          </div>
        )}

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="space-y-8 max-w-xl animate-fade-in">
             <section>
                 <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">Change Password</h3>
                 <form onSubmit={handleUpdateProfile} className="space-y-4">
                     <div>
                         <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">New Password</label>
                         <input 
                            type="password" 
                            className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
                            value={newPassword}
                            onChange={e => setNewPassword(e.target.value)}
                         />
                     </div>
                     <div>
                         <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Confirm Password</label>
                         <input 
                            type="password" 
                            className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
                            value={confirmPassword}
                            onChange={e => setConfirmPassword(e.target.value)}
                         />
                     </div>
                     <button type="submit" disabled={!newPassword} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
                         Update Password
                     </button>
                 </form>
             </section>

             <hr className="border-slate-100 dark:border-slate-700" />

             <section>
                 <h3 className="text-lg font-semibold text-red-600 mb-2">Session Management</h3>
                 <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Sign out of all active sessions on this device and others.</p>
                 <button 
                    onClick={handleTerminateAll}
                    className="flex items-center space-x-2 px-4 py-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
                 >
                     <LogOut size={16} />
                     <span>Terminate All Sessions</span>
                 </button>
             </section>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && user?.role === 'admin' && (
          <div className="space-y-6 animate-fade-in">
             <div className="flex justify-between items-center">
                 <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Active Users</h3>
                 <button 
                    onClick={() => setIsAddingUser(!isAddingUser)}
                    className="flex items-center space-x-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                 >
                     {isAddingUser ? <X size={16} /> : <Plus size={16} />}
                     <span>{isAddingUser ? 'Cancel' : 'Add User'}</span>
                 </button>
             </div>

             {isAddingUser && (
                 <form onSubmit={handleAddUser} className="bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                     <div>
                         <label className="block text-xs font-medium text-slate-500 mb-1">Username</label>
                         <input 
                            required
                            type="text" 
                            className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                            value={newUser.username}
                            onChange={e => setNewUser({...newUser, username: e.target.value})}
                         />
                     </div>
                     <div>
                         <label className="block text-xs font-medium text-slate-500 mb-1">Password</label>
                         <input 
                            required
                            type="text" 
                            className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                            value={newUser.password}
                            onChange={e => setNewUser({...newUser, password: e.target.value})}
                         />
                     </div>
                     <div>
                         <label className="block text-xs font-medium text-slate-500 mb-1">Role</label>
                         <select 
                            className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                            value={newUser.role}
                            onChange={e => setNewUser({...newUser, role: e.target.value as any})}
                         >
                             <option value="staff">Staff</option>
                             <option value="admin">Admin</option>
                         </select>
                     </div>
                     <button type="submit" className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex justify-center">
                         <Check size={20} />
                     </button>
                 </form>
             )}

             <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                 <table className="w-full text-left">
                     <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700">
                         <tr>
                             <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-400">Username</th>
                             <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-400">Role</th>
                             <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-400">ID</th>
                             <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-400 text-right">Actions</th>
                         </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                         {users.map(u => (
                             <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                 <td className="p-4 font-medium text-slate-800 dark:text-slate-200">
                                     {u.username}
                                     {u.id === user?.id && <span className="ml-2 text-xs text-blue-500 bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded-full">(You)</span>}
                                 </td>
                                 <td className="p-4">
                                     <span className={`text-xs px-2 py-1 rounded-full capitalize ${u.role === 'admin' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300' : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300'}`}>
                                         {u.role}
                                     </span>
                                 </td>
                                 <td className="p-4 text-xs text-slate-400 font-mono">{u.id}</td>
                                 <td className="p-4 text-right">
                                     {u.id !== user?.id && (
                                         <button 
                                            onClick={() => { if(window.confirm('Delete this user?')) deleteUser(u.id) }}
                                            className="text-red-500 hover:text-red-700 p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
                                            title="Revoke Permission"
                                         >
                                             <Trash2 size={16} />
                                         </button>
                                     )}
                                 </td>
                             </tr>
                         ))}
                     </tbody>
                 </table>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};