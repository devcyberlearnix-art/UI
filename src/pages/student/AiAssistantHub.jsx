// src/pages/student/AiAssistantHub.jsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  BookOpen,
  Code2,
  FileQuestion,
  GraduationCap,
  Briefcase,
  Compass,
  Send,
  RefreshCw,
  Copy,
  Check,
  ThumbsUp,
  ThumbsDown,
  Clock,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  TrendingUp,
  ShieldCheck,
  Terminal,
  Bookmark,
  PlayCircle,
  Award,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { aiApi } from '../../api/aiApi';
import toast from 'react-hot-toast';

export const AiAssistantHub = () => {
  const navigate = useNavigate();
  const [courseId, setCourseId] = useState(300);
  const [activeTab, setActiveTab] = useState('tutor'); // 'tutor' | 'coding' | 'practice' | 'study-plan' | 'career'

  // Learning Intelligence Summary State
  const [summary, setSummary] = useState(null);
  const [loadingSummary, setLoadingSummary] = useState(true);

  // Chat State
  const [conversationId, setConversationId] = useState(null);
  const [messages, setMessages] = useState([
    {
      id: 'welcome-hub',
      role: 'assistant',
      content:
        "Welcome to your **Asivo AI Learning Hub**.\n\nI have complete access to your enrolled Asivo course materials and learning journey. Ask me any question, request code debugging assistance, create custom practice assessments, or generate structured revision notes.",
      sources: [{ source: 'Course 300: Java and Python Programming Foundations', score: 1.0 }],
      createdAt: new Date().toISOString(),
    },
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [feedbackState, setFeedbackState] = useState({});

  // Coding Mentor State
  const [codeSnippet, setCodeSnippet] = useState(
    '// Write or paste your course code here\npublic class Solution {\n    public static void main(String[] args) {\n        System.out.println("Hello Asivo AI");\n    }\n}'
  );
  const [codeLanguage, setCodeLanguage] = useState('java');
  const [codeReviewResult, setCodeReviewResult] = useState(null);
  const [codeReviewLoading, setCodeReviewLoading] = useState(false);

  // Practice Quiz State
  const [quizTopic, setQuizTopic] = useState('Object Oriented Programming');
  const [quizCount, setQuizCount] = useState(3);
  const [quizResult, setQuizResult] = useState(null);
  const [quizLoading, setQuizLoading] = useState(false);

  // Study Plan State
  const [targetWeeks, setTargetWeeks] = useState(4);
  const [dailyMinutes, setDailyMinutes] = useState(45);
  const [studyPlanResult, setStudyPlanResult] = useState(null);
  const [studyPlanLoading, setStudyPlanLoading] = useState(false);

  // Career State
  const [careerGoal, setCareerGoal] = useState('Backend Software Engineer');
  const [careerResult, setCareerResult] = useState(null);
  const [careerLoading, setCareerLoading] = useState(false);

  const messagesEndRef = useRef(null);

  // Fetch student course summary on mount
  useEffect(() => {
    let isMounted = true;
    const fetchSummary = async () => {
      try {
        setLoadingSummary(true);
        const data = await aiApi.getLearningSummary(courseId);
        if (isMounted) setSummary(data);
      } catch (err) {
        console.warn('Failed to load learning summary:', err);
      } finally {
        if (isMounted) setLoadingSummary(false);
      }
    };
    fetchSummary();
    return () => {
      isMounted = false;
    };
  }, [courseId]);

  // Auto-scroll chat
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, streamingText]);

  // Send Chat Message with SSE Streaming
  const handleSendChat = async (e) => {
    if (e) e.preventDefault();
    const query = inputQuery.trim();
    if (!query || isSending) return;

    setInputQuery('');
    const userMsg = { id: 'u-' + Date.now(), role: 'user', content: query, createdAt: new Date().toISOString() };
    setMessages((prev) => [...prev, userMsg]);
    setIsSending(true);
    setStreamingText('');

    try {
      let accumulated = '';
      let receivedComplete = false;

      await aiApi.streamChatMessage({
        conversationId,
        courseId,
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
              id: completeResponse?.id || 'a-' + Date.now(),
              role: 'assistant',
              content: completeResponse?.content || accumulated,
              sources: completeResponse?.sources || [],
              createdAt: new Date().toISOString(),
            },
          ]);
          setStreamingText('');
          setIsSending(false);
        },
        onError: async (err) => {
          console.warn('Streaming fallback to sync:', err.message);
          try {
            const syncRes = await aiApi.sendMessage({
              conversationId,
              courseId,
              message: query,
            });
            if (syncRes?.conversationId && !conversationId) {
              setConversationId(syncRes.conversationId);
            }
            setMessages((prev) => [
              ...prev,
              {
                id: syncRes?.id || 'a-' + Date.now(),
                role: 'assistant',
                content: syncRes?.content || 'Unable to generate response.',
                sources: syncRes?.sources || [],
                createdAt: new Date().toISOString(),
              },
            ]);
          } catch (syncErr) {
            toast.error(syncErr?.response?.data?.message || 'AI request failed');
          } finally {
            setStreamingText('');
            setIsSending(false);
          }
        },
      });

      if (!receivedComplete && accumulated) {
        setMessages((prev) => [
          ...prev,
          {
            id: 'a-' + Date.now(),
            role: 'assistant',
            content: accumulated,
            sources: [],
            createdAt: new Date().toISOString(),
          },
        ]);
        setStreamingText('');
        setIsSending(false);
      }
    } catch (err) {
      console.error('Error during chat:', err);
      setIsSending(false);
      setStreamingText('');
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
        comment: rating === 5 ? 'Helpful and accurate.' : 'Needs improvement.',
      });
      setFeedbackState((prev) => ({ ...prev, [messageUuid]: rating }));
      toast.success('Feedback recorded!');
    } catch {
      toast.error('Feedback submission failed');
    }
  };

  const handleRunCodeReview = async () => {
    try {
      setCodeReviewLoading(true);
      const res = await aiApi.reviewCode({
        courseId,
        codeSnippet,
        language: codeLanguage,
        context: 'Reviewing student submission for syntax, logic, and course patterns',
      });
      setCodeReviewResult(res);
      toast.success('Code review complete!');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Code review failed');
    } finally {
      setCodeReviewLoading(false);
    }
  };

  const handleGenerateQuiz = async () => {
    try {
      setQuizLoading(true);
      const res = await aiApi.generatePracticeQuiz({
        courseId,
        topic: quizTopic,
        questionCount: quizCount,
      });
      setQuizResult(res);
      toast.success('Practice questions generated!');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Quiz generation failed');
    } finally {
      setQuizLoading(false);
    }
  };

  const handleCreateStudyPlan = async () => {
    try {
      setStudyPlanLoading(true);
      const res = await aiApi.createStudyPlan({
        courseId,
        targetCompletionWeeks: targetWeeks,
        dailyStudyMinutes: dailyMinutes,
      });
      setStudyPlanResult(res);
      toast.success('Personalized study plan created!');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Study plan creation failed');
    } finally {
      setStudyPlanLoading(false);
    }
  };

  const handleGenerateCareer = async () => {
    try {
      setCareerLoading(true);
      const res = await aiApi.getCareerRoadmap(careerGoal);
      setCareerResult(res);
      toast.success('Career roadmap generated!');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Career roadmap failed');
    } finally {
      setCareerLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-sans">
      {/* Top Banner: Scholarly Warmth Intelligence Header */}
      <div className="relative overflow-hidden rounded-3xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-[#2B2926] p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#5B3E57]/10 text-[#5B3E57] dark:text-[#D1A7CC] text-xs font-bold tracking-wide">
              <Sparkles className="w-3.5 h-3.5" />
              <span>ASIVO AI LEARNING INTELLIGENCE</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#151413] dark:text-[#FAF8F5] tracking-tight">
              Personalized Course Intelligence Hub
            </h1>
            <p className="text-xs sm:text-sm text-[#756E64] dark:text-[#A69F94] max-w-2xl leading-relaxed">
              Your AI companion is grounded strictly in approved Asivo curriculum materials. Track your learning velocity, receive progressive hints, and master core concepts.
            </p>
          </div>

          {/* Quick Learning Stats Card */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-4 bg-[#F5F2EC] dark:bg-[#151413] p-4 rounded-2xl border border-[#E3DCD3] dark:border-[#2B2926]">
            <div>
              <div className="text-[10px] font-bold text-[#756E64] uppercase tracking-wider">Course Progress</div>
              <div className="text-xl font-extrabold text-[#5B3E57] dark:text-[#D1A7CC]">
                {summary?.completionPercentage ? `${Math.round(summary.completionPercentage)}%` : '0%'}
              </div>
              <div className="text-[10px] text-[#756E64]">
                {summary?.completedLectures || 0} of {summary?.totalLectures || 0} Lectures
              </div>
            </div>

            <div className="h-10 w-px bg-[#E3DCD3] dark:bg-[#2B2926]" />

            <div>
              <div className="text-[10px] font-bold text-[#756E64] uppercase tracking-wider">Recommended Next</div>
              <div className="text-xs font-bold text-[#151413] dark:text-white truncate max-w-[160px]">
                {summary?.recommendedLecture || 'Lecture 1: Introduction'}
              </div>
              <button
                type="button"
                onClick={() => navigate(`/student/courses/${courseId}/classroom`)}
                className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-[#9A6B56] hover:underline"
              >
                <span>Jump to Lecture</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Weak Topics Bar */}
        {summary?.weakTopics && summary.weakTopics.length > 0 && (
          <div className="mt-6 pt-4 border-t border-[#E3DCD3] dark:border-[#2B2926] flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-[#9A6B56] flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              Topics for Review:
            </span>
            {summary.weakTopics.map((wt, idx) => (
              <span
                key={idx}
                className="px-2.5 py-1 rounded-lg text-xs font-medium bg-[#9A6B56]/10 text-[#9A6B56] border border-[#9A6B56]/20"
              >
                {wt.topic} (Needs Practice)
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Main Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-[#E3DCD3] dark:border-[#2B2926] pb-3 overflow-x-auto no-scrollbar">
        {[
          { id: 'tutor', label: 'AI Learning Tutor', icon: Bot },
          { id: 'coding', label: 'Coding Mentor', icon: Code2 },
          { id: 'practice', label: 'Practice & Quizzes', icon: FileQuestion },
          { id: 'study-plan', label: 'Milestone Study Plan', icon: Clock },
          { id: 'career', label: 'Career & Interview Prep', icon: Compass },
        ].map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                isSelected
                  ? 'bg-[#5B3E57] text-white shadow-sm'
                  : 'bg-[#FFFEFA] dark:bg-[#1D1C1A] text-[#756E64] dark:text-[#A69F94] border border-[#E3DCD3] dark:border-[#2B2926] hover:text-[#151413]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: AI LEARNING TUTOR CHAT */}
      {activeTab === 'tutor' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left: Quick Prompts & Knowledge Grounding Info */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-[#FFFEFA] dark:bg-[#1D1C1A] p-5 rounded-2xl border border-[#E3DCD3] dark:border-[#2B2926] space-y-3">
              <h3 className="text-xs font-bold text-[#151413] dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                <Bookmark className="w-3.5 h-3.5 text-[#5B3E57]" />
                Course Syllabus Prompts
              </h3>
              <p className="text-[11px] text-[#756E64] dark:text-[#A69F94]">
                Click any prompt to launch an in-depth, syllabus-grounded inquiry:
              </p>
              <div className="space-y-1.5">
                {[
                  'Explain Java Memory Management and Garbage Collection',
                  'Compare Arrays vs ArrayLists with time complexity',
                  'How does Spring Boot Dependency Injection work?',
                  'Summarize the key concepts of Object Oriented Design',
                  'Explain Exception Handling best practices in Java',
                ].map((prompt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setInputQuery(prompt);
                    }}
                    className="w-full text-left p-2 rounded-xl text-[11px] text-[#151413] dark:text-[#FAF8F5] bg-[#F5F2EC] dark:bg-[#151413] hover:bg-[#EAE5DC] dark:hover:bg-[#242220] transition-colors leading-snug"
                  >
                    "{prompt}"
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-[#FAF8F5] dark:bg-[#151413] p-4 rounded-2xl border border-[#E3DCD3] dark:border-[#2B2926] space-y-2 text-[11px] text-[#756E64]">
              <div className="font-bold text-[#151413] dark:text-white flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Zero Hallucination Policy</span>
              </div>
              <p>
                Asivo AI is restricted exclusively to published course documents. All answers are cross-verified against real course vectors.
              </p>
            </div>
          </div>

          {/* Right: Interactive Chat Canvas */}
          <div className="lg:col-span-3 flex flex-col h-[650px] bg-[#FFFEFA] dark:bg-[#1D1C1A] rounded-2xl border border-[#E3DCD3] dark:border-[#2B2926] overflow-hidden shadow-sm">
            {/* Messages Viewport */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div key={msg.id} className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
                    {!isUser && (
                      <div className="w-8 h-8 rounded-xl bg-[#5B3E57] text-[#D1A7CC] flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
                        <Sparkles className="w-4 h-4" />
                      </div>
                    )}

                    <div
                      className={`max-w-[80%] rounded-2xl p-4 text-xs leading-relaxed ${
                        isUser
                          ? 'bg-[#5B3E57] text-white rounded-br-xs'
                          : 'bg-[#F5F2EC] dark:bg-[#242220] text-[#151413] dark:text-[#EAE5DC] border border-[#E3DCD3] dark:border-[#2B2926] rounded-bl-xs'
                      }`}
                    >
                      <div className="whitespace-pre-wrap">{msg.content}</div>

                      {/* Verified Sources Pill List */}
                      {msg.sources && msg.sources.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-[#E3DCD3] dark:border-[#2B2926]">
                          <div className="text-[10px] font-bold text-[#9A6B56] dark:text-[#D1A7CC] mb-1.5 flex items-center gap-1">
                            <BookOpen className="w-3 h-3" />
                            <span>Grounded In Approved Asivo Course Content:</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {msg.sources.map((s, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white dark:bg-[#1D1C1A] text-[10px] font-mono text-[#635E56] dark:text-[#A69F94] border border-[#E3DCD3] dark:border-[#2B2926]"
                              >
                                <span>{typeof s === 'string' ? s : s.source}</span>
                                {s.score && <span className="text-[#9A6B56]">({Math.round(s.score * 100)}%)</span>}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Message Actions */}
                      {!isUser && (
                        <div className="mt-3 flex items-center justify-between text-[10px] text-[#756E64] dark:text-[#A69F94]">
                          <span>{new Date(msg.createdAt).toLocaleTimeString()}</span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleCopy(msg.content, msg.id)}
                              className="p-1 hover:text-[#151413] dark:hover:text-white"
                              title="Copy response"
                            >
                              {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleFeedback(msg.id, 5)}
                              className={`p-1 hover:text-emerald-500 ${feedbackState[msg.id] === 5 ? 'text-emerald-500' : ''}`}
                              title="Helpful"
                            >
                              <ThumbsUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleFeedback(msg.id, 1)}
                              className={`p-1 hover:text-rose-500 ${feedbackState[msg.id] === 1 ? 'text-rose-500' : ''}`}
                              title="Needs improvement"
                            >
                              <ThumbsDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Streaming Real-time Token Display */}
              {streamingText && (
                <div className="flex gap-3 justify-start">
                  <div className="w-8 h-8 rounded-xl bg-[#5B3E57] text-[#D1A7CC] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Sparkles className="w-4 h-4 animate-spin" />
                  </div>
                  <div className="max-w-[80%] rounded-2xl p-4 text-xs bg-[#F5F2EC] dark:bg-[#242220] border border-[#E3DCD3] dark:border-[#2B2926] text-[#151413] dark:text-[#EAE5DC] rounded-bl-xs">
                    <div className="whitespace-pre-wrap">{streamingText}</div>
                    <span className="inline-block w-2 h-3.5 bg-[#5B3E57] animate-pulse ml-1" />
                  </div>
                </div>
              )}

              {isSending && !streamingText && (
                <div className="flex items-center gap-2 text-xs text-[#756E64] pl-11">
                  <RefreshCw className="w-4 h-4 animate-spin text-[#5B3E57]" />
                  <span>Searching pgvector index and synthesizing answer...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Bottom Form */}
            <form onSubmit={handleSendChat} className="p-4 bg-[#F5F2EC] dark:bg-[#151413] border-t border-[#E3DCD3] dark:border-[#2B2926]">
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={inputQuery}
                  onChange={(e) => setInputQuery(e.target.value)}
                  placeholder="Ask any question about your course materials or concepts..."
                  disabled={isSending}
                  className="w-full pr-12 pl-4 py-3 text-xs bg-white dark:bg-[#1D1C1A] text-[#151413] dark:text-[#FAF8F5] border border-[#E3DCD3] dark:border-[#2B2926] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#5B3E57] placeholder:text-[#A69F94]"
                />
                <button
                  type="submit"
                  disabled={!inputQuery.trim() || isSending}
                  className="absolute right-2 p-2 rounded-lg bg-[#5B3E57] hover:bg-[#462D42] text-white disabled:opacity-40 transition-all"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TAB 2: AI CODING MENTOR */}
      {activeTab === 'coding' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#FFFEFA] dark:bg-[#1D1C1A] p-6 rounded-2xl border border-[#E3DCD3] dark:border-[#2B2926] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#151413] dark:text-white flex items-center gap-2">
                  <Code2 className="w-5 h-5 text-[#5B3E57]" />
                  Code Submission & Sandbox
                </h3>
                <p className="text-xs text-[#756E64]">Submit your solution for progressive hints and syntax review.</p>
              </div>
              <select
                value={codeLanguage}
                onChange={(e) => setCodeLanguage(e.target.value)}
                className="text-xs font-semibold bg-[#F5F2EC] dark:bg-[#151413] border border-[#E3DCD3] dark:border-[#2B2926] rounded-lg px-2.5 py-1 text-[#151413] dark:text-white"
              >
                <option value="java">Java</option>
                <option value="python">Python</option>
                <option value="sql">SQL</option>
              </select>
            </div>

            <textarea
              rows={14}
              value={codeSnippet}
              onChange={(e) => setCodeSnippet(e.target.value)}
              className="w-full p-4 font-mono text-xs bg-[#151413] text-[#FAF8F5] rounded-xl border border-[#2B2926] focus:outline-none focus:ring-1 focus:ring-[#D1A7CC]"
            />

            <button
              type="button"
              onClick={handleRunCodeReview}
              disabled={codeReviewLoading}
              className="w-full py-3 bg-[#5B3E57] hover:bg-[#462D42] text-white rounded-xl font-bold flex items-center justify-center gap-2 text-xs transition-all"
            >
              {codeReviewLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Terminal className="w-4 h-4" />}
              <span>Review Code & Get Progressive Hints</span>
            </button>
          </div>

          {/* Review Results */}
          <div className="bg-[#FFFEFA] dark:bg-[#1D1C1A] p-6 rounded-2xl border border-[#E3DCD3] dark:border-[#2B2926] space-y-4 overflow-y-auto max-h-[600px]">
            <h3 className="text-base font-bold text-[#151413] dark:text-white flex items-center gap-2">
              <Terminal className="w-5 h-5 text-[#9A6B56]" />
              Mentor Feedback & Progressive Hints
            </h3>

            {codeReviewResult ? (
              <div className="space-y-4 text-xs leading-relaxed">
                <div className="p-4 rounded-xl bg-[#F5F2EC] dark:bg-[#242220] border border-[#E3DCD3] dark:border-[#2B2926] whitespace-pre-wrap text-[#151413] dark:text-[#EAE5DC]">
                  {codeReviewResult.content}
                </div>
                {codeReviewResult.sources && codeReviewResult.sources.length > 0 && (
                  <div className="text-[11px] text-[#756E64] flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Grounded in: {codeReviewResult.sources[0]?.source}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-center p-6 text-[#756E64]">
                <Code2 className="w-10 h-10 mb-2 opacity-30" />
                <p className="text-xs">Submit code on the left to receive contextual feedback and hints.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: PRACTICE ASSESSMENTS */}
      {activeTab === 'practice' && (
        <div className="bg-[#FFFEFA] dark:bg-[#1D1C1A] p-6 sm:p-8 rounded-2xl border border-[#E3DCD3] dark:border-[#2B2926] space-y-6">
          <div className="max-w-xl space-y-3">
            <h3 className="text-lg font-bold text-[#151413] dark:text-white flex items-center gap-2">
              <FileQuestion className="w-5 h-5 text-[#5B3E57]" />
              On-Demand Practice Assessment
            </h3>
            <p className="text-xs text-[#756E64] leading-relaxed">
              Generate self-testing practice questions derived directly from your course curriculum to prepare for graded examinations.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="sm:col-span-2">
                <label className="text-[10px] font-bold text-[#756E64] uppercase">Focus Topic</label>
                <input
                  type="text"
                  value={quizTopic}
                  onChange={(e) => setQuizTopic(e.target.value)}
                  className="w-full p-2.5 text-xs bg-[#F5F2EC] dark:bg-[#151413] border border-[#E3DCD3] dark:border-[#2B2926] rounded-xl"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-[#756E64] uppercase">Question Count</label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={quizCount}
                  onChange={(e) => setQuizCount(Number(e.target.value))}
                  className="w-full p-2.5 text-xs bg-[#F5F2EC] dark:bg-[#151413] border border-[#E3DCD3] dark:border-[#2B2926] rounded-xl"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleGenerateQuiz}
              disabled={quizLoading}
              className="py-2.5 px-6 bg-[#5B3E57] hover:bg-[#462D42] text-white rounded-xl font-bold flex items-center gap-2 text-xs"
            >
              {quizLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>Generate Practice Quiz</span>
            </button>
          </div>

          {quizResult && (
            <div className="pt-6 border-t border-[#E3DCD3] dark:border-[#2B2926] space-y-3">
              <h4 className="font-bold text-sm text-[#5B3E57] dark:text-[#D1A7CC]">Generated Assessment:</h4>
              <div className="p-5 bg-[#F5F2EC] dark:bg-[#242220] rounded-2xl border border-[#E3DCD3] dark:border-[#2B2926] text-xs leading-relaxed whitespace-pre-wrap text-[#151413] dark:text-[#FAF8F5]">
                {quizResult.content}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: MILESTONE STUDY PLAN */}
      {activeTab === 'study-plan' && (
        <div className="bg-[#FFFEFA] dark:bg-[#1D1C1A] p-6 sm:p-8 rounded-2xl border border-[#E3DCD3] dark:border-[#2B2926] space-y-6">
          <div className="max-w-xl space-y-3">
            <h3 className="text-lg font-bold text-[#151413] dark:text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#5B3E57]" />
              Personalized 5-Stage Milestone Roadmap
            </h3>
            <p className="text-xs text-[#756E64] leading-relaxed">
              Generate an adaptive study schedule calibrated to your target completion date and weekly learning commitment.
            </p>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div>
                <label className="text-[10px] font-bold text-[#756E64] uppercase">Target Weeks</label>
                <input
                  type="number"
                  min={1}
                  max={16}
                  value={targetWeeks}
                  onChange={(e) => setTargetWeeks(Number(e.target.value))}
                  className="w-full p-2.5 text-xs bg-[#F5F2EC] dark:bg-[#151413] border border-[#E3DCD3] dark:border-[#2B2926] rounded-xl"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-[#756E64] uppercase">Daily Minutes</label>
                <input
                  type="number"
                  min={15}
                  max={180}
                  value={dailyMinutes}
                  onChange={(e) => setDailyMinutes(Number(e.target.value))}
                  className="w-full p-2.5 text-xs bg-[#F5F2EC] dark:bg-[#151413] border border-[#E3DCD3] dark:border-[#2B2926] rounded-xl"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleCreateStudyPlan}
              disabled={studyPlanLoading}
              className="py-2.5 px-6 bg-[#5B3E57] hover:bg-[#462D42] text-white rounded-xl font-bold flex items-center gap-2 text-xs"
            >
              {studyPlanLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              <span>Generate Milestone Roadmap</span>
            </button>
          </div>

          {studyPlanResult && (
            <div className="pt-6 border-t border-[#E3DCD3] dark:border-[#2B2926] space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-base text-[#151413] dark:text-white">
                    {studyPlanResult.planTitle || 'Mastery Learning Roadmap'}
                  </h4>
                  <p className="text-xs text-[#9A6B56]">
                    {studyPlanResult.targetCompletionWeeks} Weeks • {studyPlanResult.dailyStudyMinutes} min/day
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {studyPlanResult.milestones?.map((m, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-[#F5F2EC] dark:bg-[#242220] border border-[#E3DCD3] dark:border-[#2B2926] space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#5B3E57] text-white">
                        Week {m.weekNumber}
                      </span>
                    </div>
                    <h5 className="font-bold text-xs text-[#151413] dark:text-white">{m.title}</h5>
                    <p className="text-[11px] text-[#756E64] dark:text-[#A69F94] leading-relaxed">{m.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: CAREER & INTERVIEW */}
      {activeTab === 'career' && (
        <div className="bg-[#FFFEFA] dark:bg-[#1D1C1A] p-6 sm:p-8 rounded-2xl border border-[#E3DCD3] dark:border-[#2B2926] space-y-6">
          <div className="max-w-xl space-y-3">
            <h3 className="text-lg font-bold text-[#151413] dark:text-white flex items-center gap-2">
              <Compass className="w-5 h-5 text-[#5B3E57]" />
              Career Navigation & Industry Alignment
            </h3>
            <p className="text-xs text-[#756E64] leading-relaxed">
              Connect your course curriculum with real-world job roles and technical interview standards.
            </p>

            <div>
              <label className="text-[10px] font-bold text-[#756E64] uppercase">Target Career Role</label>
              <input
                type="text"
                value={careerGoal}
                onChange={(e) => setCareerGoal(e.target.value)}
                className="w-full p-2.5 text-xs bg-[#F5F2EC] dark:bg-[#151413] border border-[#E3DCD3] dark:border-[#2B2926] rounded-xl"
              />
            </div>

            <button
              type="button"
              onClick={handleGenerateCareer}
              disabled={careerLoading}
              className="py-2.5 px-6 bg-[#5B3E57] hover:bg-[#462D42] text-white rounded-xl font-bold flex items-center gap-2 text-xs"
            >
              {careerLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Briefcase className="w-4 h-4" />}
              <span>Map Career Competencies</span>
            </button>
          </div>

          {careerResult && (
            <div className="pt-6 border-t border-[#E3DCD3] dark:border-[#2B2926] space-y-3">
              <h4 className="font-bold text-sm text-[#5B3E57] dark:text-[#D1A7CC]">Career Competency Mapping:</h4>
              <div className="p-5 bg-[#F5F2EC] dark:bg-[#242220] rounded-2xl border border-[#E3DCD3] dark:border-[#2B2926] text-xs leading-relaxed whitespace-pre-wrap text-[#151413] dark:text-[#FAF8F5]">
                {careerResult.content}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AiAssistantHub;

