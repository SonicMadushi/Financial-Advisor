// API service for communicating with the backend
const API_BASE_URL = 'http://localhost:7282';

// Generate a UUID for session IDs
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

export interface SessionState {
  name?: string;
  user_id?: string;
  [key: string]: any;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  parts: Array<{
    text: string;
  }>;
}

export interface ChatRequest {
  appName: string;
  userId: string;
  sessionId: string;
  newMessage: ChatMessage;
}

export interface ChatResponseMessage {
  modelVersion: string;
  content: {
    parts: Array<{
      text: string;
    }>;
    role: string;
  };
  partial: boolean;
  finishReason: string;
  usageMetadata: {
    cachedContentTokenCount: number;
    candidatesTokenCount: number;
    promptTokenCount: number;
    totalTokenCount: number;
  };
  invocationId: string;
  author: string;
  actions: {
    stateDelta: any;
    artifactDelta: any;
    requestedAuthConfigs: any;
    requestedToolConfirmations: any;
  };
  id: string;
  timestamp: number;
}

export interface ChatResponse {
  messages: ChatResponseMessage[];
}

export interface ApiError {
  error: string;
  message?: string;
}

// Create a new session
export const createSession = async (
  userId: string,
  sessionId: string,
  state: SessionState = {}
): Promise<SessionState | ApiError> => {
  try {
    const response = await fetch(`${API_BASE_URL}/apps/my_agent/users/${userId}/sessions/${sessionId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ state }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data.state || {};
  } catch (error) {
    console.error('Error creating session:', error);
    return { error: 'Failed to create session' };
  }
};

// Send a chat message
export const sendChatMessage = async (
  userId: string,
  sessionId: string,
  message: string
): Promise<ChatResponse | ApiError> => {
  try {
    const requestBody: ChatRequest = {
      appName: 'my_agent',
      userId,
      sessionId,
      newMessage: {
        role: 'user',
        parts: [{ text: message }]
      }
    };

    const response = await fetch(`${API_BASE_URL}/run`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: ChatResponseMessage[] = await response.json();

    // Return the response in the expected format
    return {
      messages: data
    };
  } catch (error) {
    console.error('Error sending chat message:', error);
    return { error: 'Failed to send message' };
  }
};

// Get session state
export const getSessionState = async (
  userId: string,
  sessionId: string
): Promise<SessionState | ApiError> => {
  try {
    const response = await fetch(`${API_BASE_URL}/apps/my_agent/users/${userId}/sessions/${sessionId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data.state || {};
  } catch (error) {
    console.error('Error getting session state:', error);
    return { error: 'Failed to get session state' };
  }
};

// Generate a new session ID
export const generateSessionId = (): string => {
  return generateUUID();
};