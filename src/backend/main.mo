import Map "mo:core/Map";
import Set "mo:core/Set";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type PostId = Nat;
  type CommentId = Nat;

  type Post = {
    id : PostId;
    author : Text;
    content : Text;
    timestamp : Int;
    likeCount : Nat;
  };

  module Post {
    public func compare(post1 : Post, post2 : Post) : Order.Order {
      Nat.compare(post1.id, post2.id);
    };
  };

  type Comment = {
    id : CommentId;
    postId : PostId;
    author : Text;
    content : Text;
    timestamp : Int;
  };

  module Comment {
    public func compare(comment1 : Comment, comment2 : Comment) : Order.Order {
      Nat.compare(comment1.id, comment2.id);
    };
  };

  type UserProfile = {
    displayName : Text;
    bio : Text;
  };

  type LikeSet = Set.Set<Principal>;

  let posts = Map.empty<PostId, Post>();
  let comments = Map.empty<CommentId, Comment>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  let postLikes = Map.empty<PostId, LikeSet>();

  var nextPostId = 1;
  var nextCommentId = 1;

  public shared ({ caller }) func createPost(content : Text) : async PostId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create posts");
    };

    let userProfile = switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("User profile not found") };
      case (?profile) { profile };
    };

    let postId = nextPostId;
    nextPostId += 1;

    let post : Post = {
      id = postId;
      author = userProfile.displayName;
      content;
      timestamp = Time.now();
      likeCount = 0;
    };
    posts.add(postId, post);

    let likes = Set.empty<Principal>();
    postLikes.add(postId, likes);

    postId;
  };

  public query ({ caller }) func getAllPosts() : async [Post] {
    posts.values().toArray().sort();
  };

  public shared ({ caller }) func likePost(postId : PostId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can like posts");
    };

    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?_) {
        let newLikes = switch (postLikes.get(postId)) {
          case (null) {
            let newSet = Set.empty<Principal>();
            newSet.add(caller);
            newSet;
          };
          case (?likes) {
            if (likes.contains(caller)) {
              Runtime.trap("Post already liked");
            };
            likes.add(caller);
            likes;
          };
        };
        postLikes.add(postId, newLikes);

        switch (posts.get(postId)) {
          case (null) { Runtime.trap("Post not found after like") };
          case (?post) {
            let updatedPost = { post with likeCount = newLikes.size() };
            posts.add(postId, updatedPost);
          };
        };
      };
    };
  };

  public shared ({ caller }) func unlikePost(postId : PostId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can unlike posts");
    };

    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?_) {
        switch (postLikes.get(postId)) {
          case (null) { Runtime.trap("No likes for this post") };
          case (?likes) {
            if (not likes.contains(caller)) {
              Runtime.trap("You have not liked this post");
            };
            likes.remove(caller);
            switch (posts.get(postId)) {
              case (null) { Runtime.trap("Post not found after unlike") };
              case (?post) {
                let updatedPost = { post with likeCount = likes.size() };
                posts.add(postId, updatedPost);
              };
            };
          };
        };
      };
    };
  };

  public query ({ caller }) func getLikeCount(postId : PostId) : async Nat {
    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?post) { post.likeCount };
    };
  };

  public shared ({ caller }) func addComment(postId : PostId, content : Text) : async CommentId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add comments");
    };

    let userProfile = switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("User profile not found") };
      case (?profile) { profile };
    };

    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?_) {
        let commentId = nextCommentId;
        nextCommentId += 1;

        let comment : Comment = {
          id = commentId;
          postId;
          author = userProfile.displayName;
          content;
          timestamp = Time.now();
        };
        comments.add(commentId, comment);

        commentId;
      };
    };
  };

  public query ({ caller }) func getCommentsForPost(postId : PostId) : async [Comment] {
    comments.values().toArray().sort();
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };
};
