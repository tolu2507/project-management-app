'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getChannelsMock, createChannelMock, sendMessageMock } from '@/api/services/messages';
import { getUsersMock } from '@/api/services/users';
import { useAuthStore } from '@/store/authStore';
import { useDbStore } from '@/store/dbStore';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Send, Hash, MoreVertical, Phone, Video, Plus, Smile, Paperclip } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

export default function MessagesPage() {
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuthStore();
  
  const [activeChatType, setActiveChatType] = useState<'channel' | 'dm'>('channel');
  const [activeChatId, setActiveChatId] = useState<string>('c1');
  const [messageText, setMessageText] = useState('');
  const [showCreateChannel, setShowCreateChannel] = useState(false);
  const [newChannelName, setNewChannelName] = useState('');

  const [showMentions, setShowMentions] = useState(false);
  const [mentionFilter, setMentionFilter] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const emojis = ['😀', '😂', '🥰', '😎', '👍', '🙏', '🎉', '🔥', '👀', '💯'];

  const { data: channels } = useQuery({ queryKey: ['channels'], queryFn: getChannelsMock });
  const { data: users } = useQuery({ queryKey: ['users'], queryFn: getUsersMock });
  const allMessages = useDbStore(state => state.messages);
  const addNotification = useDbStore(state => state.addNotification);
  const addMessage = useDbStore(state => state.addMessage); // Using direct state mutation to skip mock service latency for this example

  const createChannelMutation = useMutation({
    mutationFn: createChannelMock,
    onSuccess: (channel) => {
      queryClient.invalidateQueries({ queryKey: ['channels'] });
      setActiveChatType('channel');
      setActiveChatId(channel.id);
      setShowCreateChannel(false);
      setNewChannelName('');
    }
  });

  const handleSendMessage = () => {
    if (!messageText.trim() || !currentUser) return;
    
    const newMessage = {
      id: `m${Date.now()}`,
      senderId: currentUser.id,
      content: messageText,
      timestamp: new Date().toISOString(),
      ...(activeChatType === 'channel' ? { channelId: activeChatId } : { recipientId: activeChatId })
    };
    
    addMessage(newMessage);

    // Notify tagged users
    users?.forEach(u => {
      if (messageText.includes(`@${u.name}`) && u.id !== currentUser.id) {
        addNotification({
          id: `n${Date.now()}-${u.id}`,
          userId: u.id,
          message: `${currentUser.name} mentioned you in a message.`,
          read: false,
          timestamp: new Date().toISOString()
        });
      }
    });

    setMessageText('');
    setShowMentions(false);
  };

  const handleMessageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setMessageText(val);
    const lastAt = val.lastIndexOf('@');
    if (lastAt !== -1) {
      const afterAt = val.substring(lastAt + 1);
      if (!afterAt.includes(' ')) {
        setShowMentions(true);
        setMentionFilter(afterAt.toLowerCase());
        return;
      }
    }
    setShowMentions(false);
  };

  const insertMention = (userName: string, userId: string) => {
    const lastAt = messageText.lastIndexOf('@');
    const newText = messageText.substring(0, lastAt) + `@${userName} ` + messageText.substring(lastAt + mentionFilter.length + 1);
    setMessageText(newText);
    setShowMentions(false);
  };

  const handleCreateChannel = () => {
    if (!newChannelName.trim()) return;
    createChannelMutation.mutate({
      id: `c${Date.now()}`,
      name: newChannelName.toLowerCase().replace(/\s+/g, '-')
    });
  };

  const messages = allMessages.filter(m => {
    if (activeChatType === 'channel') return m.channelId === activeChatId;
    return (m.senderId === currentUser?.id && m.recipientId === activeChatId) || 
           (m.senderId === activeChatId && m.recipientId === currentUser?.id);
  });

  const activeChannel = channels?.find(c => c.id === activeChatId);
  const activeUser = users?.find(u => u.id === activeChatId);

  const getChatTitle = () => activeChatType === 'channel' ? `#${activeChannel?.name || 'channel'}` : activeUser?.name || 'User';

  return (
    <div className="h-[calc(100vh-8rem)] flex gap-6">
      {/* Channels Sidebar */}
      <Card className="w-80 border-r border-slate-200 shadow-none rounded-none flex flex-col overflow-hidden bg-slate-50">
        <div className="p-4 border-b border-slate-100">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <Input className="pl-9 bg-slate-50 border-0 rounded-xl focus-visible:ring-blue-500" placeholder="Search messages..." />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-3 space-y-6">
          <div>
            <div className="flex items-center justify-between px-3 mb-2">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Channels</h3>
              <Button onClick={() => setShowCreateChannel(true)} variant="ghost" size="icon" className="h-5 w-5 hover:bg-slate-200 rounded-full text-slate-500">
                <Plus className="h-3 w-3" />
              </Button>
            </div>
            
            <AnimatePresence>
              {showCreateChannel && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="px-3 mb-2 flex gap-2">
                  <Input 
                    value={newChannelName} onChange={(e) => setNewChannelName(e.target.value)}
                    placeholder="channel-name" className="h-8 text-sm bg-white"
                    onKeyDown={e => e.key === 'Enter' && handleCreateChannel()}
                  />
                  <Button size="icon" onClick={handleCreateChannel} className="h-8 w-8 bg-blue-600 rounded-lg"><Plus className="w-4 h-4" /></Button>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-1">
              {channels?.map(channel => (
                <button
                  key={channel.id}
                  onClick={() => { setActiveChatType('channel'); setActiveChatId(channel.id); }}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-colors ${
                    activeChatType === 'channel' && activeChatId === channel.id ? 'bg-blue-600 text-white font-medium shadow-md shadow-blue-500/20' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Hash className={`w-4 h-4 ${activeChatType === 'channel' && activeChatId === channel.id ? 'text-blue-200' : 'text-slate-400'}`} />
                  {channel.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-3">Direct Messages</h3>
            <div className="space-y-1">
              {users?.filter(u => u.id !== currentUser?.id).map(user => (
                <button
                  key={user.id}
                  onClick={() => { setActiveChatType('dm'); setActiveChatId(user.id); }}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-colors ${
                    activeChatType === 'dm' && activeChatId === user.id ? 'bg-blue-600 text-white font-medium shadow-md shadow-blue-500/20' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <div className="relative">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                      activeChatType === 'dm' && activeChatId === user.id ? 'bg-blue-500 text-white' : 'bg-slate-200 text-slate-500'
                    }`}>
                      {user.name.charAt(0)}
                    </div>
                    <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full"></div>
                  </div>
                  <div className="flex-1 text-left">
                    <p className={`font-medium truncate ${activeChatType === 'dm' && activeChatId === user.id ? 'text-white' : 'text-slate-700'}`}>{user.name}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Chat Area */}
      <Card className="flex-1 border-0 shadow-lg shadow-slate-200/50 rounded-2xl flex flex-col overflow-hidden bg-white">
        {/* Chat Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-white z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
              {activeChatType === 'channel' ? <Hash className="w-5 h-5" /> : <div className="font-bold text-lg">{activeUser?.name.charAt(0)}</div>}
            </div>
            <div>
              <h2 className="font-bold text-slate-800 tracking-tight">{getChatTitle()}</h2>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={() => toast('Call feature unavailable', { description: 'Voice calls are coming in the next update.' })} variant="ghost" size="icon" className="text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full"><Phone className="w-4 h-4" /></Button>
            <Button onClick={() => toast('Video unavailable', { description: 'Video calls are coming in the next update.' })} variant="ghost" size="icon" className="text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full"><Video className="w-4 h-4" /></Button>
            <div className="w-px h-6 bg-slate-200 mx-1"></div>
            <Button onClick={() => toast('More Options', { description: 'Chat settings are coming soon.' })} variant="ghost" size="icon" className="text-slate-400 hover:bg-slate-100 rounded-full"><MoreVertical className="w-4 h-4" /></Button>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
          <div className="flex justify-center">
            <span className="text-xs font-medium text-slate-400 bg-slate-100 px-3 py-1 rounded-full">Today</span>
          </div>
          
          {messages.map((message, i) => {
            const sender = users?.find(u => u.id === message.senderId);
            const isMe = sender?.id === currentUser?.id;
            
            return (
              <motion.div key={message.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-4 ${isMe ? 'flex-row-reverse' : ''}`}>
                <div className={`w-10 h-10 rounded-full flex shrink-0 items-center justify-center font-bold text-xs ${isMe ? 'bg-blue-600 text-white' : 'bg-slate-800 text-white'}`}>
                  {sender?.name.charAt(0) || '?'}
                </div>
                <div className={`flex flex-col ${isMe ? 'items-end' : ''}`}>
                  <div className="flex items-baseline gap-2 mb-1">
                    {!isMe && <span className="font-bold text-slate-800 text-sm">{sender?.name}</span>}
                    <span className="text-xs text-slate-400">{new Date(message.timestamp).toLocaleTimeString()}</span>
                    {isMe && <span className="font-bold text-slate-800 text-sm">You</span>}
                  </div>
                  <div className={`${isMe ? 'bg-blue-600 text-white rounded-tr-sm shadow-blue-500/20' : 'bg-white border-slate-100 text-slate-600 rounded-tl-sm'} p-3 rounded-2xl shadow-sm border inline-block max-w-[80%]`}>
                    <p className="text-sm">{message.content}</p>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Chat Input */}
        <div className="p-4 bg-white border-t border-slate-100 relative">
          {showMentions && (
            <div className="absolute bottom-full left-4 mb-2 bg-white border border-slate-200 shadow-xl rounded-xl w-64 max-h-48 overflow-y-auto z-50">
              {users?.filter(u => u.name.toLowerCase().includes(mentionFilter)).map(u => (
                <div 
                  key={u.id} 
                  className="p-2 hover:bg-slate-50 cursor-pointer flex items-center gap-2 text-sm"
                  onClick={() => insertMention(u.name, u.id)}
                >
                  <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-700 text-xs shrink-0">{u.name.charAt(0)}</div>
                  <span>{u.name}</span>
                </div>
              ))}
            </div>
          )}
          <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-2xl shadow-inner focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent transition-all">
            <Button variant="ghost" size="icon" className="absolute left-2 text-slate-400 hover:text-blue-600 z-10 self-end mb-2" onClick={() => toast('Attach file', { description: 'Select file to send.' })}>
              <Paperclip className="w-4 h-4" />
            </Button>
            <textarea 
              value={messageText}
              onChange={(e) => {
                handleMessageChange(e as any);
                e.target.style.height = 'auto';
                e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                  e.currentTarget.style.height = 'auto';
                }
              }}
              className="w-full bg-transparent border-0 pl-12 pr-24 py-4 min-h-[56px] resize-none shadow-none focus-visible:ring-0 leading-tight" 
              placeholder={`Message ${getChatTitle()}... (use @Name to tag)`} 
              rows={1}
            />
            <div className="absolute right-2 flex items-center gap-1 z-10 self-end mb-2">
              <div className="relative">
                <Button variant="ghost" size="icon" className="text-slate-400 hover:text-amber-500 h-8 w-8" onClick={() => setShowEmojiPicker(!showEmojiPicker)}>
                  <Smile className="w-4 h-4" />
                </Button>
                {showEmojiPicker && (
                  <div className="absolute bottom-full right-0 mb-2 bg-white border border-slate-200 shadow-xl rounded-xl p-2 z-50 flex flex-wrap gap-1 w-48">
                    {emojis.map(e => (
                      <button 
                        key={e} 
                        onClick={() => {
                          setMessageText(prev => prev + e);
                          setShowEmojiPicker(false);
                        }}
                        className="w-8 h-8 flex items-center justify-center hover:bg-slate-100 rounded-lg text-xl"
                      >
                        {e}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <Button onClick={() => { handleSendMessage(); }} disabled={!messageText.trim()} size="icon" className="h-8 w-8 rounded-xl bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-500/20">
                <Send className="w-4 h-4 text-white" />
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
