// src/api/discussionApi.js
// Classroom Discussions & Live Stream Feed API Client
// Fully backed by PostgreSQL in Course Service (lecture_discussions, discussion_replies, discussion_upvotes)

import axiosInstance from './axiosInstance';

export const discussionApi = {
  /**
   * Fetch discussions for a course, optionally filtered by lecture, type, or resolution state.
   */
  getDiscussions: async (courseId, params = {}) => {
    const response = await axiosInstance.get(`/api/v1/courses/${courseId}/discussions`, { params });
    return response.data;
  },

  /**
   * Post a new discussion or live stream telemetry event.
   */
  createDiscussion: async (courseId, data) => {
    const response = await axiosInstance.post(`/api/v1/courses/${courseId}/discussions`, data);
    return response.data;
  },

  /**
   * Retrieve a single discussion by ID.
   */
  getDiscussion: async (id) => {
    const response = await axiosInstance.get(`/api/v1/courses/discussions/${id}`);
    return response.data;
  },

  /**
   * Update an existing discussion.
   */
  updateDiscussion: async (id, data) => {
    const response = await axiosInstance.put(`/api/v1/courses/discussions/${id}`, data);
    return response.data;
  },

  /**
   * Delete (soft-delete) a discussion.
   */
  deleteDiscussion: async (id) => {
    const response = await axiosInstance.delete(`/api/v1/courses/discussions/${id}`);
    return response.data;
  },

  /**
   * Add a reply to a discussion.
   */
  createReply: async (discussionId, data) => {
    const response = await axiosInstance.post(`/api/v1/courses/discussions/${discussionId}/replies`, data);
    return response.data;
  },

  /**
   * Update a reply.
   */
  updateReply: async (replyId, data) => {
    const response = await axiosInstance.put(`/api/v1/courses/discussions/replies/${replyId}`, data);
    return response.data;
  },

  /**
   * Delete a reply.
   */
  deleteReply: async (replyId) => {
    const response = await axiosInstance.delete(`/api/v1/courses/discussions/replies/${replyId}`);
    return response.data;
  },

  /**
   * Toggle upvote on a discussion.
   */
  toggleUpvote: async (discussionId) => {
    const response = await axiosInstance.post(`/api/v1/courses/discussions/${discussionId}/upvote`);
    return response.data;
  },

  /**
   * Toggle upvote on a reply.
   */
  toggleReplyUpvote: async (replyId) => {
    const response = await axiosInstance.post(`/api/v1/courses/discussions/replies/${replyId}/upvote`);
    return response.data;
  },

  /**
   * Toggle pinned status (Instructor or Admin).
   */
  togglePin: async (discussionId) => {
    const response = await axiosInstance.patch(`/api/v1/courses/discussions/${discussionId}/pin`);
    return response.data;
  },

  /**
   * Toggle resolved status (Author, Instructor, or Admin).
   */
  toggleResolve: async (discussionId) => {
    const response = await axiosInstance.patch(`/api/v1/courses/discussions/${discussionId}/resolve`);
    return response.data;
  },
};

export default discussionApi;

