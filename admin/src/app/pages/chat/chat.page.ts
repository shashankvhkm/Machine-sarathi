import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { AdminApiService } from '../../services/admin-api.service';
import { AdminAuthService } from '../../services/admin-auth.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-chat',
  template: `
    <div class="chat-layout">
      <!-- Rooms sidebar -->
      <div class="rooms-panel">
        <div class="rooms-header"><h3>Customer Chats</h3></div>
        <div class="rooms-list">
          <div class="room-item" *ngFor="let r of rooms" [class.active]="selectedRoom?.id === r.id" (click)="selectRoom(r)">
            <div class="room-avatar">{{ r.full_name?.charAt(0)?.toUpperCase() }}</div>
            <div class="room-info">
              <div class="room-name-row">
                <span class="room-name">{{ r.full_name }}</span>
                <span class="room-time">{{ r.last_message_at | date:'shortTime' }}</span>
              </div>
              <p class="room-last">{{ r.last_message || 'No messages yet' }}</p>
              <span class="unread-badge" *ngIf="r.admin_unread > 0">{{ r.admin_unread }}</span>
            </div>
          </div>
          <div class="empty-rooms" *ngIf="rooms.length === 0"><p>No chats yet</p></div>
        </div>
      </div>

      <!-- Chat area -->
      <div class="chat-area" *ngIf="selectedRoom; else noRoom">
        <div class="chat-topbar">
          <div class="customer-info">
            <div class="c-avatar">{{ selectedRoom.full_name?.charAt(0)?.toUpperCase() }}</div>
            <div><strong>{{ selectedRoom.full_name }}</strong><p>{{ selectedRoom.email }}</p></div>
          </div>
        </div>
        <div class="messages-wrap" #messagesWrap>
          <div class="messages">
            <div *ngFor="let msg of messages" class="msg-row" [class.sent]="msg.sender_role === 'admin'" [class.received]="msg.sender_role === 'user'">
              <div class="bubble" [class.sent]="msg.sender_role === 'admin'" [class.received]="msg.sender_role === 'user'">
                <p *ngIf="msg.message">{{ msg.message }}</p>
                <img *ngIf="msg.attachment_url" [src]="apiBase + msg.attachment_url" class="msg-img" alt="">
                <span class="time">{{ msg.created_at | date:'shortTime' }}</span>
              </div>
            </div>
            <div class="empty-msgs" *ngIf="messages.length === 0"><p>Send a message to start the conversation</p></div>
          </div>
        </div>
        <div class="input-area">
          <input type="text" [(ngModel)]="messageText" placeholder="Type a reply..." class="msg-input" (keydown.enter)="send()">
          <button class="send-btn" (click)="send()" [disabled]="!messageText.trim()">Send ➤</button>
        </div>
      </div>

      <ng-template #noRoom>
        <div class="no-room-selected"><div>💬<br>Select a conversation</div></div>
      </ng-template>
    </div>
  `,
  styles: [`
    .chat-layout { display: flex; height: calc(100vh - 120px); gap: 0; background: #111; border-radius: 14px; border: 1px solid #1E1E1E; overflow: hidden; }
    .rooms-panel { width: 300px; border-right: 1px solid #1E1E1E; display: flex; flex-direction: column; flex-shrink: 0; }
    .rooms-header { padding: 16px 20px; border-bottom: 1px solid #1E1E1E; h3 { font-size: 16px; font-weight: 700; margin: 0; } }
    .rooms-list { flex: 1; overflow-y: auto; }
    .room-item { display: flex; gap: 12px; padding: 14px 16px; cursor: pointer; border-bottom: 1px solid #1A1A1A; transition: background 0.15s; position: relative; &:hover, &.active { background: rgba(33,150,243,0.08); } &.active { border-left: 3px solid #2196F3; }
      .room-avatar { width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg,#1565C0,#00BCD4); display: flex; align-items: center; justify-content: center; font-weight: 700; flex-shrink: 0; }
      .room-info { flex: 1; min-width: 0; .room-name-row { display: flex; justify-content: space-between; .room-name { font-size: 14px; font-weight: 600; } .room-time { font-size: 11px; color: #666; } } .room-last { font-size: 12px; color: #666; margin: 2px 0 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } }
      .unread-badge { position: absolute; top: 12px; right: 12px; background: #2196F3; color: white; font-size: 10px; font-weight: 700; width: 18px; height: 18px; border-radius: 50%; display: flex; align-items: center; justify-content: center; }
    }
    .empty-rooms { padding: 32px; text-align: center; color: #666; }
    .chat-area { flex: 1; display: flex; flex-direction: column; min-width: 0; }
    .chat-topbar { padding: 12px 20px; border-bottom: 1px solid #1E1E1E; .customer-info { display: flex; align-items: center; gap: 12px; .c-avatar { width: 38px; height: 38px; border-radius: 50%; background: linear-gradient(135deg,#1565C0,#00BCD4); display: flex; align-items: center; justify-content: center; font-weight: 700; } strong { font-size: 15px; } p { font-size: 12px; color: #666; margin: 0; } } }
    .messages-wrap { flex: 1; overflow-y: auto; }
    .messages { padding: 16px; display: flex; flex-direction: column; gap: 6px; min-height: 100%; }
    .msg-row { display: flex; &.sent { justify-content: flex-end; } &.received { justify-content: flex-start; } }
    .bubble { max-width: 65%; padding: 10px 14px; font-size: 14px; line-height: 1.4; &.sent { background: #2196F3; color: white; border-radius: 18px 18px 4px 18px; } &.received { background: #1A1A1A; border: 1px solid #2A2A2A; border-radius: 18px 18px 18px 4px; } p { margin: 0; } .msg-img { max-width: 200px; border-radius: 8px; display: block; } .time { font-size: 10px; opacity: 0.6; text-align: right; margin-top: 4px; } }
    .empty-msgs { display: flex; align-items: center; justify-content: center; flex: 1; color: #666; font-size: 14px; padding: 40px; }
    .input-area { display: flex; gap: 10px; padding: 14px 16px; border-top: 1px solid #1E1E1E; .msg-input { flex: 1; padding: 12px 16px; background: #1A1A1A; border: 1px solid #2A2A2A; border-radius: 24px; color: white; font-size: 14px; outline: none; &:focus { border-color: #2196F3; } } .send-btn { padding: 10px 20px; background: #2196F3; border: none; border-radius: 24px; color: white; font-size: 14px; font-weight: 600; cursor: pointer; &:disabled { opacity: 0.5; cursor: not-allowed; } } }
    .no-room-selected { flex: 1; display: flex; align-items: center; justify-content: center; color: #444; font-size: 18px; text-align: center; line-height: 2; }
  `]
})
export class ChatPageComponent implements OnInit, OnDestroy {
  @ViewChild('messagesWrap') messagesWrap!: ElementRef;
  rooms: any[] = []; selectedRoom: any = null; messages: any[] = []; messageText = '';
  apiBase = environment.uploadsUrl;
  private socket!: Socket;

