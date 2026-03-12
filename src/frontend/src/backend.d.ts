import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Post {
    id: PostId;
    likeCount: bigint;
    content: string;
    author: string;
    timestamp: bigint;
}
export type CommentId = bigint;
export interface Comment {
    id: CommentId;
    content: string;
    author: string;
    timestamp: bigint;
    postId: PostId;
}
export interface UserProfile {
    bio: string;
    displayName: string;
}
export type PostId = bigint;
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addComment(postId: PostId, content: string): Promise<CommentId>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createPost(content: string): Promise<PostId>;
    getAllPosts(): Promise<Array<Post>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCommentsForPost(postId: PostId): Promise<Array<Comment>>;
    getLikeCount(postId: PostId): Promise<bigint>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    likePost(postId: PostId): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    unlikePost(postId: PostId): Promise<void>;
}
