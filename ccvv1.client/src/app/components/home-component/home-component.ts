import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth-service';
import { UserInfoService } from '../../services/user-info-service';
import { UserInfo } from '../../model/user-info';

@Component({
  selector: 'app-home-component',
  imports: [],
  templateUrl: './home-component.html',
  styleUrl: './home-component.css',
})
export class HomeComponent {
  constructor(private router: Router, private authService: AuthService, private userInfoService: UserInfoService) {

  }

  isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  goToVideoBrowser() {
    this.router.navigate(['/browse']);
  }

  getUserInfo(): UserInfo | undefined {
    return this.userInfoService.userInfo();
  }
}
