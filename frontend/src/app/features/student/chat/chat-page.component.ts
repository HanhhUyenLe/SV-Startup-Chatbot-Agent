import { Component, OnInit, inject, signal, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatBadgeModule } from '@angular/material/badge';
import { MarkdownModule } from 'ngx-markdown';

import { ChatService } from '@core/services/chat.service';
import { AuthService } from '@core/services/auth.service';

/**
 * Chat Message Interface
 */
interface ChatMessage {
  id: string;
  message: string;
  is_user: boolean;
  timestamp: Date;
  session_id?: string;
}

/**
 * Chat Session Interface
 */
interface ChatSession {
  session_id: string;
  title: string;
  created_at: Date;
  message_count: number;
}

/**
 * Chat Page Component
 * 
 * Full-featured chatbot interface với:
 * - Real-time messaging với Flask chatbot
 * - Markdown rendering cho bot responses
 * - Session history management
 * - Message persistence (localStorage)
 * - Export conversation
 * - Clear conversation
 * - Typing indicator
 * - Auto-scroll to latest message
 */
@Component({
  selector: 'app-chat-page',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    MatDividerModule,
    MatSnackBarModule,
    MatSidenavModule,
    MatListModule,
    MatBadgeModule,
    MarkdownModule
  ],
  templateUrl: './chat-page.component.html',
  styleUrls: ['./chat-page.component.scss']
})
export class ChatPageComponent implements OnInit, AfterViewChecked {
  private chatService = inject(ChatService);
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);

  @ViewChild('messageContainer') private messageContainer!: ElementRef;
  @ViewChild('messageInput') private messageInput!: ElementRef;

  // Signals for reactive state
  messages = signal<ChatMessage[]>([]);
  sessions = signal<ChatSession[]>([]);
  currentSessionId = signal<string>('');
  isLoading = signal<boolean>(false);
  isSending = signal<boolean>(false);
  isTyping = signal<boolean>(false);
  error = signal<string | null>(null);
  sidebarOpen = signal<boolean>(false);

  // Auto-scroll flag
  private shouldAutoScroll = true;

  // Chat form
  chatForm: FormGroup;

  constructor() {
    this.chatForm = this.fb.group({
      message: ['', [Validators.required, Validators.maxLength(1000)]]
    });
  }

  ngOnInit(): void {
    this.initializeChat();
    this.loadSessions();
  }

  ngAfterViewChecked(): void {
    if (this.shouldAutoScroll) {
      this.scrollToBottom();
    }
  }

  /**
   * Initialize new chat session
   */
  private initializeChat(): void {
    const sessionId = this.generateSessionId();
    this.currentSessionId.set(sessionId);
    this.loadMessagesFromLocalStorage(sessionId);
  }

  /**
   * Generate unique session ID
   */
  private generateSessionId(): string {
    const user = this.authService.getCurrentUser();
    const userId = user?.id || 'guest';
    const timestamp = Date.now();
    return `session_${userId}_${timestamp}`;
  }

  /**
   * Load messages from localStorage
   */
  private loadMessagesFromLocalStorage(sessionId: string): void {
    try {
      const key = `chat_messages_${sessionId}`;
      const stored = localStorage.getItem(key);
      
      if (stored) {
        const messages = JSON.parse(stored) as ChatMessage[];
        this.messages.set(messages.map(msg => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        })));
      } else {
        // Welcome message for new session
        this.addWelcomeMessage();
      }
    } catch (error) {
      console.error('Error loading messages:', error);
      this.addWelcomeMessage();
    }
  }

  /**
   * Save messages to localStorage
   */
  private saveMessagesToLocalStorage(): void {
    try {
      const key = `chat_messages_${this.currentSessionId()}`;
      localStorage.setItem(key, JSON.stringify(this.messages()));
      this.updateSessionsList();
    } catch (error) {
      console.error('Error saving messages:', error);
    }
  }

  /**
   * Add welcome message
   */
  private addWelcomeMessage(): void {
    const welcomeMsg: ChatMessage = {
      id: 'welcome',
      message: `Xin chào! Tôi là trợ lý AI của Trường Đại học Nguyễn Tất Thành. 
      
Tôi có thể giúp bạn:
- 📚 Tra cứu thông tin về trường, khoa, chương trình đào tạo
- 🗺️ Hướng dẫn đường đi đến các cơ sở
- 🏠 Tìm kiếm phòng trọ gần trường
- 🚌 Tra cứu tuyến xe buýt
- ❓ Trả lời các câu hỏi thường gặp

Bạn muốn hỏi gì?`,
      is_user: false,
      timestamp: new Date(),
      session_id: this.currentSessionId()
    };

    this.messages.set([welcomeMsg]);
    this.saveMessagesToLocalStorage();
  }

  /**
   * Send message to chatbot
   */
  async sendMessage(): Promise<void> {
    if (this.chatForm.invalid || this.isSending()) {
      return;
    }

    const messageText = this.chatForm.value.message.trim();
    if (!messageText) {
      return;
    }

    // Add user message
    const userMessage: ChatMessage = {
      id: `user_${Date.now()}`,
      message: messageText,
      is_user: true,
      timestamp: new Date(),
      session_id: this.currentSessionId()
    };

    this.messages.update(msgs => [...msgs, userMessage]);
    this.saveMessagesToLocalStorage();
    this.chatForm.reset();
    this.shouldAutoScroll = true;

    // Show typing indicator
    this.isSending.set(true);
    this.isTyping.set(true);

    try {
      // Set session ID before sending
      this.chatService.setSessionId(this.currentSessionId());
      
      // Call chatbot API (with TTS disabled by default)
      const response = await this.chatService.sendMessage(
        messageText,
        false // ttsEnabled
      ).toPromise();

      // Add bot response
      const botMessage: ChatMessage = {
        id: `bot_${Date.now()}`,
        message: response?.data?.answer || 'Xin lỗi, tôi không thể trả lời câu hỏi này.',
        is_user: false,
        timestamp: new Date(),
        session_id: this.currentSessionId()
      };

      this.messages.update(msgs => [...msgs, botMessage]);
      this.saveMessagesToLocalStorage();

      // Play audio if available
      if (response?.data?.audio_data) {
        this.playAudio(response.data.audio_data);
      }

    } catch (error: any) {
      console.error('Error sending message:', error);
      
      const errorMessage: ChatMessage = {
        id: `error_${Date.now()}`,
        message: '❌ Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại sau.',
        is_user: false,
        timestamp: new Date(),
        session_id: this.currentSessionId()
      };

      this.messages.update(msgs => [...msgs, errorMessage]);
      this.saveMessagesToLocalStorage();

      this.snackBar.open(
        error.error?.error?.message || 'Không thể kết nối đến chatbot',
        'Đóng',
        { duration: 5000 }
      );
    } finally {
      this.isSending.set(false);
      this.isTyping.set(false);
      this.messageInput?.nativeElement.focus();
    }
  }

  /**
   * Play TTS audio
   */
  private playAudio(base64Audio: string): void {
    try {
      const audio = new Audio(`data:audio/mp3;base64,${base64Audio}`);
      audio.play().catch(error => {
        console.warn('Could not play audio:', error);
      });
    } catch (error) {
      console.error('Error playing audio:', error);
    }
  }

  /**
   * Clear conversation
   */
  clearConversation(): void {
    if (confirm('Bạn có chắc chắn muốn xóa toàn bộ cuộc trò chuyện này?')) {
      const sessionId = this.currentSessionId();
      localStorage.removeItem(`chat_messages_${sessionId}`);
      this.initializeChat();
      this.snackBar.open('Đã xóa cuộc trò chuyện', 'Đóng', { duration: 3000 });
    }
  }

  /**
   * Export conversation to text file
   */
  exportConversation(): void {
    const messages = this.messages();
    if (messages.length === 0) {
      this.snackBar.open('Không có tin nhắn để xuất', 'Đóng', { duration: 3000 });
      return;
    }

    let content = `Hội thoại với Trợ lý AI - Trường Đại học Nguyễn Tất Thành\n`;
    content += `Thời gian: ${new Date().toLocaleString('vi-VN')}\n`;
    content += `Session ID: ${this.currentSessionId()}\n`;
    content += `${'='.repeat(80)}\n\n`;

    messages.forEach(msg => {
      const sender = msg.is_user ? 'BẠN' : 'TRỢ LÝ AI';
      const time = new Date(msg.timestamp).toLocaleTimeString('vi-VN');
      content += `[${time}] ${sender}:\n${msg.message}\n\n`;
    });

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `chat_export_${Date.now()}.txt`;
    link.click();
    window.URL.revokeObjectURL(url);

    this.snackBar.open('Đã xuất hội thoại', 'Đóng', { duration: 3000 });
  }

  /**
   * Load chat sessions from localStorage
   */
  private loadSessions(): void {
    try {
      const keys = Object.keys(localStorage).filter(key => 
        key.startsWith('chat_messages_session_')
      );

      const sessions: ChatSession[] = keys.map(key => {
        const sessionId = key.replace('chat_messages_', '');
        const messages = JSON.parse(localStorage.getItem(key) || '[]');
        
        return {
          session_id: sessionId,
          title: this.getSessionTitle(messages),
          created_at: new Date(messages[0]?.timestamp || Date.now()),
          message_count: messages.length
        };
      }).sort((a, b) => b.created_at.getTime() - a.created_at.getTime());

      this.sessions.set(sessions);
    } catch (error) {
      console.error('Error loading sessions:', error);
    }
  }

  /**
   * Get session title from first user message
   */
  private getSessionTitle(messages: ChatMessage[]): string {
    const firstUserMsg = messages.find(m => m.is_user);
    if (firstUserMsg) {
      return firstUserMsg.message.substring(0, 30) + (firstUserMsg.message.length > 30 ? '...' : '');
    }
    return 'Cuộc trò chuyện mới';
  }

  /**
   * Update sessions list
   */
  private updateSessionsList(): void {
    this.loadSessions();
  }

  /**
   * Load specific session
   */
  loadSession(sessionId: string): void {
    this.currentSessionId.set(sessionId);
    this.loadMessagesFromLocalStorage(sessionId);
    this.sidebarOpen.set(false);
    this.snackBar.open('Đã tải cuộc trò chuyện', 'Đóng', { duration: 2000 });
  }

  /**
   * Delete session
   */
  deleteSession(sessionId: string, event: Event): void {
    event.stopPropagation();
    
    if (confirm('Bạn có chắc chắn muốn xóa cuộc trò chuyện này?')) {
      localStorage.removeItem(`chat_messages_${sessionId}`);
      this.loadSessions();
      
      if (this.currentSessionId() === sessionId) {
        this.initializeChat();
      }
      
      this.snackBar.open('Đã xóa cuộc trò chuyện', 'Đóng', { duration: 3000 });
    }
  }

  /**
   * Toggle sidebar
   */
  toggleSidebar(): void {
    this.sidebarOpen.update(open => !open);
  }

  /**
   * Scroll to bottom of messages
   */
  private scrollToBottom(): void {
    try {
      const container = this.messageContainer?.nativeElement;
      if (container) {
        container.scrollTop = container.scrollHeight;
      }
    } catch (error) {
      console.error('Error scrolling:', error);
    }
  }

  /**
   * Handle Enter key press
   */
  onKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  /**
   * Copy message to clipboard
   */
  copyMessage(message: string): void {
    navigator.clipboard.writeText(message).then(() => {
      this.snackBar.open('Đã sao chép tin nhắn', 'Đóng', { duration: 2000 });
    }).catch(error => {
      console.error('Error copying message:', error);
      this.snackBar.open('Không thể sao chép tin nhắn', 'Đóng', { duration: 2000 });
    });
  }
}
