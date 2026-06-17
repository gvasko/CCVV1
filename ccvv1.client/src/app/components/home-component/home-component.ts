import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth-service';

@Component({
  selector: 'app-home-component',
  imports: [],
  templateUrl: './home-component.html',
  styleUrl: './home-component.css',
})
export class HomeComponent {
  constructor(private router: Router, private authService: AuthService) {

  }

  isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  goToVideoBrowser() {
    this.router.navigate(['/browse']);
  }
}
