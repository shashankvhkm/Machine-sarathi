import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastController, AlertController} from '@ionic/angular';
import { ApiService } from '../../services/api.service';
import { PaymentService } from '../../services/payment.service';
import { CartService } from '../../services/cart.service';
import { FabService } from '../../services/fab.service';
import { environment } from '../../../environments/environment';
import { Location } from '@angular/common';
import { I18nService } from '../../services/i18n.service';


@Component({ selector: 'app-repair', templateUrl: './repair.page.html', styleUrls: ['./repair.page.scss'] })
export class RepairPage implements OnInit, OnDestroy {
  videoId: string | null = null;
  video: any = null;
  videoSrc: string | null = null;
  previewPlaying = false;
  previewTimer: any;
  relatedVideos: any[] = [];
  allVideos: any[] = [];
  filteredVideos: any[] = [];
  searchTerm = '';
  loading = false;
  reacting = false;
  purchasing = false;
  apiUrl = environment.apiUrl;
  apiBase = environment.uploadsUrl;

 constructor(
  private route: ActivatedRoute,
  private router: Router,
  private api: ApiService,
  private payment: PaymentService,
  private cart: CartService,
  private fab: FabService,
    public i18n: I18nService,
  private toast: ToastController,
  private alertController: AlertController,
  private location: Location 
) {}
  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.videoId = params['videoId'] || null;
      if (this.videoId) this.loadVideo(this.videoId);
      else this.loadAllVideos();
    });
  }
  onVideoError(event: any) {
  const video = event.target as HTMLVideoElement;
  console.error('Video error code:', video.error?.code, video.error?.message);
  console.error('Attempted src:', this.videoSrc);
  }

  ngOnDestroy() {
  if (this.previewTimer) {
    clearTimeout(this.previewTimer);
  }
  
  this.fab.show();
}

async showPurchasePrompt() {
  const alert = await this.alertController.create({
  header: 'Preview Finished',
  message: `Purchase this video for ₹${this.video.price} to keep watching the full repair guide.`,
  cssClass: 'preview-alert',
  buttons: [
    { text: 'Not Now', cssClass: 'alert-btn-outline', role: 'cancel' },
    { text: 'Buy Now', cssClass: 'alert-btn-filled', handler: () => this.purchaseVideo() }
  ]
});
  await alert.present();
}

  // ── FAB hide/show tied to video playback ─────────────────
  onVideoPlay() { this.fab.hide(); }
  onVideoStop() { this.fab.show(); }
  goBack() {
  this.location.back();
}
  async addPartToCart(p: any) {
  this.cart.addItem(
    { item_type: 'part', item_id: p.id, name: p.name, price: p.price, thumbnail: p.thumbnail },
    1
  );
    const t = await this.toast.create({ message: `${p.name} added to cart`, duration: 2000, color: 'success', position: 'top' });
    t.present();
  }
goToPart(p: any) {
  this.router.navigate(['/app/part', p.id]);
}

private readonly PREVIEW_LIMIT_SECONDS = 15;
private previewLocked = false;

async playPreview() {
  if (!this.video?.previewToken) {
    const t = await this.toast.create({
      message: 'Preview unavailable',
      duration: 1500,
      color: 'danger'
    });
    await t.present();
    return;
  }

  this.previewPlaying = true;
  this.previewLocked = false;

  this.videoSrc =
    `${this.apiUrl}/videos/${this.video.id}/stream?token=${this.video.previewToken}`;

  setTimeout(() => {
    const player = document.querySelector('video') as HTMLVideoElement;
    if (!player) return;
    player.muted = true
    player.play();
  }, 300);
}

// Fires continuously during normal playback
onTimeUpdate(event: Event) {
  if (!this.previewPlaying || this.previewLocked) return;
  const player = event.target as HTMLVideoElement;
  if (player.currentTime >= this.PREVIEW_LIMIT_SECONDS) {
    this.cutOffPreview(player);
  }
}

// Fires the moment the user drags/skips the seek bar — catches skips *before* they land past the cap
onSeeking(event: Event) {
  if (!this.previewPlaying || this.previewLocked) return;
  const player = event.target as HTMLVideoElement;
  if (player.currentTime >= this.PREVIEW_LIMIT_SECONDS) {
    this.cutOffPreview(player);
  }
}

