import { Injectable } from '@angular/core';
import { I18nService } from './i18n.service';
import { LangCode } from './translations';

const STORAGE_KEY = 'sms_voice_enabled';

const WELCOME_TEXTS: Record<LangCode, string> = {
  en: 'Welcome to Stitching Machine Sarathi! Thank you for installing this app for your stitching machine repair needs.',
  hi: 'Stitching Machine Sarathi mein aap ka swagat hai. Stitching machine ke related problems ke solution ke liye aap ne yeh app install kiya, isliye dhanyavaad.',
  mr: 'Stitching Machine Sarathi madhe aapale swagat aahe. Shilai machine sambandhi samasyanche nivaran karita aapan he app install kele, dhanyavad.',
  ta: 'Stitching Machine Sarathi il ungalukkku varaverppu. Teival machine samasyana teervaakka neengal indha app install seithatharkku nandri.',
  te: 'Stitching Machine Sarathi lo meeku swaagatham. Kootu meeshine samasyala parihaaram kaagi meeru ee app install chesaaru, dhanyavaadaalu.',
  kn: 'Stitching Machine Sarathi ge nimage swagata. Holige machine samasyagalannu pariharisalu neevu ee app install maadidakke dhanyavaadagalu.',
  gu: 'Stitching Machine Sarathi ma aapnu swaagat chhe. Silai machine sambandhi samasyana ukel mate aapne aa app install karyo, aabhar.',
};

const VOICE_LANGS: Record<LangCode, string> = {
  en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN',
  ta: 'ta-IN', te: 'te-IN', kn: 'kn-IN', gu: 'gu-IN',
};

@Injectable({ providedIn: 'root' })
export class VoiceWelcomeService {
  constructor(private i18n: I18nService) {}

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

    const lang = this.i18n.current;
    const text = WELCOME_TEXTS[lang] || WELCOME_TEXTS['en'];
    const voiceLang = VOICE_LANGS[lang] || 'hi-IN';

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voiceLang;
    utterance.rate = 0.85;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    setTimeout(() => window.speechSynthesis.speak(utterance), 800);
  }

  stop() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }
}