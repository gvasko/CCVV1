namespace CCVV1.Server.Model
{
    public class VideoDetails
    {
        public string? EventId { get; set; }
        public DateTime StartDateTime { get; set; }
        public int Duration { get; set; }
        public string? CameraName { get; set; }
        public string[]? DetectedObjects { get; set; }
        public string[]? ZoneNames { get; set; }
        public string? ThumbnailUrl { get; set; }
        public string? PreviewUrl { get; set; }
    }
}
