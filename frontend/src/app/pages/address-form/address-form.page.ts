import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import * as L from 'leaflet';
import { Geolocation } from '@capacitor/geolocation';
import { ApiService } from '../../services/api.service';

const markerIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
});

const INDIA_CENTER: L.LatLngTuple = [22.3511, 78.6677];

@Component({ selector: 'app-address-form', templateUrl: './address-form.page.html', styleUrls: ['./address-form.page.scss'] })
export class AddressFormPage implements OnInit, AfterViewInit {
  @ViewChild('mapContainer') mapContainer!: ElementRef<HTMLDivElement>;

  private map!: L.Map;
  private marker!: L.Marker;
  addressId: string | null = null;

  saving = false;
  locating = false;
  searchQuery = '';
  searching = false;

  form = {
    label: 'Home',
    full_name: '',
    phone: '',
    address_line: '',
    city: '',
    state: '',
    pincode: '',
    latitude: null as number | null,
    longitude: null as number | null,
    is_default: false
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    private toast: ToastController
  ) {}

  ngOnInit() {
    this.addressId = this.route.snapshot.paramMap.get('id');
  }

  ngAfterViewInit() {
    setTimeout(() => this.initMap(), 50);
  }

  private initMap() {
    this.map = L.map(this.mapContainer.nativeElement, { zoomControl: true }).setView(INDIA_CENTER, 5);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(this.map);

    this.marker = L.marker(INDIA_CENTER, { icon: markerIcon, draggable: true }).addTo(this.map);
    this.marker.on('dragend', () => {
      const pos = this.marker.getLatLng();
      this.setCoords(pos.lat, pos.lng);
      this.reverseGeocode(pos.lat, pos.lng);
    });

    this.map.on('click', (e: L.LeafletMouseEvent) => {
      this.marker.setLatLng(e.latlng);
      this.setCoords(e.latlng.lat, e.latlng.lng);
      this.reverseGeocode(e.latlng.lat, e.latlng.lng);
    });

    if (this.addressId) {
      this.loadExisting(this.addressId);
    }

    setTimeout(() => this.map.invalidateSize(), 300);
  }

  private loadExisting(id: string) {
    this.api.getAddresses().subscribe({
      next: (r: any) => {
        const a = (r.data || []).find((x: any) => x.id === id);
        if (!a) return;
        this.form = {
          label: a.label, full_name: a.full_name, phone: a.phone, address_line: a.address_line,
          city: a.city, state: a.state, pincode: a.pincode,
          latitude: a.latitude, longitude: a.longitude, is_default: a.is_default
        };
        if (a.latitude && a.longitude) {
          this.map.setView([a.latitude, a.longitude], 15);
          this.marker.setLatLng([a.latitude, a.longitude]);
        }
      }
    });
  }

  private setCoords(lat: number, lng: number) {
    this.form.latitude = lat;
    this.form.longitude = lng;
  }

  async useMyLocation() {
    this.locating = true;
    try {
      const pos = await Geolocation.getCurrentPosition();
      const { latitude, longitude } = pos.coords;
      this.map.setView([latitude, longitude], 16);
      this.marker.setLatLng([latitude, longitude]);
      this.setCoords(latitude, longitude);
      await this.reverseGeocode(latitude, longitude);
    } catch (err) {
      const t = await this.toast.create({ message: 'Could not get your location — check location permission', duration: 2500, color: 'danger', position: 'top' });
      t.present();
    } finally {
      this.locating = false;
    }
  }

  async searchLocation() {
    if (!this.searchQuery.trim()) return;
    this.searching = true;
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&countrycodes=in&q=${encodeURIComponent(this.searchQuery)}&limit=1`);
      const results = await res.json();
      if (results?.[0]) {
        const lat = parseFloat(results[0].lat);
        const lon = parseFloat(results[0].lon);
        this.map.setView([lat, lon], 15);
        this.marker.setLatLng([lat, lon]);
        this.setCoords(lat, lon);
        await this.reverseGeocode(lat, lon);
      } else {
        const t = await this.toast.create({ message: 'No matching location found in India', duration: 2000, color: 'warning', position: 'top' });
        t.present();
      }
    } catch {
      // Network hiccup — user can still fill the form manually
    } finally {
      this.searching = false;
    }
  }

  private async reverseGeocode(lat: number, lon: number) {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=16&addressdetails=1`);
      const data = await res.json();
      const addr = data?.address || {};
      if (!this.form.city) this.form.city = addr.city || addr.town || addr.village || addr.county || '';
      if (!this.form.state) this.form.state = addr.state || '';
      if (!this.form.pincode) this.form.pincode = addr.postcode || '';
      if (!this.form.address_line) {
        this.form.address_line = [addr.road, addr.suburb, addr.neighbourhood].filter(Boolean).join(', ');
      }
    } catch {
      // Reverse geocoding is a convenience only — silently ignore failures
    }
  }

  async save() {
    const f = this.form;
    if (!f.full_name.trim() || !f.phone.trim() || !f.address_line.trim() || !f.city.trim() || !f.state.trim() || !f.pincode.trim()) {
      const t = await this.toast.create({ message: 'Please fill in all the address fields', duration: 2000, color: 'warning', position: 'top' });
      t.present();
      return;
    }
    if (!/^[1-9][0-9]{5}$/.test(f.pincode.trim())) {
      const t = await this.toast.create({ message: 'Enter a valid 6-digit Indian pincode', duration: 2000, color: 'warning', position: 'top' });
      t.present();
      return;
    }

    this.saving = true;
    const payload = { ...f };
    const req = this.addressId ? this.api.updateAddress(this.addressId, payload) : this.api.createAddress(payload);

    req.subscribe({
      next: async () => {
        this.saving = false;
        const t = await this.toast.create({ message: 'Address saved', duration: 1800, color: 'success', position: 'top' });
        t.present();
        this.router.navigate(['/app/addresses']);
      },
      error: async (err) => {
        this.saving = false;
        const t = await this.toast.create({ message: err?.error?.message || 'Could not save address', duration: 2500, color: 'danger', position: 'top' });
        t.present();
      }
    });
  }
}