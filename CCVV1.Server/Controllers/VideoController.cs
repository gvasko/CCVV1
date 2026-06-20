using Azure;
using Azure.Identity;
using Azure.Storage.Blobs;
using Azure.Storage.Blobs.Models;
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
        private readonly BlobServiceClient _blobServiceClient;
        private readonly string? _containerName;
        public VideoController(IConfiguration config, BlobServiceClient blobServiceClient)
        {
            _blobServiceClient = blobServiceClient;
            _containerName = config["AzureStorage:ContainerName"];
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<VideoDetails>>> GetVideos([FromQuery] int start = 0, [FromQuery] int n = 10)
        {
            var containerClient = _blobServiceClient.GetBlobContainerClient(_containerName);
            var blobEnumerator = containerClient.GetBlobsAsync();
            var pageEnumerator = blobEnumerator.AsPages(null, 30).GetAsyncEnumerator();
            var dateFormat = "yyyy-MM-dd HH:mm:ss.ffffff 'UTC'";

            try
            {
                if (await pageEnumerator.MoveNextAsync())
                {
                    Page<BlobItem> currentPage = pageEnumerator.Current;

                    var files = currentPage.Values
                        .Where(b => b.Name.EndsWith(".mp4", StringComparison.OrdinalIgnoreCase))
                        .Select(b => {
                            var blobClient = containerClient.GetBlobClient(b.Name);

                            var nameParts = b.Name.Split("_");

                            var properties = blobClient.GetProperties();
                            var metadata = properties.Value.Metadata;

                            var startTime = GetMetadataValue(metadata, "StartTime");
                            if (startTime == null || !DateTime.TryParseExact(startTime, dateFormat, null, System.Globalization.DateTimeStyles.None, out DateTime startDate))
                            {
                                startDate = DateTime.Today;
                            }

                            var endTime = GetMetadataValue(metadata, "EndTime");
                            if (endTime == null || !DateTime.TryParseExact(endTime, dateFormat, null, System.Globalization.DateTimeStyles.None, out DateTime endDate))
                            {
                                endDate = DateTime.Today;
                            }

                            var duration = (endDate - startDate).Duration().TotalSeconds;

                            var camera = GetMetadataValue(metadata, "Camera");

                            var objectType = GetMetadataValue(metadata, "ObjectType");

                            var zones = GetMetadataValue(metadata, "Zones");

                            return new VideoDetails
                            {
                                EventId = nameParts.Length > 1 ? nameParts[1] : b.Name,
                                CameraName = camera ?? "unknown",
                                StartDateTime = startDate,
                                Duration = (int)duration,
                                DetectedObjects = [objectType ?? "unknown"],
                                ZoneNames = zones != null ? zones.Split(" ") : ["unknown"],
                                ThumbnailUrl = b.Name.Replace(".mp4", ".jpg"),
                                PreviewUrl = b.Name.Replace(".mp4", ".gif")
                            };
                        }).ToList();
                    return Ok(files);
                }
                else
                {
                    return Ok(new List<VideoDetails>());
                }
            }
            finally
            {
                await pageEnumerator.DisposeAsync();
            }

        }

        private static string? GetMetadataValue(IDictionary<string, string> metadata, string key)
        {
            var hasValue = metadata.TryGetValue(key, out string? value);
            return hasValue ? value : null;
        }

        [HttpGet("{eventId}/url")]
        public ActionResult<string> GetVideoUrl([FromRoute] string eventId)
        {
            return NotFound();
        }

    }
}
