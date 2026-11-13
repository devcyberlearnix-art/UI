// src/api/aiApi.js
import axiosInstance from './axiosInstance';

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

const getStoredToken = () => {
  if (typeof window === 'undefined') return null;
  return (
    localStorage.getItem('authToken') ||
    localStorage.getItem('accessToken') ||
    localStorage.getItem('token') ||
    localStorage.getItem('lms_token') ||
    localStorage.getItem('access_token') ||
    sessionStorage.getItem('authToken') ||
    sessionStorage.getItem('accessToken') ||
    sessionStorage.getItem('token') ||
    sessionStorage.getItem('lms_token')
  );
};

export const aiApi = {
  // =========================================================================
  // CONVERSATION MANAGEMENT
  // =========================================================================
  async getConversations() {
    const res = await axiosInstance.get('/api/v1/ai/conversations');
    return res.data;
  },

  async getConversation(conversationId) {
    const res = await axiosInstance.get(`/api/v1/ai/conversations/${conversationId}`);
    return res.data;
  },

  async createConversation({ courseId, title = 'New Learning Session' }) {
    const res = await axiosInstance.post('/api/v1/ai/conversations', {
      courseId: courseId ? Number(courseId) : 300,
      title,
    });
    return res.data;
  },

  async deleteConversation(conversationId) {
    const res = await axiosInstance.delete(`/api/v1/ai/conversations/${conversationId}`);
    return res.data;
  },

  // =========================================================================
  // CHAT (SYNCHRONOUS & SSE STREAMING)
  // =========================================================================
  async sendMessage({ conversationId, courseId = 300, lectureId, message }) {
    let activeConvId = conversationId;
    if (!activeConvId) {
      const conv = await this.createConversation({ courseId, title: 'AI Assistant Session' });
      activeConvId = conv.conversationId || conv.id;
    }
    const res = await axiosInstance.post('/api/v1/ai/chat', {
      conversationId: activeConvId,
      courseId: courseId ? Number(courseId) : 300,
      lectureId: lectureId ? Number(lectureId) : null,
      message,
    });
    return { ...res.data, conversationId: activeConvId };
  },

  async streamChatMessage({ conversationId, courseId = 300, lectureId, message, onToken, onComplete, onError, signal }) {
    let activeConvId = conversationId;
    if (!activeConvId) {
      try {
        const conv = await this.createConversation({ courseId, title: 'AI Assistant Session' });
        activeConvId = conv.conversationId || conv.id;
      } catch (err) {
        if (onError) onError(err);
        return;
      }
    }

    const token = getStoredToken();
    const endpoint = `${BASE_URL}/api/v1/ai/chat/stream`;

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          conversationId: activeConvId,
          courseId: courseId ? Number(courseId) : 300,
          lectureId: lectureId ? Number(lectureId) : null,
          message,
        }),
        signal,
      });

      if (!response.ok) {
        throw new Error(`AI Streaming failed with status ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        let currentEvent = 'message';
        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.startsWith('event:')) {
            currentEvent = trimmed.substring(6).trim();
          } else if (trimmed.startsWith('data:')) {
            const dataStr = trimmed.substring(5).trim();
            if (currentEvent === 'token') {
              if (onToken) onToken(dataStr);
            } else if (currentEvent === 'complete') {
              try {
                const parsed = JSON.parse(dataStr);
                if (onComplete) onComplete(parsed);
              } catch {
                if (onComplete) onComplete({ content: dataStr });
              }
            }
          }
        }
      }
    } catch (err) {
      if (err.name !== 'AbortError' && onError) {
        onError(err);
      }
    }
  },

  // =========================================================================
  // MODULAR CAPABILITIES
  // =========================================================================
  async explainTopic({ courseId, lectureId, topic, difficulty = 'INTERMEDIATE', focus }) {
    const res = await axiosInstance.post('/api/v1/ai/capabilities/explain', {
      courseId: courseId ? Number(courseId) : 300,
      lectureId: lectureId ? Number(lectureId) : null,
      topic,
      difficulty,
      focus,
    });
    return res.data;
  },

  async summarizeLecture({ courseId, lectureId, format = 'BULLETS' }) {
    const res = await axiosInstance.post('/api/v1/ai/capabilities/summarize', {
      courseId: courseId ? Number(courseId) : 300,
      lectureId: lectureId ? Number(lectureId) : null,
      format,
    });
    return res.data;
  },

  async reviewCode({ courseId, lectureId, codeSnippet, language = 'java', context }) {
    const res = await axiosInstance.post('/api/v1/ai/capabilities/code-review', {
      courseId: courseId ? Number(courseId) : 300,
      lectureId: lectureId ? Number(lectureId) : null,
      codeSnippet,
      language,
      context,
    });
    return res.data;
  },

  async generatePracticeQuiz({ courseId, lectureId, topic = 'Core Concepts', questionCount = 3 }) {
    const res = await axiosInstance.post('/api/v1/ai/capabilities/practice-quiz', {
      courseId: courseId ? Number(courseId) : 300,
      lectureId: lectureId ? Number(lectureId) : null,
      topic,
      questionCount,
    });
    return res.data;
  },

  async generateNotes({ courseId, lectureId, format = 'KEY_TAKEAWAYS' }) {
    const res = await axiosInstance.post('/api/v1/ai/capabilities/notes', {
      courseId: courseId ? Number(courseId) : 300,
      lectureId: lectureId ? Number(lectureId) : null,
      format,
    });
    return res.data;
  },

  async getCareerRoadmap(goal = 'Full Stack Software Engineer') {
    const res = await axiosInstance.get('/api/v1/ai/capabilities/career-roadmap', {
      params: { goal },
    });
    return res.data;
  },

  async getInterviewPractice({ courseId, topic = 'Algorithms and System Design' }) {
    const res = await axiosInstance.get('/api/v1/ai/capabilities/interview-practice', {
      params: {
        courseId: courseId ? Number(courseId) : 300,
        topic,
      },
    });
    return res.data;
  },

  // =========================================================================
  // LEARNING INTELLIGENCE & STUDY PLANS
  // =========================================================================
  async getLearningSummary(courseId = 300) {
    const res = await axiosInstance.get('/api/v1/ai/learning/summary', {
      params: { courseId: Number(courseId) },
    });
    return res.data;
  },

  async getWeakTopics(courseId = 300) {
    const res = await axiosInstance.get('/api/v1/ai/learning/weak-topics', {
      params: { courseId: Number(courseId) },
    });
    return res.data;
  },

  async createStudyPlan({ courseId = 300, targetCompletionWeeks = 4, dailyStudyMinutes = 45, focusAreas = [] }) {
    const res = await axiosInstance.post('/api/v1/ai/learning/study-plans', {
      courseId: Number(courseId),
      targetCompletionWeeks,
      dailyStudyMinutes,
      focusAreas,
    });
    return res.data;
  },

  async getStudyPlans(courseId) {
    const res = await axiosInstance.get('/api/v1/ai/learning/study-plans', {
      params: courseId ? { courseId: Number(courseId) } : {},
    });
    return res.data;
  },

  async submitFeedback({ messageUuid, rating, comment }) {
    const res = await axiosInstance.post('/api/v1/ai/learning/feedback', {
      messageUuid,
      rating,
      comment,
    });
    return res.data;
  },
};

export default aiApi;
