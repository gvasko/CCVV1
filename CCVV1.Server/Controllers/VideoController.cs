using CCVV1.Server.Model;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CCVV1.Server.Controllers
{
    [Authorize]
    [Route("api/videos")]
    [ApiController]
    public class VideoController : ControllerBase
    {
        [HttpGet]
        public ActionResult<IEnumerable<VideoDetails>> GetVideos([FromQuery] int start = 0, [FromQuery] int n = 10)
        {
            Thread.Sleep(1000);
            {
                return Ok(new List<VideoDetails>());
            }

        }

        [HttpGet("{eventId}/url")]
        public ActionResult<string> GetVideoUrl([FromRoute] string eventId)
        {
            Thread.Sleep(1000);
            switch (eventId)
            {
                default: return NotFound();
            }
        }

    }
}
