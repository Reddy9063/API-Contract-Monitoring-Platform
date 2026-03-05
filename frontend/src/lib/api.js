import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080'; // Requesting from localhost:8080 as typical for Spring Boot

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const api = {
    // Dashboard Stats
    getDashboardStats: async () => {
        try {
            const response = await apiClient.get('/dashboard/stats');
            return response.data;
        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
            throw error;
        }
    },

    // Activity Feed
    getActivityFeed: async () => {
        try {
            const response = await apiClient.get('/activity');
            return response.data;
        } catch (error) {
            console.error('Error fetching activity feed:', error);
            throw error;
        }
    },

    // Register API
    registerApi: async (apiData) => {
        try {
            const response = await apiClient.post('/api/register_api', apiData);
            return response.data;
        } catch (error) {
            console.error('Error registering API:', error);
            throw error;
        }
    },

    // Get Snapshot History
    getSnapshotHistory: async (apiId) => {
        try {
            const response = await apiClient.get(`/api/${apiId}/history`);
            return response.data;
        } catch (error) {
            console.error('Error fetching snapshot history:', error);
            throw error;
        }
    },

    getMonitoredApis: async () => {
        try {
            const response = await apiClient.get('/api/getAll');
            return response.data;
        } catch (error) {
            console.error('Error fetching monitored APIs:', error);
            throw error;
        }
    },

    // SSE Subscription — connects to the /api/show_apis SSE endpoint
    subscribeToApiUpdates: (onMessage, onError, onOpen) => {
        const eventSource = new EventSource(`${API_BASE_URL}/api/show_apis`);

        eventSource.onopen = (event) => {
            console.log('SSE Connection Opened');
            if (onOpen) onOpen(event);
        };

        // Listen for the named 'API_CHANGED' event sent by the backend
        eventSource.addEventListener('API_CHANGED', (event) => {
            console.log('SSE API_CHANGED event:', event.data);
            if (onMessage) onMessage(event);
        });

        // Also listen for generic (unnamed) messages
        eventSource.onmessage = (event) => {
            console.log('SSE Message Received:', event.data);
            if (onMessage) onMessage(event);
        };

        eventSource.onerror = (error) => {
            console.error('SSE Error:', error);
            if (onError) onError(error);
        };

        return eventSource;
    }
};
