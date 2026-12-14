import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
})
export class App {
  readonly nav = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Links', path: '/links' },
    { label: 'API Keys', path: '/api-keys' },
  ];
}