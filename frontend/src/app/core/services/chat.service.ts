import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ChatMessage {
  id?: string;
  message: string;
  is_user: boolean;
  timestamp?: Date;
  audio_data?: string;
}

export interface ChatRequest {
  message: string;
  session_id?: string;
  tts_enabled?: boolean;
}

export interface ChatResponse {
  success: boolean;
  data: {
    answer: string;
    audio_data?: string;
    session_id: string;
  };
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private http = inject(HttpClient);
  private apiUrl = environment.chatbotUrl;
  private sessionId: string = '';

  /**
   * Gửi tin nhắn đến chatbot
   */
  sendMessage(message: string, ttsEnabled: boolean = false): Observable<ChatResponse> {
    const request: ChatRequest = {
      message,
      session_id: this.sessionId || undefined,
      tts_enabled: ttsEnabled
    };

    return this.http.post<ChatResponse>(`${this.apiUrl}/chat`, request);
  }

  /**
   * Lưu session ID
   */
  setSessionId(sessionId: string): void {
    this.sessionId = sessionId;
  }

  /**
   * Lấy session ID hiện tại
   */
  getSessionId(): string {
    return this.sessionId;
  }

  /**
   * Xóa session (bắt đầu cuộc hội thoại mới)
   */
  clearSession(): void {
    this.sessionId = '';
  }

  /**
   * Kiểm tra health chatbot
   */
  checkHealth(): Observable<any> {
    return this.http.get(`${this.apiUrl}/chat/health`);
  }
}
