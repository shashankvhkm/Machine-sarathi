import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class FabService {
  private visibleSubject = new BehaviorSubject<boolean>(true);
  visible$ = this.visibleSubject.asObservable();
  hide() { this.visibleSubject.next(false); }
  show() { this.visibleSubject.next(true); }
}