private async cutOffPreview(player: HTMLVideoElement) {
  this.previewLocked = true;
  player.pause();
  player.currentTime = 0;

  this.videoSrc = null;
  this.previewPlaying = false;

  if (this.previewTimer) {
    clearTimeout(this.previewTimer);
    this.previewTimer = null;
  }

  await this.showPurchasePrompt();
}

  // ── Video loading ─────────────────────────────────────────
  loadAllVideos() {
  this.loading = true;
  this.api.getAllVideos().subscribe({
    next: (r: any) => {
      this.allVideos = r.data || [];
      this.filteredVideos = [...this.allVideos];
      this.loading = false;
    },
    error: () => { this.loading = false; }
  });
} 

 loadVideo(id: string) {
  this.video = null;
  this.videoSrc = null;
  this.relatedVideos = [];
  this.previewPlaying = false;
  this.previewLocked = false;

  this.api.getVideo(id).subscribe({
    next: (r: any) => {
      this.video = r.data;

      if (this.video.canWatch && this.video.streamToken) {
        this.videoSrc = `${this.apiUrl}/videos/${id}/stream?token=${this.video.streamToken}`;
        setTimeout(() => {
          const player = document.querySelector('video') as HTMLVideoElement;
          if (player) {
            player.muted = true;
            player.play().catch(err => console.warn('Autoplay blocked:', err));
          }
        }, 200);
      } else if (this.video.previewToken) {
        // Auto-start the 15s free preview for locked/paid videos
        this.playPreview();
      }
    },
    error: (err) => {
      console.error(err);
    }
  });

  this.api.getRelatedVideos(id).subscribe({
    next: (r: any) => {
      this.relatedVideos = r.data || [];
    }
  });
}
  selectVideo(v: any) {
    this.fab.show(); // restore FAB before navigating to new video
    this.router.navigate([], { queryParams: { videoId: v.id }, queryParamsHandling: 'merge' });
  }

  // ── Purchase individual video ─────────────────────────────
  async purchaseVideo() {
    if (!this.video || this.purchasing) return;
    this.purchasing = true;
    try {
      const result = await this.payment.pay(this.video.price, `Unlock: ${this.video.title}`);
      this.api.purchaseVideo({
        video_id: this.videoId,
        razorpay_order_id: result.razorpay_order_id,
        razorpay_payment_id: result.razorpay_payment_id,
        razorpay_signature: result.razorpay_signature
      }).subscribe({
        next: async () => {
          this.purchasing = false;
          const t = await this.toast.create({ message: 'Video unlocked! 🎉', duration: 2500, color: 'success', position: 'top' });
          t.present();
          this.loadVideo(this.videoId!);
        },
        error: async (err) => {
          this.purchasing = false;
          const t = await this.toast.create({ message: err.error?.message || 'Purchase failed', duration: 2500, color: 'danger', position: 'top' });
          t.present();
        }
      });
    } catch (err: any) {
      this.purchasing = false;
      if (err?.message !== 'cancelled') {
        const t = await this.toast.create({ message: 'Payment could not be completed', duration: 2500, color: 'danger', position: 'top' });
        t.present();
      }
    }
  }

  // ── Like / Dislike ────────────────────────────────────────
  react(type: 'like' | 'dislike') {
    if (!this.video || this.reacting) return;
    this.reacting = true;
    this.api.reactToVideo(this.videoId!, type).subscribe({
      next: (r: any) => {
        this.video.likes = r.data.likes;
        this.video.dislikes = r.data.dislikes;
        this.video.myReaction = r.data.myReaction;
        this.reacting = false;
      },
      error: () => { this.reacting = false; }
    });
  }

  blockContextMenu(e: Event) { e.preventDefault(); return false; }

  filterVideos() {
    const q = this.searchTerm.toLowerCase();
    this.filteredVideos = q
      ? this.allVideos.filter(v => v.title.toLowerCase().includes(q))
      : [...this.allVideos];
  }

  formatDur(s: number) {
    return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;
  }
}