import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';
import { PaymentService } from '../../services/payment.service';
import { FabService } from '../../services/fab.service';
import { environment } from '../../../environments/environment';

@Component({ selector: 'app-repair', templateUrl: './repair.page.html', styleUrls: ['./repair.page.scss'] })
export class RepairPage implements OnInit, OnDestroy {
  videoId: string | null = null;
  video: any = null;
  videoSrc: string | null = null;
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
    private fab: FabService,
    private toast: ToastController
  ) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.videoId = params['videoId'] || null;
      if (this.videoId) this.loadVideo(this.videoId);
      else this.loadAllVideos();
    });
  }

  ngOnDestroy() {
    // Always restore the FAB when leaving this page
    this.fab.show();
  }

  // ── FAB hide/show tied to video playback ─────────────────
  onVideoPlay() { this.fab.hide(); }
  onVideoStop() { this.fab.show(); }

  // ── Video loading ─────────────────────────────────────────
  loadAllVideos() {
    this.loading = true;
    this.api.getProducts({}).subscribe({
      next: (r: any) => {
        const products = r.data || [];
        if (!products.length) { this.loading = false; return; }
        // Load videos from the first product as a seed list;
        // a real "all videos" endpoint would be cleaner but this works for now.
        this.api.getVideosByProduct(products[0].id).subscribe({
          next: (vr: any) => {
            this.allVideos = (vr.data || []).map((v: any) => ({ ...v, product_name: products[0].name }));
            this.filteredVideos = [...this.allVideos];
            this.loading = false;
          },
          error: () => { this.loading = false; }
        });
      },
      error: () => { this.loading = false; }
    });
  }

  loadVideo(id: string) {
    this.video = null;
    this.videoSrc = null;
    this.relatedVideos = [];

    this.api.getVideo(id).subscribe({
      next: (r: any) => {
        this.video = r.data;
        if (this.video.canWatch && this.video.streamToken) {
          this.videoSrc = `${this.apiUrl}/videos/${id}/stream?token=${this.video.streamToken}`;
        }
      }
    });

    this.api.getRelatedVideos(id).subscribe({
      next: (r: any) => { this.relatedVideos = r.data || []; }
    });
  }

  selectVideo(v: any) {
    this.fab.show(); // restore FAB before navigating to new video
    this.router.navigate([], { queryParams: { videoId: v.id }, queryParamsHandling: 'merge' });
  }

  openSubscription() {
    this.router.navigate(['/app/subscription']);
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