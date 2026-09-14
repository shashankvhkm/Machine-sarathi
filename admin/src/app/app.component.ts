  import { Component, OnInit } from '@angular/core';
  import { Router, NavigationEnd } from '@angular/router';
  import { AdminAuthService } from './services/admin-auth.service';
  import { filter } from 'rxjs/operators';

  @Component({ selector: 'app-root', templateUrl: './app.component.html', styleUrls: ['./app.component.scss'] })
  export class AppComponent implements OnInit {
    sidebarCollapsed = false;
    isLoggedIn = false;
    adminUser: any = null;
    currentPageTitle = 'Dashboard';
    unreadChats = 0;

    navItems = [
      { path: '/dashboard', label: 'Dashboard', icon: '📊' },
      { path: '/products', label: 'Products', icon: '⚙️' },
      { path: '/videos', label: 'Repair Videos', icon: '🎬' },
      { path: '/categories', icon: '🗂️', label: 'Categories' },
      { path: '/parts', label: 'Parts', icon: '🔩' },
      { path: '/reviews', label: 'Reviews', icon: '⭐' },
      { path: '/orders', label: 'Orders', icon: '📦' },
      { path: '/users', label: 'Users', icon: '👥' },
      { path: '/chat', label: 'Customer Chat', icon: '💬', badge: 0 },
      // { path: '/subscription-plans', label: 'Subscriptions', icon: '⭐' },
    ];

    constructor(private auth: AdminAuthService, private router: Router) {}

    ngOnInit() {
      this.auth.isLoggedIn$.subscribe(v => {
        this.isLoggedIn = v;
        this.adminUser = this.auth.getUser();
      });
      this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe((e: any) => {
        const found = this.navItems.find(n => e.url.startsWith(n.path));
        this.currentPageTitle = found?.label || 'Admin';
      });
    }

    logout() { this.auth.logout(); }
  }