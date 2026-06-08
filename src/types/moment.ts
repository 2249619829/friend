export type User = {
  id: string;
  name: string;
  avatar: string;
};

export type MomentComment = {
  id: string;
  author: string;
  authorId: string;
  content: string;
  createdAt: string;
};

export type Moment = {
  id: string;
  author: User;
  content: string;
  images: string[];
  createdAt: string;
  likes: string[];
  comments: MomentComment[];
};

export type NewMomentInput = {
  content: string;
  images: File[];
  visibility?: "FRIENDS" | "PRIVATE";
};
