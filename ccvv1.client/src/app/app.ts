import { Component, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './components/navbar-component/navbar-component';
import { AuthService } from './services/auth-service';
import {
  MsalModule
} from '@azure/msal-angular';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavbarComponent, MsalModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {

  constructor(private authService: AuthService) {

  }

  protected readonly title = signal('ccvv1.client');

  ngOnInit(): void {
    this.authService.init();
  }

}
