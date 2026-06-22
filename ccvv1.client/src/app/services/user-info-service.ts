import { httpResource, HttpResourceRef } from '@angular/common/http';
import { Service } from '@angular/core';
import { UserInfo } from '../model/user-info';

@Service()
export class UserInfoService {

  private userInfoResource: HttpResourceRef<UserInfo | undefined> = httpResource<UserInfo>(() => `/api/userinfo`);

  public userInfo = this.userInfoResource.value;

  public isInitializing(): boolean {
    return this.userInfo == null;
  }

  public canViewVideos(): boolean {
    const userInfo = this.userInfo();
    return userInfo == null ? false : userInfo.canViewVideos;
  }

  
}
