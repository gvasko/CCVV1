using Azure;
using Azure.Identity;
using Azure.Storage.Blobs;
using Azure.Storage.Blobs.Models;
using Azure.Storage.Blobs.Specialized;
using Azure.Storage.Sas;
using CCVV1.Server.Model;
using Microsoft.ApplicationInsights;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Identity.Web;
using System.Security.Claims;

namespace CCVV1.Server.Controllers
{
    [Authorize]
    [Route("api/videos")]
    [ApiController]
    public class VideoController : ControllerBase
    {
        private readonly TelemetryClient _telemetryClient;
        private readonly BlobServiceClient _blobServiceClient;
        private readonly string? _containerName;
        public VideoController(IConfiguration config, TelemetryClient telemetryClient, BlobServiceClient blobServiceClient)
        {
            _telemetryClient = telemetryClient;
            _blobServiceClient = blobServiceClient;
            _containerName = config["AzureStorage:ContainerName"];
        }

        [Authorize(Policy = "VideoViewers")]
        [HttpGet]
        public async Task<ActionResult<VideoDetailsPage>> GetVideos(CancellationToken cancellationToken, [FromQuery] string? continuationToken = null, [FromQuery] int pageSize = 30)
        {
            var containerClient = _blobServiceClient.GetBlobContainerClient(_containerName);
            var userDelegationKey = await containerClient.GetParentBlobServiceClient().GetUserDelegationKeyAsync(
                    startsOn: DateTimeOffset.UtcNow, expiresOn: DateTimeOffset.UtcNow.AddHours(1), cancellationToken);
            var blobEnumerator = containerClient.GetBlobsAsync();
            var pageEnumerator = blobEnumerator.AsPages(continuationToken, pageSize).GetAsyncEnumerator();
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

                            var thumbnailBlobName = b.Name.Replace(".mp4", ".jpg");

                            var previewBlobName = b.Name.Replace(".mp4", ".gif");

                            return new VideoDetails
                            {
                                EventId = nameParts.Length > 1 ? nameParts[1] : b.Name,
                                CameraName = camera ?? "unknown",
                                StartDateTime = startDate,
                                Duration = (int)duration,
                                DetectedObjects = [objectType ?? "unknown"],
                                ZoneNames = zones != null ? zones.Split(" ") : ["unknown"],
                                ThumbnailUrl = GetBlobSasUrl(userDelegationKey, containerClient.GetBlobClient(thumbnailBlobName)),
                                PreviewUrl = GetBlobSasUrl(userDelegationKey, containerClient.GetBlobClient(previewBlobName))
                            };
                        }).ToList();
                    return Ok(new VideoDetailsPage
                        {
                            VideoDetailsList = files.ToArray(),
                            NextContinuationToken = currentPage.ContinuationToken
                        });
                }
                else
                {
                    return Ok(new VideoDetailsPage());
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

        private static string GetBlobSasUrl(UserDelegationKey userDelegationKey, BlobClient blobClient)
        {
            var sasBuilder = new BlobSasBuilder
            {
                BlobContainerName = blobClient.BlobContainerName,
                BlobName = blobClient.Name,
                Resource = "b",
                ExpiresOn = DateTimeOffset.UtcNow.AddMinutes(10)
            };

            sasBuilder.SetPermissions(BlobSasPermissions.Read);

            var blobUriBuilder = new BlobUriBuilder(blobClient.Uri)
            {
                Sas = sasBuilder.ToSasQueryParameters(userDelegationKey, blobClient.AccountName)
            };

            string userDelegationSasUrl = blobUriBuilder.ToUri().ToString();

            return userDelegationSasUrl;
        }

        [Authorize(Policy = "VideoViewers")]
        [HttpGet("{eventId}/url")]
        public async Task<ActionResult<string>> GetVideoUrlAsync([FromRoute] string eventId, CancellationToken cancellationToken)
        {
            _telemetryClient.TrackEvent("GetVideoUrl", new Dictionary<string, string>() {
                { "EventId", eventId },
                { "UserObjectId", User.GetObjectId() ?? "not-found" }
            });
            var containerClient = _blobServiceClient.GetBlobContainerClient(_containerName);
            var userDelegationKey = await containerClient.GetParentBlobServiceClient().GetUserDelegationKeyAsync(
                    startsOn: DateTimeOffset.UtcNow, expiresOn: DateTimeOffset.UtcNow.AddHours(1), cancellationToken);
            
            var blobOptions = new GetBlobsOptions
            {
                Prefix = $"detections/event_{eventId}"
            };
            var blobEnumerator = containerClient.GetBlobsAsync(blobOptions, cancellationToken);

            BlobItem? targetedBlob = null;
            await foreach (var blobItem in blobEnumerator)
            {
                if (blobItem.Name.EndsWith(".mp4", StringComparison.OrdinalIgnoreCase))
                {
                    targetedBlob = blobItem;
                    break;
                }
            }

            if (targetedBlob != null)
            {
                return Ok($"\"{GetBlobSasUrl(userDelegationKey, containerClient.GetBlobClient(targetedBlob.Name))}\"");
            }
            else
            {
                return BadRequest();
            }
    }
}
}
