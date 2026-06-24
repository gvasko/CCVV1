export const environment = {
  production: false,
  msalConfig: {
    auth: {
      clientId: '6d25a5e8-7f5b-4fa8-9af3-73f6f0f60d4e',
      authority: "https://2b2d5e63-966d-4d0f-a0f6-d07197dd74a2.ciamlogin.com/2b2d5e63-966d-4d0f-a0f6-d07197dd74a2",
      knownAuthorities: ["2b2d5e63-966d-4d0f-a0f6-d07197dd74a2.ciamlogin.com"]
    },
  },
  apiConfig: {
    scopes: ["openid", "profile", "email", 'api://5dbeb463-5f71-490d-a3f7-253a911e6bf0/API.Access'],
    uri: '/api/',
  },
};
