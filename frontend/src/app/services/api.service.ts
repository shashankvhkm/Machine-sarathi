import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // ── Auth ────────────────────────────────────────────────────────────────────
  register(data: any)            { return this.http.post(`${this.base}/auth/register`, data); }
  verifyEmail(data: any)         { return this.http.post(`${this.base}/auth/verify-email`, data); }
  resendCode(email: string)      { return this.http.post(`${this.base}/auth/resend-code`, { email }); }
  login(data: any)               { return this.http.post(`${this.base}/auth/login`, data); }
  forgotPassword(email: string)  { return this.http.post(`${this.base}/auth/forgot-password`, { email }); }
  getMe()                        { return this.http.get(`${this.base}/auth/me`); }

  // ── Products ────────────────────────────────────────────────────────────────
  getProducts(params?: any)  { return this.http.get(`${this.base}/products`, { params }); }
  getProduct(id: string)     { return this.http.get(`${this.base}/products/${id}`); }
  getCategories()            { return this.http.get(`${this.base}/products/categories`); }

  // ── Videos ──────────────────────────────────────────────────────────────────
  getVideosByProduct(productId: string) { return this.http.get(`${this.base}/videos/product/${productId}`); }
  getVideo(id: string)                  { return this.http.get(`${this.base}/videos/${id}`); }
  getRelatedVideos(id: string)          { return this.http.get(`${this.base}/videos/${id}/related`); }
  reactToVideo(id: string, reaction: 'like' | 'dislike') {
    return this.http.post(`${this.base}/videos/${id}/react`, { reaction });
  }

  // ── Parts ───────────────────────────────────────────────────────────────────
  getAllParts(params?: any)            { return this.http.get(`${this.base}/parts`, { params }); }
  getPartsByProduct(productId: string){ return this.http.get(`${this.base}/parts/product/${productId}`); }
  getPart(id: string)                 { return this.http.get(`${this.base}/parts/${id}`); }

  // ── Part Reviews ────────────────────────────────────────────────────────────
  getPartReviews(partId: string, page = 1) {
    return this.http.get(`${this.base}/part-reviews/part/${partId}`, { params: { page } });
  }
  submitPartReview(partId: string, data: { rating: number; title?: string; body?: string }) {
    return this.http.post(`${this.base}/part-reviews/part/${partId}`, data);
  }
  deletePartReview(reviewId: string) {
    return this.http.delete(`${this.base}/part-reviews/${reviewId}`);
  }

  // ── Reviews ─────────────────────────────────────────────────────────────────
  getReviews(productId: string, page = 1) {
    return this.http.get(`${this.base}/reviews/product/${productId}`, { params: { page } });
  }
  submitReview(productId: string, data: { rating: number; title?: string; body?: string }) {
    return this.http.post(`${this.base}/reviews/product/${productId}`, data);
  }
  deleteReview(reviewId: string) {
    return this.http.delete(`${this.base}/reviews/${reviewId}`);
  }

  // ── Orders ──────────────────────────────────────────────────────────────────
  createOrder(data: any)   { return this.http.post(`${this.base}/orders`, data); }
  getMyOrders()            { return this.http.get(`${this.base}/orders/my`); }
  getOrder(id: string)     { return this.http.get(`${this.base}/orders/${id}`); }

  // ── Addresses ───────────────────────────────────────────────────────────────
  getAddresses()                      { return this.http.get(`${this.base}/addresses`); }
  createAddress(data: any)            { return this.http.post(`${this.base}/addresses`, data); }
  updateAddress(id: string, data: any){ return this.http.put(`${this.base}/addresses/${id}`, data); }
  deleteAddress(id: string)           { return this.http.delete(`${this.base}/addresses/${id}`); }
  setDefaultAddress(id: string)       { return this.http.put(`${this.base}/addresses/${id}/default`, {}); }

  // ── Payments ─────────────────────────────────────────────────────────────────
  createPaymentOrder(amount: number, receipt?: string) {
    return this.http.post(`${this.base}/payments/create-order`, { amount, receipt });
  }

  // ── Profile ──────────────────────────────────────────────────────────────────
  updateProfile(data: FormData)  { return this.http.put(`${this.base}/profile/update`, data); }
  getFavourites()                { return this.http.get(`${this.base}/profile/favourites`); }
  toggleFavourite(productId: string) {
    return this.http.post(`${this.base}/profile/favourites/toggle`, { product_id: productId });
  }
  getHistory() { return this.http.get(`${this.base}/profile/history`); }

  // ── Subscriptions ────────────────────────────────────────────────────────────
  getPlans()          { return this.http.get(`${this.base}/subscriptions/plans`); }
  getMySubscription() { return this.http.get(`${this.base}/subscriptions/my`); }
  subscribe(data: any){ return this.http.post(`${this.base}/subscriptions/subscribe`, data); }
  purchaseVideo(data: any) { return this.http.post(`${this.base}/subscriptions/purchase-video`, data); }

  // ── Chat ─────────────────────────────────────────────────────────────────────
  getChatRoom()                    { return this.http.get(`${this.base}/chat/room`); }
  getMessages(roomId: string)      { return this.http.get(`${this.base}/chat/rooms/${roomId}/messages`); }
  sendMessage(data: FormData | any){ return this.http.post(`${this.base}/chat/send`, data); }

  getVideosByCategory(slug: string) { return this.http.get(`${this.base}/videos/category/${slug}`); }
getPartsByCategory(slug: string) { return this.http.get(`${this.base}/parts/category/${slug}`); }
}