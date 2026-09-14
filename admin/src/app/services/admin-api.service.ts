import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AdminApiService {
  private base = environment.apiUrl;
  constructor(private http: HttpClient) {}

  // Dashboard
  getDashboard() { return this.http.get(`${this.base}/admin/dashboard`); }

  // Products
  getProducts(params?: any) { return this.http.get(`${this.base}/products`, { params }); }
  getProduct(id: string) { return this.http.get(`${this.base}/products/${id}`); }
  createProduct(fd: FormData) { return this.http.post(`${this.base}/products`, fd); }
  updateProduct(id: string, fd: FormData) { return this.http.put(`${this.base}/products/${id}`, fd); }
  deleteProduct(id: string) { return this.http.delete(`${this.base}/products/${id}`); }
  getCategories() { return this.http.get(`${this.base}/products/categories`); }
  updateCategory(id: string, data: FormData) { return this.http.put(`${this.base}/products/categories/${id}`, data); }
  createCategory(data: FormData) { return this.http.post(`${this.base}/products/categories`, data); }
  deleteCategory(id: string) { return this.http.delete(`${this.base}/products/categories/${id}`); }

 // Videos
getAllVideos() { return this.http.get(`${this.base}/videos`); }
getVideosByProduct(pid: string) { return this.http.get(`${this.base}/videos/product/${pid}`); }
createVideo(fd: FormData) { return this.http.post(`${this.base}/videos`, fd); }
updateVideo(id: string, data: any) { return this.http.put(`${this.base}/videos/${id}`, data); }
deleteVideo(id: string) { return this.http.delete(`${this.base}/videos/${id}`); }

  // Parts
  getAllParts(params?: any) { return this.http.get(`${this.base}/parts`, { params }); }
  getPartsByProduct(pid: string) { return this.http.get(`${this.base}/parts/product/${pid}`); }
  createPart(fd: FormData) { return this.http.post(`${this.base}/parts`, fd); }
  updatePart(id: string, data: any) { return this.http.put(`${this.base}/parts/${id}`, data); }
  deletePart(id: string) { return this.http.delete(`${this.base}/parts/${id}`); }

  // Reviews (moderation)
  getProductReviews(productId: string) { return this.http.get(`${this.base}/reviews/product/${productId}`); }
  deleteProductReviewAdmin(reviewId: string) { return this.http.delete(`${this.base}/reviews/admin/${reviewId}`); }

  getPartReviews(partId: string) { return this.http.get(`${this.base}/part-reviews/part/${partId}`); }
  deletePartReviewAdmin(reviewId: string) { return this.http.delete(`${this.base}/part-reviews/admin/${reviewId}`); }

  // Orders
  getOrders() { return this.http.get(`${this.base}/admin/orders`); }
  updateOrderStatus(id: string, data: any) { return this.http.put(`${this.base}/admin/orders/${id}/status`, data); }

  // Users
  getUsers() { return this.http.get(`${this.base}/admin/users`); }

  // Chat
  getChatRooms() { return this.http.get(`${this.base}/chat/rooms`); }
  getMessages(roomId: string) { return this.http.get(`${this.base}/chat/rooms/${roomId}/messages`); }
  sendMessage(data: any) { return this.http.post(`${this.base}/chat/send`, data); }

  // Subscription plans
  getSubscriptionPlans() { return this.http.get(`${this.base}/admin/subscription-plans`); }
  updateSubscriptionPlan(id: string, data: any) { return this.http.put(`${this.base}/admin/subscription-plans/${id}`, data); }
}