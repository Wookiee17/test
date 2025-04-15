export interface LinkedInPostsResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: {
    posts: LinkedInPost[];
  };
}

export interface LinkedInPost {
  isBrandPartnership: boolean;
  text: string;
  totalReactionCount: number;
  likeCount: number;
  appreciationCount: number;
  empathyCount: number;
  InterestCount: number;
  praiseCount: number;
  commentsCount: number;
  repostsCount: number;
  postUrl: string;
  shareUrl: string;
  postedAt: string;
  postedDate: string;
  postedDateTimestamp: number;
  urn: string;
  author: LinkedInAuthor;
  company: LinkedInCompany;
  document: LinkedInDocument;
  celebration: LinkedInCelebration;
  poll: LinkedInPoll;
  article: {
    newsletter: LinkedInNewsletter;
  };
  entity: LinkedInEntity;
  mentions?: LinkedInMention[];
  companyMentions?: LinkedInCompanyMention[];
  image?: LinkedInImage[];
}

export interface LinkedInAuthor {
  id: number;
  firstName: string;
  lastName: string;
  headline: string;
  username: string;
  url: string;
  profilePictures: LinkedInImage[];
  urn: string;
}

export interface LinkedInImage {
  url: string;
  width: number;
  height: number;
}

export interface LinkedInMention {
  firstName: string;
  lastName: string;
  urn: string;
  publicIdentifier: string;
}

export interface LinkedInCompanyMention {
  id: number;
  name: string;
  publicIdentifier: string;
  url: string;
}

export interface LinkedInCompany {
  id: number;
  name: string;
  url: string;
  logo?: string;
  industry?: string;
  description?: string;
}

export interface LinkedInDocument {
  id: string;
  title: string;
  description?: string;
  url: string;
  type: string;
}

export interface LinkedInCelebration {
  type: string;
  text: string;
  image?: LinkedInImage;
}

export interface LinkedInPoll {
  question: string;
  options: string[];
  totalVotes: number;
  durationInDays: number;
  expiresAt: string;
}

export interface LinkedInNewsletter {
  id: string;
  name: string;
  description?: string;
  subscriberCount: number;
  url: string;
}

export interface LinkedInEntity {
  type: string;
  id: string;
  name?: string;
  url?: string;
}
