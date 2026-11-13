// src/components/ai/AsivoAiDrawer.jsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  X,
  Send,
  Bot,
  User,
  BookOpen,
  Code2,
  FileQuestion,
  GraduationCap,
  Briefcase,
  Compass,
  ThumbsUp,
  ThumbsDown,
  Copy,
  Check,
  RefreshCw,
  ChevronDown,
  Layers,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Clock,
  Terminal,
} from 'lucide-react';
import { aiApi } from '../../api/aiApi';
import toast from 'react-hot-toast';

const CAPABILITIES = [
  { id: 'chat', label: 'Tutor Chat', icon: Bot, description: 'Grounded dialogue with course materials' },
  { id: 'explain', label: 'Explain Topic', icon: BookOpen, description: 'Deep conceptual breakdown' },
  { id: 'code-review', label: 'Coding Mentor', icon: Code2, description: 'Code review and progressive hints' },
  { id: 'practice-quiz', label: 'Practice Quiz', icon: FileQuestion, description: 'Check your understanding' },
  { id: 'notes', label: 'Study Notes', icon: GraduationCap, description: 'Generate lecture notes & takeaways' },
  { id: 'study-plan', label: 'Study Plan', icon: Clock, description: 'Milestone-based completion roadmap' },
  { id: 'career-roadmap', label: 'Career Mentor', icon: Compass, description: 'Map course skills to industry roles' },
  { id: 'interview-practice', label: 'Mock Interview', icon: Briefcase, description: 'Technical questions with model answers' },
];

