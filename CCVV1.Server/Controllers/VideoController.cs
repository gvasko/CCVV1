using CCVV1.Server.Model;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CCVV1.Server.Controllers
{
    [Route("api/videos")]
    [ApiController]
    public class VideoController : ControllerBase
    {
        [HttpGet]
        public ActionResult<IEnumerable<VideoDetails>> GetVideos([FromQuery] int start = 0, [FromQuery] int n = 10)
        {
            VideoDetails[] videos = 
                [
                ];
            return Ok(videos);
        }

        [HttpGet("{eventId}/url")]
        public ActionResult<string> GetVideoUrl([FromRoute] string eventId)
        {
            switch (eventId)
            {
                default: return NotFound();
            }
        }

    }
}
