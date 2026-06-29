import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { io, Socket } from 'socket.io-client';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { environment } from '../../../environments/environment';

@Component({ selector: 'app-chat', templateUrl: './chat.page.html', styleUrls: ['./chat.page.scss'] })
export class ChatPage implements OnInit, OnDestroy {
  @ViewChild('content') content!: IonContent;
  messages: any[] = []; messageText = ''; roomId = '';
  userRole = 'user'; apiBase = environment.uploadsUrl;
  showAttachments = false; adminTyping = false;
  private socket!: Socket; private typingTimeout: any; private lastDate = '';

  constructor(private api: ApiService, private auth: AuthService) {}

  ngOnInit() {
    this.api.getChatRoom().subscribe({
      next: (r: any) => {
        this.roomId = r.data.id;
        this.loadMessages();
        this.connectSocket();
      }
    });
  }

  loadMessages() {
    this.api.getMessages(this.roomId).subscribe({
      next: (r: any) => { this.messages = r.data; setTimeout(() => this.scrollToBottom(), 100); }
    });
  }

  connectSocket() {
    this.socket = io(environment.socketUrl, { auth: { token: this.auth.getToken() } });
    this.socket.emit('join_room', this.roomId);
    this.socket.on('new_message', (msg: any) => {
      if (msg.sender_role !== this.userRole) {
        this.messages.push(msg);
        setTimeout(() => this.scrollToBottom(), 100);
      }
    });
    this.socket.on('typing', ({ isTyping }: any) => {
      this.adminTyping = isTyping;
      if (isTyping) setTimeout(() => this.adminTyping = false, 3000);
    });
  }

  send() {
    if (!this.messageText.trim()) return;
    const text = this.messageText.trim();
    this.messageText = '';
    this.api.sendMessage({ room_id: this.roomId, message: text }).subscribe({
      next: (r: any) => {
        this.messages.push(r.data);
        setTimeout(() => this.scrollToBottom(), 100);
      }
    });
  }

  onTyping() {
    this.socket?.emit('typing', { roomId: this.roomId, isTyping: true });
    clearTimeout(this.typingTimeout);
    this.typingTimeout = setTimeout(() => this.socket?.emit('typing', { roomId: this.roomId, isTyping: false }), 1500);
  }

  shouldShowDate(msg: any): boolean {
    const d = new Date(msg.created_at).toDateString();
    if (d !== this.lastDate) { this.lastDate = d; return true; } return false;
  }

  isImage(url: string): boolean { return /\.(jpg|jpeg|png|webp|gif)$/i.test(url); }

  scrollToBottom() { this.content?.scrollToBottom(300); }

  attachCamera() { this.showAttachments = false; }
  attachFile() { this.showAttachments = false; }
  attachContact() { this.showAttachments = false; }
  attachGallery() { this.showAttachments = false; }

  ngOnDestroy() { this.socket?.disconnect(); }
}