export const AsivoAiDrawer = ({ defaultCourseId = 300, currentLecture = null }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [activeCapability, setActiveCapability] = useState('chat');
  const [courseId, setCourseId] = useState(defaultCourseId);

  // Conversation state
  const [conversationId, setConversationId] = useState(null);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        "Welcome to **Asivo AI — Your Personal Learning Intelligence**.\n\nI am grounded strictly in your enrolled Asivo course materials. Ask me about any topic, request lecture summaries, submit code for review, or generate practice questions.",
      sources: [{ source: 'Course 300: Java and Python Programming Foundations', score: 1.0 }],
      createdAt: new Date().toISOString(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [feedbackGiven, setFeedbackGiven] = useState({});

  // Specialized Capability States
  const [codeSnippet, setCodeSnippet] = useState(
    'public class Calculator {\n    public int divide(int a, int b) {\n        return a / b;\n    }\n}'
  );
  const [codeLanguage, setCodeLanguage] = useState('java');
  const [capabilityResult, setCapabilityResult] = useState(null);
  const [capabilityLoading, setCapabilityLoading] = useState(false);

  // Study plan inputs
  const [targetWeeks, setTargetWeeks] = useState(4);
  const [dailyMinutes, setDailyMinutes] = useState(45);

  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom of conversation
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, streamingText]);

  // Update courseId if defaultCourseId changes
  useEffect(() => {
    if (defaultCourseId) {
      setCourseId(defaultCourseId);
    }
  }, [defaultCourseId]);

  // Handle standard chat message send with SSE streaming
  const handleSendMessage = async (e) => {
    if (e) e.preventDefault();
    const query = inputText.trim();
    if (!query || isLoading) return;

    setInputText('');
    const userMsgId = 'user-' + Date.now();
    const newMessages = [
      ...messages,
      { id: userMsgId, role: 'user', content: query, createdAt: new Date().toISOString() },
    ];
    setMessages(newMessages);
    setIsLoading(true);
    setStreamingText('');

    try {
      let accumulated = '';
      let receivedComplete = false;

      await aiApi.streamChatMessage({
        conversationId,
        courseId,
        lectureId: currentLecture?.id || null,
        message: query,
        onToken: (token) => {
          accumulated += token;
          setStreamingText(accumulated);
        },
        onComplete: (completeResponse) => {
          receivedComplete = true;
          if (completeResponse?.conversationId && !conversationId) {
            setConversationId(completeResponse.conversationId);
          }
          setMessages((prev) => [
            ...prev,
            {
              id: completeResponse?.id || 'assistant-' + Date.now(),
              role: 'assistant',
              content: completeResponse?.content || accumulated,
              sources: completeResponse?.sources || [],
              createdAt: new Date().toISOString(),
            },
          ]);
          setStreamingText('');
          setIsLoading(false);
        },
        onError: async (err) => {
          console.warn('Streaming fallback to sync call:', err.message);
          try {
            const syncResponse = await aiApi.sendMessage({
              conversationId,
              courseId,
              lectureId: currentLecture?.id || null,
              message: query,
            });
            if (syncResponse?.conversationId && !conversationId) {
              setConversationId(syncResponse.conversationId);
            }
            setMessages((prev) => [
              ...prev,
              {
                id: syncResponse?.id || 'assistant-' + Date.now(),
                role: 'assistant',
                content: syncResponse?.content || 'Unable to generate response.',
                sources: syncResponse?.sources || [],
                createdAt: new Date().toISOString(),
              },
            ]);
          } catch (syncErr) {
            toast.error(syncErr?.response?.data?.message || 'AI request failed');
            setMessages((prev) => [
              ...prev,
              {
                id: 'err-' + Date.now(),
                role: 'assistant',
                content: "I couldn't process your request. Please ensure you are enrolled in this course.",
                sources: [],
                createdAt: new Date().toISOString(),
              },
            ]);
          } finally {
            setStreamingText('');
            setIsLoading(false);
          }
        },
      });

      // If stream ended without complete event but accumulated tokens
      if (!receivedComplete && accumulated) {
        setMessages((prev) => [
          ...prev,
          {
            id: 'assistant-' + Date.now(),
            role: 'assistant',
            content: accumulated,
            sources: [],
            createdAt: new Date().toISOString(),
          },
        ]);
        setStreamingText('');
        setIsLoading(false);
      }
    } catch (err) {
      console.error('Chat error:', err);
      setIsLoading(false);
      setStreamingText('');
    }
  };

  // Run specialized capability actions
  const handleExecuteCapability = async (type) => {
    setCapabilityLoading(true);
    setCapabilityResult(null);

    try {
      let res;
      if (type === 'explain') {
        res = await aiApi.explainTopic({
          courseId,
          lectureId: currentLecture?.id,
          topic: inputText || 'Key Architectural Concepts',
          difficulty: 'INTERMEDIATE',
        });
      } else if (type === 'code-review') {
        res = await aiApi.reviewCode({
          courseId,
          lectureId: currentLecture?.id,
          codeSnippet,
          language: codeLanguage,
        });
      } else if (type === 'practice-quiz') {
        res = await aiApi.generatePracticeQuiz({
          courseId,
          lectureId: currentLecture?.id,
          topic: inputText || 'Core Course Concepts',
          questionCount: 3,
        });
      } else if (type === 'notes') {
        res = await aiApi.generateNotes({
          courseId,
          lectureId: currentLecture?.id,
          format: 'KEY_TAKEAWAYS',
        });
      } else if (type === 'study-plan') {
        res = await aiApi.createStudyPlan({
          courseId,
          targetCompletionWeeks: targetWeeks,
          dailyStudyMinutes: dailyMinutes,
        });
      } else if (type === 'career-roadmap') {
        res = await aiApi.getCareerRoadmap('Full Stack Software Engineer');
      } else if (type === 'interview-practice') {
        res = await aiApi.getInterviewPractice({
          courseId,
          topic: 'Object Oriented Programming and Data Structures',
        });
      }

      setCapabilityResult(res);
      toast.success('Generated successfully!');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Capability execution failed');
    } finally {
      setCapabilityLoading(false);
    }
  };

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleFeedback = async (messageUuid, rating) => {
    try {
      await aiApi.submitFeedback({
        messageUuid: messageUuid.includes('-') ? messageUuid : '00000000-0000-0000-0000-000000000001',
        rating,
        comment: rating === 5 ? 'Helpful and accurate.' : 'Needs more detail.',
      });
      setFeedbackGiven((prev) => ({ ...prev, [messageUuid]: rating }));
      toast.success('Thank you for your feedback!');
    } catch (err) {
      toast.error('Feedback recording failed');
    }
  };

  return (
    <>
      {/* Floating Trigger Launcher Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(!isOpen)}
          className="group relative flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#5B3E57] hover:bg-[#462D42] text-white shadow-xl shadow-[#5B3E57]/20 border border-[#D1A7CC]/30 transition-all"
        >
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D1A7CC] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-[#FFFEFA]"></span>
          </span>
          <Sparkles className="w-5 h-5 text-[#D1A7CC]" />
          <span className="text-xs font-bold tracking-wide font-sans">
            {isOpen ? 'Close Asivo AI' : 'Ask Asivo AI'}
          </span>
        </motion.button>
      </div>

      {/* Floating Assistant Drawer Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.96 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className={`fixed bottom-20 right-6 z-50 flex flex-col bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-[#2B2926] shadow-2xl rounded-2xl overflow-hidden font-sans ${
              isMinimized ? 'w-96 h-16' : 'w-[420px] sm:w-[480px] h-[640px]'
            }`}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-[#F5F2EC] dark:bg-[#151413] border-b border-[#E3DCD3] dark:border-[#2B2926]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#5B3E57] text-white flex items-center justify-center shadow-sm">
                  <Sparkles className="w-4 h-4 text-[#D1A7CC]" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[#151413] dark:text-[#F5F2EC] flex items-center gap-1.5">
                    Asivo AI Learning Tutor
                    <span className="px-1.5 py-0.5 text-[9px] font-mono bg-[#5B3E57]/10 text-[#5B3E57] dark:text-[#D1A7CC] rounded">
                      Course #{courseId}
                    </span>
                  </h3>
                  <p className="text-[10px] text-[#756E64] dark:text-[#A69F94] flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-[#9A6B56]" />
                    Grounded in Course Syllabus
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="p-1.5 rounded-lg text-[#756E64] hover:bg-[#EAE5DC] dark:hover:bg-[#2B2926] transition-colors"
                  title={isMinimized ? 'Expand' : 'Minimize'}
                >
                  <ChevronDown className={`w-4 h-4 transform transition-transform ${isMinimized ? 'rotate-180' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg text-[#756E64] hover:bg-[#EAE5DC] dark:hover:bg-[#2B2926] transition-colors"
                  title="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* If not minimized, show body */}
            {!isMinimized && (
              <>
                {/* Capability Switcher Bar */}
                <div className="px-3 py-2 bg-[#FAF8F5] dark:bg-[#151413]/50 border-b border-[#E3DCD3] dark:border-[#2B2926] overflow-x-auto flex items-center gap-1.5 no-scrollbar">
                  {CAPABILITIES.map((cap) => {
                    const Icon = cap.icon;
                    const isSelected = activeCapability === cap.id;
                    return (
                      <button
                        key={cap.id}
                        type="button"
                        onClick={() => {
                          setActiveCapability(cap.id);
                          setCapabilityResult(null);
                        }}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-all ${
                          isSelected
                            ? 'bg-[#5B3E57] text-white shadow-sm'
                            : 'bg-white dark:bg-[#242220] text-[#756E64] dark:text-[#A69F94] border border-[#E3DCD3] dark:border-[#2B2926] hover:text-[#151413]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{cap.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Main Content Area */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {/* Mode 1: Conversation Chat */}
                  {activeCapability === 'chat' && (
                    <>
                      {messages.map((msg) => {
                        const isUser = msg.role === 'user';
                        return (
                          <div
                            key={msg.id}
                            className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                          >
                            {!isUser && (
                              <div className="w-6 h-6 rounded-full bg-[#5B3E57] text-[#D1A7CC] flex items-center justify-center flex-shrink-0 mt-0.5">
                                <Sparkles className="w-3 h-3" />
                              </div>
                            )}

                            <div
                              className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                                isUser
                                  ? 'bg-[#5B3E57] text-white rounded-br-xs'
                                  : 'bg-[#F5F2EC] dark:bg-[#242220] text-[#151413] dark:text-[#EAE5DC] border border-[#E3DCD3] dark:border-[#2B2926] rounded-bl-xs'
                              }`}
                            >
                              <div className="whitespace-pre-wrap">{msg.content}</div>

                              {/* Sources Citation Pills */}
                              {msg.sources && msg.sources.length > 0 && (
                                <div className="mt-2.5 pt-2 border-t border-[#E3DCD3] dark:border-[#2B2926]/70">
                                  <div className="text-[10px] font-bold text-[#9A6B56] dark:text-[#D1A7CC] mb-1 flex items-center gap-1">
                                    <BookOpen className="w-3 h-3" />
                                    <span>Verified Course Citations:</span>
                                  </div>
                                  <div className="flex flex-wrap gap-1">
                                    {msg.sources.map((s, idx) => (
                                      <span
                                        key={idx}
                                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white dark:bg-[#1D1C1A] text-[9px] font-mono text-[#635E56] dark:text-[#A69F94] border border-[#E3DCD3] dark:border-[#2B2926]"
                                      >
                                        <span>{typeof s === 'string' ? s : s.source || 'Course Material'}</span>
                                        {s.score && (
                                          <span className="text-[#9A6B56]">
                                            ({Math.round(s.score * 100)}%)
                                          </span>
                                        )}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Message Action Footer (Copy, Feedback) */}
                              {!isUser && (
                                <div className="mt-2 flex items-center justify-between text-[10px] text-[#756E64] dark:text-[#A69F94]">
                                  <span>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => handleCopy(msg.content, msg.id)}
                                      className="p-1 hover:text-[#151413] dark:hover:text-white"
                                      title="Copy"
                                    >
                                      {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleFeedback(msg.id, 5)}
                                      className={`p-1 hover:text-emerald-500 ${feedbackGiven[msg.id] === 5 ? 'text-emerald-500' : ''}`}
                                      title="Helpful"
                                    >
                                      <ThumbsUp className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleFeedback(msg.id, 1)}
                                      className={`p-1 hover:text-rose-500 ${feedbackGiven[msg.id] === 1 ? 'text-rose-500' : ''}`}
                                      title="Not Helpful"
                                    >
                                      <ThumbsDown className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}

                      {/* Streaming live token rendering */}
                      {streamingText && (
                        <div className="flex gap-2.5 justify-start">
                          <div className="w-6 h-6 rounded-full bg-[#5B3E57] text-[#D1A7CC] flex items-center justify-center flex-shrink-0 mt-0.5">
                            <Sparkles className="w-3 h-3 animate-spin" />
                          </div>
                          <div className="max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs bg-[#F5F2EC] dark:bg-[#242220] border border-[#E3DCD3] dark:border-[#2B2926] text-[#151413] dark:text-[#EAE5DC] rounded-bl-xs">
                            <div className="whitespace-pre-wrap">{streamingText}</div>
                            <span className="inline-block w-1.5 h-3 bg-[#5B3E57] animate-pulse ml-0.5" />
                          </div>
                        </div>
                      )}

                      {isLoading && !streamingText && (
                        <div className="flex items-center gap-2 text-xs text-[#756E64] pl-8">
                          <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#5B3E57]" />
                          <span>Consulting course vector database...</span>
                        </div>
                      )}

                      <div ref={messagesEndRef} />
                    </>
                  )}

                  {/* Mode 2: Code Reviewer & Mentor */}
                  {activeCapability === 'code-review' && (
                    <div className="space-y-3 text-xs">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="font-bold text-[#151413] dark:text-[#F5F2EC]">Student Code Snippet</label>
                          <select
                            value={codeLanguage}
                            onChange={(e) => setCodeLanguage(e.target.value)}
                            className="text-[10px] bg-white dark:bg-[#242220] border border-[#E3DCD3] dark:border-[#2B2926] rounded px-1.5 py-0.5 text-[#151413] dark:text-white"
                          >
                            <option value="java">Java</option>
                            <option value="python">Python</option>
                            <option value="sql">SQL</option>
                          </select>
                        </div>
                        <textarea
                          rows={6}
                          value={codeSnippet}
                          onChange={(e) => setCodeSnippet(e.target.value)}
                          className="w-full p-2.5 font-mono text-[11px] bg-[#151413] text-[#FAF8F5] rounded-xl border border-[#2B2926] focus:outline-none focus:ring-1 focus:ring-[#D1A7CC]"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => handleExecuteCapability('code-review')}
                        disabled={capabilityLoading}
                        className="w-full py-2 bg-[#5B3E57] hover:bg-[#462D42] text-white rounded-xl font-bold flex items-center justify-center gap-2 text-xs"
                      >
                        {capabilityLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Terminal className="w-3.5 h-3.5" />}
                        <span>Analyze & Provide Progressive Hints</span>
                      </button>

                      {capabilityResult && (
                        <div className="p-3 bg-[#F5F2EC] dark:bg-[#242220] rounded-xl border border-[#E3DCD3] dark:border-[#2B2926] space-y-2">
                          <h4 className="font-bold text-[#9A6B56] dark:text-[#D1A7CC]">Mentor Review Findings:</h4>
                          <p className="whitespace-pre-wrap">{capabilityResult.content}</p>
                          {capabilityResult.sources && capabilityResult.sources.length > 0 && (
                            <div className="text-[10px] text-[#756E64] border-t border-[#E3DCD3] pt-1">
                              Grounded in: {capabilityResult.sources[0]?.source}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Mode 3: Practice Quiz Generator */}
                  {activeCapability === 'practice-quiz' && (
                    <div className="space-y-3 text-xs">
                      <p className="text-[#756E64] dark:text-[#A69F94]">
                        Generate dynamic, syllabus-grounded practice questions to test your comprehension before assessments.
                      </p>
                      <button
                        type="button"
                        onClick={() => handleExecuteCapability('practice-quiz')}
                        disabled={capabilityLoading}
                        className="w-full py-2 bg-[#5B3E57] hover:bg-[#462D42] text-white rounded-xl font-bold flex items-center justify-center gap-2 text-xs"
                      >
                        {capabilityLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <FileQuestion className="w-3.5 h-3.5" />}
                        <span>Generate 3 Practice Questions</span>
                      </button>

                      {capabilityResult && (
                        <div className="p-3 bg-[#F5F2EC] dark:bg-[#242220] rounded-xl border border-[#E3DCD3] dark:border-[#2B2926] space-y-2">
                          <h4 className="font-bold text-[#5B3E57] dark:text-[#D1A7CC]">Practice Assessment:</h4>
                          <div className="whitespace-pre-wrap">{capabilityResult.content}</div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Mode 4: Lecture Notes Generator */}
                  {activeCapability === 'notes' && (
                    <div className="space-y-3 text-xs">
                      <p className="text-[#756E64] dark:text-[#A69F94]">
                        Extract key takeaways, terminology definitions, and conceptual summaries for this module.
                      </p>
                      <button
                        type="button"
                        onClick={() => handleExecuteCapability('notes')}
                        disabled={capabilityLoading}
                        className="w-full py-2 bg-[#5B3E57] hover:bg-[#462D42] text-white rounded-xl font-bold flex items-center justify-center gap-2 text-xs"
                      >
                        {capabilityLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <GraduationCap className="w-3.5 h-3.5" />}
                        <span>Generate Key Takeaways & Notes</span>
                      </button>

                      {capabilityResult && (
                        <div className="p-3 bg-[#F5F2EC] dark:bg-[#242220] rounded-xl border border-[#E3DCD3] dark:border-[#2B2926] space-y-2">
                          <h4 className="font-bold text-[#5B3E57] dark:text-[#D1A7CC]">Lecture Notes:</h4>
                          <div className="whitespace-pre-wrap">{capabilityResult.content}</div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Mode 5: Study Plan Generator */}
                  {activeCapability === 'study-plan' && (
                    <div className="space-y-3 text-xs">
                      <p className="text-[#756E64] dark:text-[#A69F94]">
                        Create a structured milestone plan customized to your weekly schedule and daily availability.
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] font-bold text-[#756E64]">Target Weeks</label>
                          <input
                            type="number"
                            min={1}
                            max={16}
                            value={targetWeeks}
                            onChange={(e) => setTargetWeeks(Number(e.target.value))}
                            className="w-full p-1.5 border border-[#E3DCD3] dark:border-[#2B2926] rounded-lg bg-white dark:bg-[#242220]"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-[#756E64]">Daily Minutes</label>
                          <input
                            type="number"
                            min={15}
                            max={180}
                            value={dailyMinutes}
                            onChange={(e) => setDailyMinutes(Number(e.target.value))}
                            className="w-full p-1.5 border border-[#E3DCD3] dark:border-[#2B2926] rounded-lg bg-white dark:bg-[#242220]"
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleExecuteCapability('study-plan')}
                        disabled={capabilityLoading}
                        className="w-full py-2 bg-[#5B3E57] hover:bg-[#462D42] text-white rounded-xl font-bold flex items-center justify-center gap-2 text-xs"
                      >
                        {capabilityLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Clock className="w-3.5 h-3.5" />}
                        <span>Generate 5-Stage Milestone Roadmap</span>
                      </button>

                      {capabilityResult && (
                        <div className="p-3 bg-[#F5F2EC] dark:bg-[#242220] rounded-xl border border-[#E3DCD3] dark:border-[#2B2926] space-y-2">
                          <h4 className="font-bold text-[#5B3E57] dark:text-[#D1A7CC]">Personalized Study Roadmap:</h4>
                          <p className="font-medium text-[#9A6B56]">{capabilityResult.planTitle || 'Course Mastery Plan'}</p>
                          <div className="space-y-1.5 mt-2">
                            {capabilityResult.milestones?.map((m, idx) => (
                              <div key={idx} className="p-2 rounded bg-white dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-[#2B2926]">
                                <div className="font-bold text-[11px] text-[#151413] dark:text-white">Week {m.weekNumber}: {m.title}</div>
                                <div className="text-[10px] text-[#756E64]">{m.description}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Mode 6: Career & Interview Prep */}
                  {(activeCapability === 'career-roadmap' || activeCapability === 'interview-practice') && (
                    <div className="space-y-3 text-xs">
                      <p className="text-[#756E64] dark:text-[#A69F94]">
                        {activeCapability === 'career-roadmap'
                          ? 'Map the concepts learned in this course to industry roles, competencies, and engineering expectations.'
                          : 'Practice typical interview questions covering course topics with conceptual criteria.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleExecuteCapability(activeCapability)}
                        disabled={capabilityLoading}
                        className="w-full py-2 bg-[#5B3E57] hover:bg-[#462D42] text-white rounded-xl font-bold flex items-center justify-center gap-2 text-xs"
                      >
                        {capabilityLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Compass className="w-3.5 h-3.5" />}
                        <span>Generate {activeCapability === 'career-roadmap' ? 'Career Roadmap' : 'Interview Questions'}</span>
                      </button>

                      {capabilityResult && (
                        <div className="p-3 bg-[#F5F2EC] dark:bg-[#242220] rounded-xl border border-[#E3DCD3] dark:border-[#2B2926] space-y-2">
                          <h4 className="font-bold text-[#5B3E57] dark:text-[#D1A7CC]">AI Guidance:</h4>
                          <div className="whitespace-pre-wrap">{capabilityResult.content}</div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Bottom Chat Input Bar (Available when in chat mode) */}
                {activeCapability === 'chat' && (
                  <form
                    onSubmit={handleSendMessage}
                    className="p-3 bg-[#F5F2EC] dark:bg-[#151413] border-t border-[#E3DCD3] dark:border-[#2B2926]"
                  >
                    <div className="relative flex items-center">
                      <input
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder="Ask about this course or request explanation..."
                        disabled={isLoading}
                        className="w-full pr-10 pl-3.5 py-2.5 text-xs bg-white dark:bg-[#1D1C1A] text-[#151413] dark:text-[#FAF8F5] border border-[#E3DCD3] dark:border-[#2B2926] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#5B3E57] placeholder:text-[#A69F94]"
                      />
                      <button
                        type="submit"
                        disabled={!inputText.trim() || isLoading}
                        className="absolute right-1.5 p-1.5 rounded-lg bg-[#5B3E57] hover:bg-[#462D42] text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="mt-1 text-[9px] text-center text-[#756E64] dark:text-[#A69F94]">
                      Strictly course-grounded AI learning assistant.
                    </div>
                  </form>
                )}
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AsivoAiDrawer;

