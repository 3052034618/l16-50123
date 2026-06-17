import { useState } from 'react';
import { Send, AtSign } from 'lucide-react';
import type { Discussion } from '../../types';
import { formatRelativeTime } from '../../utils/date';
import { Avatar } from '../ui/Avatar';
import { Textarea } from '../ui/Textarea';
import { Button } from '../ui/Button';
import { useAuthStore } from '../../store/useAuthStore';

interface DiscussionThreadProps {
  discussions: Discussion[];
  onAddDiscussion: (content: string, mentions?: string[]) => void;
  contractUsers?: { id: string; name: string }[];
}

export function DiscussionThread({ discussions, onAddDiscussion, contractUsers = [] }: DiscussionThreadProps) {
  const [content, setContent] = useState('');
  const [showMentionList, setShowMentionList] = useState(false);
  const [mentionFilter, setMentionFilter] = useState('');
  const currentUser = useAuthStore((state) => state.currentUser);

  const handleSubmit = () => {
    if (!content.trim()) return;
    const mentions: string[] = [];
    const mentionRegex = /@(\S+)/g;
    let match;
    while ((match = mentionRegex.exec(content)) !== null) {
      const mentionedUser = contractUsers.find(
        (u) => u.name.includes(match[1]) || match[1].includes(u.name)
      );
      if (mentionedUser) mentions.push(mentionedUser.id);
    }
    onAddDiscussion(content.trim(), mentions);
    setContent('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === '@') {
      setShowMentionList(true);
      setMentionFilter('');
    } else if (e.key === 'Escape') {
      setShowMentionList(false);
    } else if (showMentionList && e.key.length === 1) {
      setMentionFilter((prev) => prev + e.key);
    }
  };

  const insertMention = (name: string) => {
    setContent((prev) => prev + `@${name} `);
    setShowMentionList(false);
    setMentionFilter('');
  };

  const filteredUsers = contractUsers.filter((u) =>
    u.name.toLowerCase().includes(mentionFilter.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
        {discussions.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-4">暂无讨论记录</p>
        ) : (
          discussions.map((discussion) => {
            const isCurrentUser = discussion.authorId === currentUser.id;
            return (
              <div
                key={discussion.id}
                className={`flex gap-3 ${isCurrentUser ? 'flex-row-reverse' : ''} animate-in slide-in-from-right-2 duration-200`}
              >
                <Avatar
                  src={discussion.author?.avatar}
                  name={discussion.author?.name}
                  size="sm"
                  className="flex-shrink-0"
                />
                <div className={`flex-1 ${isCurrentUser ? 'text-right' : ''}`}>
                  <div
                    className={`inline-block max-w-[85%] ${
                      isCurrentUser ? 'text-left' : ''
                    }`}
                  >
                    <div
                      className={`flex items-center gap-2 mb-1 ${
                        isCurrentUser ? 'justify-end' : ''
                      }`}
                    >
                      <span className="text-sm font-medium text-slate-700">
                        {discussion.author?.name}
                      </span>
                      <span className="text-xs text-slate-400">
                        {formatRelativeTime(discussion.createdAt)}
                      </span>
                    </div>
                    <div
                      className={`px-4 py-2.5 rounded-2xl text-sm ${
                        isCurrentUser
                          ? 'bg-indigo-600 text-white rounded-br-sm'
                          : 'bg-slate-100 text-slate-700 rounded-bl-sm'
                      }`}
                    >
                      {discussion.content.split(/(@\S+)/).map((part, i) =>
                        part.startsWith('@') ? (
                          <span key={i} className="font-medium text-indigo-300">
                            {part}
                          </span>
                        ) : (
                          part
                        )
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="relative">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="输入回复内容，输入@提及相关人员..."
              className="resize-none min-h-[60px] pr-10"
            />
            <button
              onClick={() => setShowMentionList(!showMentionList)}
              className="absolute right-3 top-3 text-slate-400 hover:text-indigo-600 transition-colors"
            >
              <AtSign className="w-4 h-4" />
            </button>
          </div>
          <Button onClick={handleSubmit} disabled={!content.trim()} className="self-end">
            <Send className="w-4 h-4 mr-1" />
            发送
          </Button>
        </div>

        {showMentionList && filteredUsers.length > 0 && (
          <div className="absolute bottom-full left-0 mb-2 w-48 bg-white rounded-lg shadow-xl border border-slate-200 overflow-hidden z-10">
            {filteredUsers.map((user) => (
              <button
                key={user.id}
                onClick={() => insertMention(user.name)}
                className="w-full px-3 py-2 text-left text-sm hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 transition-colors"
              >
                @{user.name}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
