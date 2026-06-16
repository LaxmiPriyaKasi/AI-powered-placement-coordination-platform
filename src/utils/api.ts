import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api';

export const api = {
  // Agent 1: Job Market Research
  uploadInstituteData: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await axios.post(`${API_BASE_URL}/job-market/upload`, formData);
    return response.data;
  },

  // Agent 2: Trigger Events
  analyzeTriggerEvents: async (filters: { region: string; domain: string; timeframe: string }) => {
    const response = await axios.post(`${API_BASE_URL}/trigger-events/analyze`, filters);
    return response.data;
  },

  // Agent 3: Student Matching
  uploadResume: async (file: File) => {
    const formData = new FormData();
    formData.append('resume', file);
    const response = await axios.post(`${API_BASE_URL}/student-matching/upload-resume`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  uploadResumes: async (files: File[]) => {
    const formData = new FormData();
    files.forEach(file => formData.append('resumes', file));
    const response = await axios.post(`${API_BASE_URL}/student-matching/upload-resumes`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  matchCandidates: async (jdText: string) => {
    const response = await axios.post(`${API_BASE_URL}/student-matching/match`, { jdText });
    return response.data;
  },

  parseJD: async (file: File) => {
    const formData = new FormData();
    formData.append('jd', file);
    const response = await axios.post(`${API_BASE_URL}/student-matching/parse-jd`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },
};