  constructor(private api: AdminApiService, private auth: AdminAuthService) {}

  ngOnInit() {
    this.api.getChatRooms().subscribe({ next: (r: any) => this.rooms = r.data });
    this.socket = io(environment.socketUrl, { auth: { token: this.auth.getToken() } });
    this.socket.on('new_message', (msg: any) => {
      if (this.selectedRoom && msg.room_id === this.selectedRoom.id) {
        this.messages.push(msg);
        setTimeout(() => this.scrollBottom(), 100);
      }
      const room = this.rooms.find(r => r.id === msg.room_id);
      if (room) { room.last_message = msg.message; room.last_message_at = msg.created_at; if (msg.sender_role === 'user') room.admin_unread = (room.admin_unread || 0) + 1; }
    });
  }

  selectRoom(room: any) {
    if (this.selectedRoom) this.socket.emit('leave_room', this.selectedRoom.id);
    this.selectedRoom = room; this.messages = [];
    this.api.getMessages(room.id).subscribe({ next: (r: any) => { this.messages = r.data; room.admin_unread = 0; setTimeout(() => this.scrollBottom(), 100); } });
    this.socket.emit('join_room', room.id);
  }

  send() {
    if (!this.messageText.trim() || !this.selectedRoom) return;
    const text = this.messageText.trim(); this.messageText = '';
    this.api.sendMessage({ room_id: this.selectedRoom.id, message: text }).subscribe({
      next: (r: any) => { this.messages.push(r.data); setTimeout(() => this.scrollBottom(), 100); }
    });
  }

  scrollBottom() { if (this.messagesWrap) this.messagesWrap.nativeElement.scrollTop = this.messagesWrap.nativeElement.scrollHeight; }
  ngOnDestroy() { this.socket?.disconnect(); }
}
