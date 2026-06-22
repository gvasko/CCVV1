namespace CCVV1.Server.Model
{
    public class VideoDetailsPage
    {
        public VideoDetails[] VideoDetailsList { get; set; } = [];
        public string? NextContinuationToken { get; set; } = null;
    }
}
