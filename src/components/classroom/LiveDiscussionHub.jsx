import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  MessageSquare,
  Send,
  CheckCircle2,
  HelpCircle,
  Code,
  Copy,
  Check,
  Filter,
  Sparkles,
  Flame,
  User,
  Terminal,
  ArrowDown,
  ChevronDown,
  ChevronRight,
  CornerDownRight,
  ThumbsUp,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
  Clock,
  Radio,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { discussionApi } from '../../api/discussionApi';
import { createDiscussionStompClient } from '../../utils/stompClient';
import Button from '../../design-system/primitives/Button';
import Badge from '../../design-system/primitives/Badge';
import toast from 'react-hot-toast';

const SPRING = { type: 'spring', stiffness: 400, damping: 30 };

// =========================================================================
// SYNTAX HIGHLIGHTER & MARKDOWN TOKEN RENDERER
// =========================================================================
function formatInlineTokens(text) {
  if (!text) return null;

  // Split by inline code `...`
  const parts = text.split(/(`[^`]+`)/g);

  return parts.map((part, index) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      const code = part.slice(1, -1);
      return (
        <code
          key={index}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-[#E3DCD3] dark:border-white/[0.08] text-[#5B3E57] dark:text-[#D1A7CC] font-mono text-[11px] font-semibold tracking-wide"
        >
          {code}
        </code>
      );
    }

    // Bold formatting **text**
    const boldParts = part.split(/(\*\*[^*]+\*\*)/g);
    return boldParts.map((bPart, bIdx) => {
      if (bPart.startsWith('**') && bPart.endsWith('**')) {
        return (
          <strong key={`${index}-${bIdx}`} className="font-bold text-white">
            {bPart.slice(2, -2)}
          </strong>
        );
      }
      return bPart;
    });
  });
}

function CodeSnippetBlock({ language, code }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success('Snippet copied to clipboard');
    }
  };

  // Colorize tokens for yaml, json, bash, sql, etc.
  const colorizedLines = useMemo(() => {
    return code.split('\n').map((line, lineIdx) => {
      let styled = line;
      // Comments with crisp #8E8E93 contrast
      if (line.trim().startsWith('#') || line.trim().startsWith('//')) {
        return (
          <div key={lineIdx} className="text-[#8E8E93] italic font-mono">
            {line}
          </div>
        );
      }
      // Diff additions
      if (line.startsWith('+')) {
        return (
          <div key={lineIdx} className="text-emerald-400 bg-emerald-950/20 px-1 -mx-1 rounded">
            {line}
          </div>
        );
      }
      // Diff removals
      if (line.startsWith('-')) {
        return (
          <div key={lineIdx} className="text-rose-400 bg-rose-950/20 px-1 -mx-1 rounded">
            {line}
          </div>
        );
      }

      // Keys in YAML or JSON (e.g. `service_name:`, `"id":`)
      const keyMatch = line.match(/^(\s*)([a-zA-Z0-9_\-"']+)(:)/);
      if (keyMatch) {
        const indent = keyMatch[1];
        const key = keyMatch[2];
        const rest = line.slice(keyMatch[0].length);
        return (
          <div key={lineIdx}>
            <span>{indent}</span>
            <span className="text-[#5B3E57] dark:text-[#D1A7CC] font-semibold">{key}</span>
            <span className="text-[#635E56] dark:text-[#A69F94]">:</span>
            <span className="text-amber-300">{rest}</span>
          </div>
        );
      }

      return (
        <div key={lineIdx} className="text-[#282521] dark:text-[#EDE8E1]">
          {line}
        </div>
      );
    });
  }, [code]);

  return (
    <div className="my-2.5 rounded-xl border border-[#E3DCD3] dark:border-[#E3DCD3] dark:border-white/[0.08] bg-[#FFFEFA] dark:bg-[#1D1C1A] overflow-hidden shadow-inner group">
      <div className="px-3.5 py-1.5 bg-[#FFFEFA] dark:bg-[#1D1C1A] border-b border-[#E3DCD3] dark:border-[#E3DCD3] dark:border-white/[0.08] flex items-center justify-between text-[11px] font-mono text-[#635E56] dark:text-[#A69F94]">
        <span className="flex items-center gap-1.5 text-[#5B3E57] dark:text-[#D1A7CC]">
          <Terminal className="w-3.5 h-3.5" />
          {language || 'config'}
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 px-2 py-0.5 rounded bg-[#FAF7F2] dark:bg-[#272523] hover:bg-[#EAE5DC] dark:bg-[#272523] text-[#635E56] dark:text-[#A69F94] hover:text-white transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="p-3.5 font-mono text-xs overflow-x-auto leading-relaxed select-text">
        {colorizedLines}
      </div>
    </div>
  );
}

function FormattedMessageBody({ content }) {
  // Regex to match fenced code blocks ```lang ... ```
  const codeBlockRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  const elements = [];
  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    const textBefore = content.substring(lastIndex, match.index);
    if (textBefore.trim()) {
      elements.push(
        <p key={lastIndex} className="text-sm text-[#282521] dark:text-[#EDE8E1] leading-relaxed font-light whitespace-pre-wrap">
          {formatInlineTokens(textBefore)}
        </p>
      );
    }

    const language = match[1] || 'text';
    const code = match[2];
    elements.push(
      <CodeSnippetBlock key={match.index} language={language} code={code} />
    );

    lastIndex = match.index + match[0].length;
  }

  const remaining = content.substring(lastIndex);
  if (remaining.trim()) {
    elements.push(
      <p key={lastIndex} className="text-sm text-[#282521] dark:text-[#EDE8E1] leading-relaxed font-light whitespace-pre-wrap">
        {formatInlineTokens(remaining)}
      </p>
    );
  }

  return <div className="space-y-1.5">{elements.length > 0 ? elements : <p className="text-sm">{content}</p>}</div>;
}

// Mapper helpers to convert backend DiscussionResponseDto / DiscussionReplyDto to UI format
const mapReplyDto = (r) => ({
  id: r?.id,
  discussionId: r?.discussionId,
  userId: r?.userId,
  author: r?.userName || 'Practitioner',
  role: r?.userRole === 'INSTRUCTOR' ? 'Course Instructor' : (r?.userRole === 'ADMIN' ? 'Platform Administrator' : (r?.userRole || 'Student')),
  avatar: (r?.userName || 'P')[0]?.toUpperCase() || 'P',
  time: r?.createdAt ? new Date(r.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Active',
  isInstructorVerified: Boolean(r?.isInstructorAnswer),
  content: r?.content || '',
  upvotes: Number(r?.upvotes || 0),
  hasUpvoted: Boolean(r?.hasUpvoted),
});

const mapDiscussionDto = (d) => ({
  id: d?.id,
  courseId: d?.courseId,
  lectureId: d?.lectureId,
  userId: d?.userId,
  author: d?.userName || 'Practitioner',
  role: d?.userRole === 'INSTRUCTOR' ? 'Course Instructor' : (d?.userRole === 'ADMIN' ? 'Platform Administrator' : (d?.userRole || 'Student')),
  avatar: (d?.userName || 'P')[0]?.toUpperCase() || 'P',
  time: d?.createdAt ? new Date(d.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Active',
  content: d?.content || '',
  type: d?.type || 'qa',
  upvotes: Number(d?.upvotes || 0),
  hasUpvoted: Boolean(d?.hasUpvoted),
  isSolved: Boolean(d?.isResolved),
  isPinned: Boolean(d?.isPinned),
  replies: Array.isArray(d?.replies) ? d.replies.map(mapReplyDto) : [],
});

export const LiveDiscussionHub = ({ courseId = '1', lectureTitle = 'Current Lecture', lectureId = null }) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Filters: 'all' | 'qa' | 'stream' | 'solved'
  const [filterMode, setFilterMode] = useState('all');
  const [replyingToId, setReplyingToId] = useState(null);
  const [replyInput, setReplyInput] = useState('');
  const [messageInput, setMessageInput] = useState('');
  const [postType, setPostType] = useState('qa'); // 'qa' or 'stream'
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [showScrollPrompt, setShowScrollPrompt] = useState(false);

  const scrollContainerRef = useRef(null);

  // TanStack Query: Fetch Discussion Feed for Course from PostgreSQL (Authoritative DB)
  const {
    data: messages = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['classroom-discussion', courseId, lectureId],
    queryFn: async () => {
      const params = {};
      if (lectureId) params.lectureId = lectureId;
      const res = await discussionApi.getDiscussions(courseId || '1', params);
      const rawList = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res)
        ? res
        : [];
      return rawList.map(mapDiscussionDto);
    },
    staleTime: 1000 * 10,
    retry: 2,
  });

  // Zero-CLS Scroll Guard
  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    const isNearBottom = scrollHeight - scrollTop - clientHeight < 80;
    setShowScrollPrompt(!isNearBottom);
  };

  const scrollToBottom = (smooth = true) => {
    if (!scrollContainerRef.current) return;
    scrollContainerRef.current.scrollTo({
      top: scrollContainerRef.current.scrollHeight,
      behavior: smooth ? 'smooth' : 'auto',
    });
    setShowScrollPrompt(false);
  };

  // Real-time Event-Driven STOMP WebSocket Connection
  useEffect(() => {
    const token = localStorage.getItem('lms_token') || localStorage.getItem('access_token') || localStorage.getItem('token') || localStorage.getItem('jwt');
    const client = createDiscussionStompClient(token);
    if (!client) {
      setIsLiveConnected(false);
      return;
    }

    const handleMessage = (eventPayload) => {
      try {
        const payload = typeof eventPayload === 'string' ? JSON.parse(eventPayload) : eventPayload;
        const { type, data } = payload || {};
        if (!type || !data) return;

        queryClient.setQueryData(['classroom-discussion', courseId, lectureId], (prev = []) => {
          const currentList = Array.isArray(prev) ? prev : [];

          switch (type) {
            case 'NEW_DISCUSSION': {
              const mapped = mapDiscussionDto(data);
              if (currentList.some((d) => d.id === mapped.id)) {
                return currentList;
              }
              return [...currentList, mapped];
            }
            case 'UPVOTE_TOGGLED': {
              if (data?.targetType === 'DISCUSSION' || data?.targetId) {
                const targetId = data.targetId;
                return currentList.map((d) => (d.id === targetId ? { ...d, upvotes: Number(data.upvotesCount ?? d.upvotes) } : d));
              }
              if (data?.targetType === 'REPLY') {
                return currentList.map((d) => ({
                  ...d,
                  replies: (d.replies || []).map((r) => (r.id === data.targetId ? { ...r, upvotes: Number(data.upvotesCount ?? r.upvotes) } : r)),
                }));
              }
              const mapped = mapDiscussionDto(data);
              return currentList.map((d) => (d.id === mapped.id ? mapped : d));
            }
            case 'UPDATE_DISCUSSION':
            case 'PIN_TOGGLED':
            case 'RESOLVE_TOGGLED': {
              const mapped = mapDiscussionDto(data);
              return currentList.map((d) => (d.id === mapped.id ? mapped : d));
            }
            case 'DELETE_DISCUSSION': {
              const deleteId = data.id || data.discussionId || data;
              return currentList.filter((d) => d.id !== deleteId);
            }
            case 'NEW_REPLY': {
              const mappedReply = mapReplyDto(data);
              return currentList.map((d) => {
                if (d.id === mappedReply.discussionId) {
                  const existingReplies = d.replies || [];
                  if (existingReplies.some((r) => r.id === mappedReply.id)) {
                    return d;
                  }
                  return {
                    ...d,
                    replies: [...existingReplies, mappedReply],
                  };
                }
                return d;
              });
            }
            default:
              return currentList;
          }
        });
      } catch (e) {
        console.warn('[LiveDiscussionHub] Error handling STOMP event:', e);
      }
    };

    client.on('connected', () => {
      setIsLiveConnected(true);
    });

    client.on('disconnected', () => {
      setIsLiveConnected(false);
    });

    client.on('error', (err) => {
      console.warn('[LiveDiscussionHub] STOMP error:', err);
      setIsLiveConnected(false);
    });

    client.connect();

    const unsubCourse = client.subscribe(`/topic/courses.${courseId}`, handleMessage);
    let unsubLecture = null;
    if (lectureId) {
      unsubLecture = client.subscribe(`/topic/courses.${courseId}.lectures.${lectureId}`, handleMessage);
    }

    return () => {
      if (unsubCourse) unsubCourse();
      if (unsubLecture) unsubLecture();
      client.disconnect();
    };
  }, [courseId, lectureId, queryClient]);

  // TanStack Query Mutation: Add New Message with PostgreSQL persistence
  const postMessageMutation = useMutation({
    mutationFn: async (newMessage) => {
      const payload = {
        lectureId: lectureId ? Number(lectureId) : null,
        content: newMessage.content,
        type: newMessage.type || 'qa',
        userName: user?.name || user?.fullName || 'Practitioner',
        userAvatar: user?.avatar || null,
      };
      const res = await discussionApi.createDiscussion(courseId || '1', payload);
      return res?.data || res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['classroom-discussion', courseId, lectureId] });
      toast.success('Question posted to classroom.');
      setMessageInput('');
      setTimeout(() => scrollToBottom(true), 100);
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Failed to post message.');
    },
  });

  // Upvote Mutation with PostgreSQL persistence
  const upvoteMutation = useMutation({
    mutationFn: async (messageId) => {
      const res = await discussionApi.toggleUpvote(messageId);
      return res?.data || res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['classroom-discussion', courseId, lectureId] });
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Failed to update upvote.');
    },
  });

  // Mark Solved Mutation with PostgreSQL persistence
  const toggleSolvedMutation = useMutation({
    mutationFn: async (messageId) => {
      const res = await discussionApi.toggleResolve(messageId);
      return res?.data || res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['classroom-discussion', courseId, lectureId] });
      toast.success('Discussion status updated.');
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Failed to update status.');
    },
  });

  // Reply Mutation with PostgreSQL persistence
  const replyMutation = useMutation({
    mutationFn: async ({ parentMessageId, content }) => {
      const payload = {
        content,
        userName: user?.name || user?.fullName || 'Practitioner',
        userAvatar: user?.avatar || null,
      };
      const res = await discussionApi.createReply(parentMessageId, payload);
      return res?.data || res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['classroom-discussion', courseId, lectureId] });
      setReplyInput('');
      setReplyingToId(null);
      toast.success('Reply submitted.');
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Failed to submit reply.');
    },
  });

  // Add Reply
  const addReply = (parentMessageId) => {
    if (!replyInput.trim()) return;
    replyMutation.mutate({ parentMessageId, content: replyInput.trim() });
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageInput.trim()) return;

    postMessageMutation.mutate({
      content: messageInput.trim(),
      type: postType,
    });
  };

  const insertCodeTemplate = () => {
    const template = `\n\`\`\`yaml\n# Configuration Invariant Spec\nservice: "order-stream-processor"\nconcurrency: 64\nretry_backoff: 1.5\n\`\`\`\n`;
    setMessageInput((prev) => prev + template);
  };

  // Filtered Messages
  const filteredMessages = useMemo(() => {
    return messages.filter((m) => {
      if (filterMode === 'all') return true;
      if (filterMode === 'qa') return m.type === 'qa';
      if (filterMode === 'stream') return m.type === 'stream';
      if (filterMode === 'solved') return m.type === 'qa' && m.isSolved;
      return true;
    });
  }, [messages, filterMode]);

  return (
    <div className="flex flex-col h-full bg-[#FFFEFA] dark:bg-[#1D1C1A]/60 rounded-2xl border border-[#E3DCD3] dark:border-[#E3DCD3] dark:border-white/[0.08] overflow-hidden shadow-2xl relative">
      {/* ===================================================================
          1. TOP FILTER CONTROLS & TELEMETRY STATUS BAR
          =================================================================== */}
      <div className="p-4 bg-[#FFFEFA] dark:bg-[#1D1C1A] border-b border-[#E3DCD3] dark:border-[#E3DCD3] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
        {/* Dual Filter Pills */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-[#E3DCD3] dark:border-white/[0.08] text-xs select-none">
          {[
            { id: 'all', label: 'All Transmissions' },
            { id: 'qa', label: 'Architectural Q&A' },
            { id: 'solved', label: 'Solved Only' },
            { id: 'stream', label: 'Live Commentary' },
          ].map((tab) => {
            const active = filterMode === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setFilterMode(tab.id)}
                className={`px-3 py-1.5 rounded-lg font-mono font-medium transition-all ${
                  active
                    ? 'bg-[#F2ECF1] dark:bg-[#D1A7CC]/15 text-[#5B3E57] dark:text-[#D1A7CC] border border-[#D5C0D1] dark:border-[#D1A7CC]/30 shadow-xs'
                    : 'text-[#635E56] dark:text-[#A69F94] hover:text-[#282521] dark:text-[#EDE8E1]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Live Channel Heartbeat Indicator */}
        <div className="flex items-center gap-2 font-mono text-[11px] text-[#635E56] dark:text-[#A69F94]">
          <span className="relative flex h-2 w-2">
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                isLiveConnected ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            <span
              className={`relative inline-flex rounded-full h-2 w-2 ${
                isLiveConnected ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
          </span>
          <span className="font-semibold text-[#635E56] dark:text-[#A69F94]">
            {isLiveConnected ? 'Real-Time Discussions: CONNECTED' : 'Real-Time Discussions: CONNECTING...'}
          </span>
        </div>
      </div>

      {/* ===================================================================
          2. OPTIMISTIC ZERO-CLS SCROLLING FEED CONTAINER
          =================================================================== */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 p-5 overflow-y-auto space-y-5 max-h-[520px] custom-scrollbar scroll-smooth"
      >
        {isLoading ? (
          <div className="py-16 text-center space-y-3">
            <RefreshCw className="w-7 h-7 mx-auto animate-spin text-[#5B3E57] dark:text-[#D1A7CC]" />
            <p className="text-sm font-mono text-[#635E56] dark:text-[#A69F94]">Loading classroom discussions from database...</p>
          </div>
        ) : isError ? (
          <div className="py-12 px-6 rounded-xl border border-rose-500/30 bg-rose-500/10 text-center space-y-3">
            <AlertCircle className="w-8 h-8 mx-auto text-rose-400" />
            <p className="text-sm font-medium text-rose-300">
              {error?.response?.data?.message || error?.message || 'Unable to load classroom discussions.'}
            </p>
            <Button variant="secondary" size="sm" onClick={() => refetch()}>
              Retry
            </Button>
          </div>
        ) : filteredMessages.length === 0 ? (
          <div className="py-16 text-center text-[#756E64] dark:text-[#7A7368] space-y-2">
            <MessageSquare className="w-8 h-8 mx-auto text-[#756E64] dark:text-[#A69F94]" />
            <p className="text-sm font-medium text-[#282521] dark:text-[#EDE8E1]">
              {messages.length === 0
                ? 'No discussions in this classroom yet.'
                : 'No discussions match the selected filter.'}
            </p>
            <p className="text-xs font-mono text-[#756E64] dark:text-[#7A7368]">
              {messages.length === 0
                ? 'Be the first to ask an architectural question or share classroom feedback below!'
                : 'Try switching filters to view all transmissions.'}
            </p>
          </div>
        ) : (
          filteredMessages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={SPRING}
              className={`p-4 rounded-xl border transition-all ${
                msg.isSolved
                  ? 'bg-emerald-950/10 border-emerald-500/30'
                  : 'bg-transparent border-[#E3DCD3] dark:border-[#E3DCD3] dark:border-white/[0.06]'
              }`}
            >
              {/* Header: Author + Meta */}
              <div className="flex items-start justify-between gap-3 mb-2.5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#F2ECF1] dark:bg-[#D1A7CC]/15 border border-[#D5C0D1] dark:border-[#D1A7CC]/30 text-[#5B3E57] dark:text-[#D1A7CC] font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    {msg.avatar}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#282521] dark:text-[#EDE8E1]">{msg.author}</span>
                      {msg.type === 'qa' && (
                        <Badge
                          variant={msg.isSolved ? 'success' : 'secondary'}
                          className="text-[10px] font-mono py-0"
                        >
                          {msg.isSolved ? 'SOLVED' : 'QUESTION'}
                        </Badge>
                      )}
                      {msg.type === 'stream' && (
                        <Badge variant="primary" className="text-[10px] font-mono py-0">
                          LIVE STREAM
                        </Badge>
                      )}
                    </div>
                    <span className="text-[11px] text-[#756E64] dark:text-[#7A7368] font-mono">
                      {msg.role} • {msg.time}
                    </span>
                  </div>
                </div>

                {/* Upvotes & Status Controls */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => upvoteMutation.mutate(msg.id)}
                    className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-[#E3DCD3] dark:border-white/[0.08] text-[#635E56] dark:text-[#A69F94] hover:text-[#5B3E57] dark:text-[#D1A7CC] text-xs font-mono transition-colors"
                    title="Upvote transmission"
                  >
                    <ThumbsUp className="w-3 h-3" />
                    <span>{msg.upvotes}</span>
                  </button>

                  {msg.type === 'qa' && (
                    <button
                      onClick={() => toggleSolvedMutation.mutate(msg.id)}
                      className={`p-1 rounded-lg border transition-colors ${
                        msg.isSolved
                          ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                          : 'bg-[#FFFEFA] dark:bg-[#1D1C1A] border-[#E3DCD3] dark:border-[#E3DCD3] dark:border-white/[0.08] text-[#756E64] dark:text-[#7A7368] hover:text-emerald-400'
                      }`}
                      title={msg.isSolved ? 'Mark as Unsolved' : 'Mark as Solved'}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Message Content with Markdown & Code Token Parsing */}
              <div className="pl-11 pr-2">
                <FormattedMessageBody content={msg.content} />

                {/* Replies Thread */}
                {msg.replies && msg.replies.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-[#E3DCD3] dark:border-[#E3DCD3] dark:border-white/[0.08] space-y-3">
                    {msg.replies.map((reply) => (
                      <div
                        key={reply.id}
                        className="p-3 rounded-lg bg-[#FFFEFA] dark:bg-[#1D1C1A]/80 border border-obsidian-850 flex items-start gap-3 text-xs"
                      >
                        <div className="w-6 h-6 rounded bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                          {reply.avatar}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-[#282521] dark:text-[#EDE8E1]">{reply.author}</span>
                            {reply.isInstructorVerified && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.2 rounded border border-emerald-500/20">
                                <ShieldCheck className="w-3 h-3" /> VERIFIED SOLUTION
                              </span>
                            )}
                            <span className="text-[10px] text-[#756E64] dark:text-[#7A7368] font-mono">{reply.time}</span>
                          </div>
                          <div className="text-[#635E56] dark:text-[#A69F94] leading-relaxed font-light">
                            {formatInlineTokens(reply.content)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Inline Reply Trigger Input */}
                <div className="mt-3 pt-2 flex items-center justify-between">
                  {replyingToId === msg.id ? (
                    <div className="flex items-center gap-2 w-full pt-1">
                      <input
                        type="text"
                        value={replyInput}
                        onChange={(e) => setReplyInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addReply(msg.id)}
                        placeholder="Write verified architectural response..."
                        className="flex-1 px-3 py-1.5 bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-[#E3DCD3] dark:border-white/[0.08] rounded-lg text-xs text-[#282521] dark:text-[#EDE8E1] focus:outline-none focus:border-[#5B3E57] dark:border-[#D1A7CC]/50"
                        autoFocus
                      />
                      <Button variant="secondary" size="sm" onClick={() => addReply(msg.id)}>
                        Post
                      </Button>
                      <button
                        onClick={() => setReplyingToId(null)}
                        className="text-xs text-[#756E64] dark:text-[#7A7368] hover:text-[#635E56] dark:text-[#A69F94]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setReplyingToId(msg.id)}
                      className="text-xs text-[#635E56] dark:text-[#A69F94] hover:text-[#5B3E57] dark:text-[#D1A7CC] flex items-center gap-1.5 font-mono transition-colors"
                    >
                      <CornerDownRight className="w-3.5 h-3.5" /> Reply to thread ({msg.replies?.length || 0})
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Floating Auto-Scroll Prompt Pill */}
      <AnimatePresence>
        {showScrollPrompt && (
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            onClick={() => scrollToBottom(true)}
            className="absolute bottom-28 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-[#5B3E57] dark:bg-[#D1A7CC] text-[#FFFEFA] dark:text-[#151413] font-mono text-xs font-bold shadow-lg shadow-black/50 flex items-center gap-1.5 z-20 cursor-pointer"
          >
            <ArrowDown className="w-3.5 h-3.5" />
            New transmissions below
          </motion.button>
        )}
      </AnimatePresence>

      {/* ===================================================================
          3. ADVANCED COMPOSER DOCK (CODE INSERTER + MARKDOWN READY)
          =================================================================== */}
      <form onSubmit={handleSendMessage} className="p-4 bg-[#FFFEFA] dark:bg-[#1D1C1A] border-t border-[#E3DCD3] dark:border-[#E3DCD3] dark:border-white/[0.08] space-y-3">
        <div className="flex items-center justify-between text-xs">
          {/* Post Type Selector */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-[#756E64] dark:text-[#7A7368] uppercase font-semibold">Transmission Mode:</span>
            <div className="inline-flex rounded-lg bg-[#FFFEFA] dark:bg-[#1D1C1A] p-0.5 border border-[#E3DCD3] dark:border-[#E3DCD3] dark:border-white/[0.08] font-mono text-[11px]">
              <button
                type="button"
                onClick={() => setPostType('qa')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  postType === 'qa'
                    ? 'bg-[#F2ECF1] dark:bg-[#D1A7CC]/20 text-[#5B3E57] dark:text-[#D1A7CC] font-bold'
                    : 'text-[#635E56] dark:text-[#A69F94] hover:text-[#282521] dark:text-[#EDE8E1]'
                }`}
              >
                Inquiry / Question
              </button>
              <button
                type="button"
                onClick={() => setPostType('stream')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  postType === 'stream'
                    ? 'bg-[#F2ECF1] dark:bg-[#D1A7CC]/20 text-[#5B3E57] dark:text-[#D1A7CC] font-bold'
                    : 'text-[#635E56] dark:text-[#A69F94] hover:text-[#282521] dark:text-[#EDE8E1]'
                }`}
              >
                Commentary Stream
              </button>
            </div>
          </div>

          {/* Quick Syntax Inserter */}
          <button
            type="button"
            onClick={insertCodeTemplate}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-[#E3DCD3] dark:border-white/[0.08] text-[#635E56] dark:text-[#A69F94] hover:text-[#5B3E57] dark:text-[#D1A7CC] font-mono text-[11px] transition-colors"
          >
            <Code className="w-3.5 h-3.5 text-[#5B3E57] dark:text-[#D1A7CC]" />
            + Code Template
          </button>
        </div>

        {/* Input Textarea Dock */}
        <div className="relative">
          <textarea
            rows={2}
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                handleSendMessage(e);
              }
            }}
            placeholder={
              postType === 'qa'
                ? 'Pose a technical architectural query (Supports Markdown & ```yaml ``` blocks)...'
                : 'Stream immediate telemetry or observations into current classroom session...'
            }
            className="w-full p-3.5 pr-24 bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-[#E3DCD3] dark:border-white/[0.08] rounded-xl text-sm text-[#282521] dark:text-[#EDE8E1] placeholder:text-[#756E64] dark:placeholder-[#7A7368] focus:outline-none focus:border-[#5B3E57] dark:border-[#D1A7CC]/50 resize-none font-light tracking-wide transition-all"
          />

          <div className="absolute right-2.5 bottom-3.5 flex items-center gap-2">
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={!messageInput.trim()}
              isLoading={postMessageMutation.isPending}
              rightIcon={Send}
              className="bg-[#5B3E57] hover:bg-[#462D42] dark:bg-[#D1A7CC] dark:hover:bg-[#C092BB] text-[#FFFEFA] dark:text-[#151413] font-mono font-bold text-xs shadow-xs"
            >
              Broadcast
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] font-mono text-ink-600">
          <span>Tip: Press Ctrl+Enter or Cmd+Enter to dispatch</span>
          <span>Dual filter: Answered vs Live</span>
        </div>
      </form>
    </div>
  );
};

export default LiveDiscussionHub;
