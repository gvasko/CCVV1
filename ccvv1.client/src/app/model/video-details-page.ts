import { VideoDetails } from "./video-details";

export interface VideoDetailsPage {
  videoDetailsList?: VideoDetails[],
  nextContinuationToken?: string
}
