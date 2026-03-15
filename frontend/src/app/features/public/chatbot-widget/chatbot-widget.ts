import { Component, OnInit, AfterViewChecked, ViewChild, ElementRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatBadgeModule } from '@angular/material/badge';
import { ChatService, ChatMessage } from '../../../core/services/chat.service';

@Component({
  selector: 'app-chatbot-widget',
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    MatBadgeModule
  ],
  templateUrl: './chatbot-widget.html',
  styleUrl: './chatbot-widget.scss'
})
export class ChatbotWidget implements OnInit, AfterViewChecked {
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;

  // State management with signals
  isOpen = signal(false);
  isLoading = signal(false);
  messages = signal<ChatMessage[]>([]);
  userInput = '';
  ttsEnabled = signal(false);
  hasNewMessage = signal(false);

  private shouldScrollToBottom = false;

  constructor(private chatService: ChatService) {}

  ngOnInit(): void {
    // Add welcome message
    this.addBotMessage(
      'Xin chào! Tôi là trợ lý ảo của Trường Đại học Nguyễn Tất Thành. Tôi có thể giúp bạn về:\n\n' +
      '• Thông tin tuyển sinh\n' +
      '• Thủ tục nhập học\n' +
      '• Chương trình đào tạo\n' +
      '• Học phí và học bổng\n' +
      '• Cơ sở vật chất\n\n' +
      'Bạn cần hỗ trợ gì?'
    );
  }

  ngAfterViewChecked(): void {
    if (this.shouldScrollToBottom) {
      this.scrollToBottom();
      this.shouldScrollToBottom = false;
    }
  }

  toggleChat(): void {
    this.isOpen.update(v => !v);
    if (this.isOpen()) {
      this.hasNewMessage.set(false);
      this.shouldScrollToBottom = true;
    }
  }

  sendMessage(): void {
    const message = this.userInput.trim();
    if (!message || this.isLoading()) {
      return;
    }

    // Add user message
    this.addUserMessage(message);
    this.userInput = '';
    this.isLoading.set(true);

    // Send to backend
    this.chatService.sendMessage(message, this.ttsEnabled()).subscribe({
      next: (response) => {
        this.isLoading.set(false);
        if (response.success && response.data) {
          // Save session ID
          this.chatService.setSessionId(response.data.session_id);
          
          // Add bot response
          this.addBotMessage(
            response.data.answer || 'Xin lỗi, tôi không hiểu câu hỏi của bạn.',
            response.data.audio_data
          );

          // Show notification if chat is closed
          if (!this.isOpen()) {
            this.hasNewMessage.set(true);
          }
        } else {
          this.addBotMessage('Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại.');
        }
      },
      error: (error) => {
        this.isLoading.set(false);
        console.error('Chat error:', error);
        this.addBotMessage(
          'Xin lỗi, hệ thống chatbot đang bận. Vui lòng thử lại sau hoặc liên hệ hotline: 028 3947 8888'
        );
      }
    });
  }

  onKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  toggleTTS(): void {
    this.ttsEnabled.update(v => !v);
  }

  startNewConversation(): void {
    if (confirm('Bạn có chắc muốn bắt đầu cuộc trò chuyện mới? Lịch sử chat hiện tại sẽ bị xóa.')) {
      this.chatService.clearSession();
      this.messages.set([]);
      this.ngOnInit(); // Add welcome message again
    }
  }

  playAudio(audioData: string): void {
    try {
      const audio = new Audio(`data:audio/mp3;base64,${audioData}`);
      audio.play().catch(error => {
        console.error('Audio playback error:', error);
      });
    } catch (error) {
      console.error('Audio creation error:', error);
    }
  }

  private addUserMessage(message: string): void {
    const chatMessage: ChatMessage = {
      id: Date.now().toString(),
      message,
      is_user: true,
      timestamp: new Date()
    };
    this.messages.update(msgs => [...msgs, chatMessage]);
    this.shouldScrollToBottom = true;
  }

  private addBotMessage(message: string, audioData?: string): void {
    const chatMessage: ChatMessage = {
      id: Date.now().toString(),
      message,
      is_user: false,
      timestamp: new Date(),
      audio_data: audioData
    };
    this.messages.update(msgs => [...msgs, chatMessage]);
    this.shouldScrollToBottom = true;

    // Auto-play audio if TTS is enabled
    if (audioData && this.ttsEnabled()) {
      this.playAudio(audioData);
    }
  }

  private scrollToBottom(): void {
    try {
      if (this.messagesContainer) {
        const element = this.messagesContainer.nativeElement;
        element.scrollTop = element.scrollHeight;
      }
    } catch (error) {
      console.error('Scroll error:', error);
    }
  }

  formatTime(timestamp: Date | undefined): string {
    if (!timestamp) {
      return '';
    }
    const date = timestamp instanceof Date ? timestamp : new Date(timestamp);
    return date.toLocaleTimeString('vi-VN', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  }
}
