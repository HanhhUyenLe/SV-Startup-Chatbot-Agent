import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';

import { ChatService } from '@core/services/chat.service';
import { Nl2brPipe } from '@shared/pipes/nl2br.pipe';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

interface QuickQuestion {
  text: string;
  icon: string;
  category: 'admission' | 'programs' | 'tuition' | 'facilities';
}

/**
 * Public Chatbot Component
 * 
 * Floating chatbot cho visitors (không cần login)
 * Features:
 * - Quick question chips
 * - Chat history lưu localStorage
 * - Responsive chat window
 * - Topics: Tuyển sinh, Ngành học, Học phí, Cơ sở vật chất
 */
@Component({
  selector: 'app-public-chatbot',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    Nl2brPipe
  ],
  templateUrl: './public-chatbot.component.html',
  styleUrls: ['./public-chatbot.component.scss']
})
export class PublicChatbotComponent implements OnInit {
  private chatService = inject(ChatService);

  // UI State
  isOpen = signal<boolean>(false);
  isMinimized = signal<boolean>(false);
  isTyping = signal<boolean>(false);
  
  // Messages
  messages = signal<Message[]>([]);
  currentMessage = '';
  
  // Quick questions
  quickQuestions: QuickQuestion[] = [
    {
      text: 'Điều kiện tuyển sinh 2025?',
      icon: 'school',
      category: 'admission'
    },
    {
      text: 'Trường có những ngành nào?',
      icon: 'menu_book',
      category: 'programs'
    },
    {
      text: 'Học phí bao nhiêu?',
      icon: 'attach_money',
      category: 'tuition'
    },
    {
      text: 'Cơ sở vật chất như thế nào?',
      icon: 'apartment',
      category: 'facilities'
    },
    {
      text: 'Địa chỉ trường ở đâu?',
      icon: 'location_on',
      category: 'facilities'
    },
    {
      text: 'Thời gian đào tạo bao lâu?',
      icon: 'schedule',
      category: 'programs'
    }
  ];
  
  // Show quick questions chỉ khi chat empty
  get showQuickQuestions(): boolean {
    return this.messages().length === 0;
  }

  ngOnInit(): void {
    this.loadChatHistory();
    this.addWelcomeMessage();
  }

  /**
   * Load chat history từ localStorage
   */
  loadChatHistory(): void {
    try {
      const saved = localStorage.getItem('ntt_public_chat_history');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Chỉ load messages từ 24h gần nhất
        const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const recentMessages = parsed.filter((msg: Message) => 
          new Date(msg.timestamp) > oneDayAgo
        );
        this.messages.set(recentMessages);
      }
    } catch (error) {
      console.error('Failed to load chat history:', error);
    }
  }

  /**
   * Save chat history to localStorage
   */
  saveChatHistory(): void {
    try {
      localStorage.setItem(
        'ntt_public_chat_history',
        JSON.stringify(this.messages())
      );
    } catch (error) {
      console.error('Failed to save chat history:', error);
    }
  }

  /**
   * Add welcome message
   */
  addWelcomeMessage(): void {
    if (this.messages().length === 0) {
      const welcomeMsg: Message = {
        id: this.generateId(),
        text: '👋 Xin chào! Tôi là trợ lý ảo của Trường Đại học Nguyễn Tất Thành.\n\nBạn muốn tìm hiểu về điều gì?',
        isUser: false,
        timestamp: new Date()
      };
      this.messages.set([welcomeMsg]);
      this.saveChatHistory();
    }
  }

  /**
   * Toggle chat window
   */
  toggleChat(): void {
    if (this.isMinimized()) {
      this.isMinimized.set(false);
    } else {
      this.isOpen.set(!this.isOpen());
    }
  }

  /**
   * Close chat
   */
  closeChat(): void {
    this.isOpen.set(false);
    this.isMinimized.set(false);
  }

  /**
   * Minimize chat
   */
  minimizeChat(): void {
    this.isMinimized.set(true);
  }

  /**
   * Send message
   */
  sendMessage(text?: string): void {
    const messageText = text || this.currentMessage.trim();
    
    if (!messageText) return;

    // Add user message
    const userMsg: Message = {
      id: this.generateId(),
      text: messageText,
      isUser: true,
      timestamp: new Date()
    };
    
    this.messages.update(msgs => [...msgs, userMsg]);
    this.currentMessage = '';
    this.saveChatHistory();

    // Show typing indicator
    this.isTyping.set(true);

    // Get bot response
    this.getBotResponse(messageText);
  }

  /**
   * Handle quick question click
   */
  selectQuickQuestion(question: QuickQuestion): void {
    this.sendMessage(question.text);
  }

  /**
   * Get bot response from API
   */
  getBotResponse(message: string): void {
    // ChatService.sendMessage expects (message, ttsEnabled)
    // We don't need TTS for public chat, so pass false
    this.chatService.sendMessage(message, false).subscribe({
      next: (response) => {
        this.isTyping.set(false);
        
        if (response.success && response.data) {
          const botMsg: Message = {
            id: this.generateId(),
            text: response.data.answer || 'Xin lỗi, tôi không hiểu câu hỏi của bạn.',
            isUser: false,
            timestamp: new Date()
          };
          
          this.messages.update(msgs => [...msgs, botMsg]);
          this.saveChatHistory();
          
          // Scroll to bottom
          setTimeout(() => this.scrollToBottom(), 100);
        }
      },
      error: (err) => {
        this.isTyping.set(false);
        console.error('Chat error:', err);
        
        const errorMsg: Message = {
          id: this.generateId(),
          text: '⚠️ Xin lỗi, hiện tại tôi gặp sự cố kỹ thuật. Vui lòng thử lại sau hoặc liên hệ hotline: 028.12345678',
          isUser: false,
          timestamp: new Date()
        };
        
        this.messages.update(msgs => [...msgs, errorMsg]);
        this.saveChatHistory();
      }
    });
  }

  /**
   * Clear chat history
   */
  clearHistory(): void {
    if (confirm('Bạn có chắc muốn xóa lịch sử chat?')) {
      this.messages.set([]);
      localStorage.removeItem('ntt_public_chat_history');
      this.addWelcomeMessage();
    }
  }

  /**
   * Scroll to bottom of messages
   */
  scrollToBottom(): void {
    const container = document.querySelector('.chat-messages');
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }

  /**
   * Generate unique ID
   */
  generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  /**
   * Handle Enter key
   */
  onKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  /**
   * Format timestamp
   */
  formatTime(date: Date): string {
    const d = new Date(date);
    return d.toLocaleTimeString('vi-VN', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  }
}
