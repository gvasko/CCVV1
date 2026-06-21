using CCVV1.Server.Model;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CCVV1.Server.Controllers
{
    [Route("api/userinfo")]
    [ApiController]
    public class UserInfoController : ControllerBase
    {
        [HttpGet]
        public ActionResult<UserInfo> GetUserInfo()
        {
            var isAuthenticated = User.Identity?.IsAuthenticated ?? false;
            var canViewVideos = false;

            if (isAuthenticated)
            {
                canViewVideos = User.IsInRole("Video.Viewer");
            }    

            var userInfo = new UserInfo()
            {
                IsAuthenticated = isAuthenticated,
                CanViewVideos = canViewVideos
            };

            return Ok(userInfo);
        }
    }
}
