const API_BASE_URL = 'https://message-app-backend-t3-2025-v2.vercel.app/api';

export interface LoginResponse {
  token: string;
  user?: {
    id: number;
    username: string;
  };
}

export interface ChatRoom {
  id: number;
  name: string;
  created_at?: string;
}

class ApiClient {
  private getAuthHeader(): HeadersInit {
    const token = localStorage.getItem('authToken');
    return token ? { 'Authorization': `Token ${token}` } : {};
  }

  async login(username: string, password: string): Promise<LoginResponse> {
    const response = await fetch(`${API_BASE_URL}/login/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      throw new Error('Login failed');
    }

    const data = await response.json();
    if (data.token) {
      localStorage.setItem('authToken', data.token);
    }
    return data;
  }

  async logout(): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/logout/`, {
      method: 'POST',
      headers: {
        ...this.getAuthHeader(),
      },
    });

    if (!response.ok) {
      throw new Error('Logout failed');
    }

    localStorage.removeItem('authToken');
  }

  async getChatRooms(): Promise<ChatRoom[]> {
    const response = await fetch(`${API_BASE_URL}/chat_rooms/`, {
      headers: {
        ...this.getAuthHeader(),
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch chat rooms');
    }

    return response.json();
  }

  async createChatRoom(name: string): Promise<ChatRoom> {
    const response = await fetch(`${API_BASE_URL}/chat_rooms/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...this.getAuthHeader(),
      },
      body: JSON.stringify({ name }),
    });

    if (!response.ok) {
      throw new Error('Failed to create chat room');
    }

    return response.json();
  }

  async deleteChatRoom(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/chat_rooms/${id}/`, {
      method: 'DELETE',
      headers: {
        ...this.getAuthHeader(),
      },
    });

    if (!response.ok) {
      throw new Error('Failed to delete chat room');
    }
  }

  async getChatRoomDetail(id: number): Promise<ChatRoom> {
    const response = await fetch(`${API_BASE_URL}/chat_rooms/${id}`, {
      headers: {
        ...this.getAuthHeader(),
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch chat room detail');
    }

    return response.json();
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('authToken');
  }
}

export const api = new ApiClient();
