import { Injectable } from '@angular/core';

const STORAGE_KEY = 'sms_voice_enabled';
const TEXT = 'Stitching Machine Sarathi mein aap ka swagat hai. Stitching machine ke related problems ke solution ke liye aap ne yeh app install kiya, isliye dhanyavaad.';

@Injectable({ providedIn: 'root' })
export class VoiceWelcomeService {

  isEnabled(): boolean {
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      return v === null ? true : v === 'true';
    } catch { return true; }
  }

  setEnabled(enabled: boolean) {
    try { localStorage.setItem(STORAGE_KEY, String(enabled)); } catch {}
  }

  speak() {
    if (!this.isEnabled() || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(TEXT);
    u.lang = 'hi-IN';
    u.rate = 0.85;
    u.pitch = 1.0;
    u.volume = 1.0;
    // Small delay ensures page transition is complete before voice fires
    setTimeout(() => window.speechSynthesis.speak(u), 800);
  }

  stop() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }
}