"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase-browser";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import toast from "react-hot-toast";
import Link from "next/link";
import Image from "next/image";
import { sanitizeContent } from "@/lib/uploadImage";

interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  parent_comment_id: string | null;
  content: string;
  created_at: string;
  updated_at: string;
  author: {
    id: string;
    first_name: string;
    last_name: string;
    profile_picture_url: string | null;
  };
  replies?: Comment[];
}

interface CommentUser {
  id: string;
  first_name: string;
  last_name: string;
  profile_picture_url: string | null;
}

interface CommentSectionProps {
  postId: string;
  currentUser: CommentUser;
  userRole: string;
}

function addReplyToTree(comments: Comment[], parentId: string, reply: Comment): Comment[] {
  return comments.map((c) => {
    if (c.id === parentId) {
      return { ...c, replies: [...(c.replies || []), reply] };
    }
    if (c.replies && c.replies.length > 0) {
      return { ...c, replies: addReplyToTree(c.replies, parentId, reply) };
    }
    return c;
  });
}

function removeFromTree(comments: Comment[], id: string): Comment[] {
  return comments
    .filter((c) => c.id !== id)
    .map((c) =>
      c.replies && c.replies.length > 0 ? { ...c, replies: removeFromTree(c.replies, id) } : c
    );
}

export default function CommentSection({ postId, currentUser, userRole }: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const supabase = createClient();
  const router = useRouter();

  const fetchComments = useCallback(async () => {
    const { data } = await supabase
      .from("comments")
      .select("*, author:profiles!comments_user_id_fkey(*)")
      .eq("post_id", postId)
      .is("deleted_at", null)
      .order("created_at", { ascending: true });

    if (data) {
      const rows = data as Comment[];
      const commentMap = new Map<string, Comment>();
      const rootComments: Comment[] = [];

      rows.forEach((c) => {
        commentMap.set(c.id, { ...c, replies: [] });
      });

      rows.forEach((c) => {
        const comment = commentMap.get(c.id)!;
        if (c.parent_comment_id && commentMap.has(c.parent_comment_id)) {
          commentMap.get(c.parent_comment_id)!.replies!.push(comment);
        } else {
          rootComments.push(comment);
        }
      });

      setComments(rootComments);
    }
    setLoading(false);
  }, [postId, supabase]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const handleOptimisticAdd = useCallback((parentId: string | null, comment: Comment) => {
    if (parentId === null) {
      setComments((prev) => [...prev, comment]);
    } else {
      setComments((prev) => addReplyToTree(prev, parentId, comment));
    }
  }, []);

  const handleOptimisticRemove = useCallback((id: string) => {
    setComments((prev) => removeFromTree(prev, id));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = newComment.trim();
    if (!content) return;

    const tempId = crypto.randomUUID();
    const optimisticComment: Comment = {
      id: tempId,
      post_id: postId,
      user_id: currentUser.id,
      parent_comment_id: null,
      content,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      author: { ...currentUser },
      replies: [],
    };

    handleOptimisticAdd(null, optimisticComment);
    setNewComment("");

    const { error } = await supabase.from("comments").insert({
      id: tempId,
      post_id: postId,
      user_id: currentUser.id,
      content,
    });

    if (error) {
      handleOptimisticRemove(tempId);
      setNewComment(content);
      toast.error("Failed to post comment");
    } else {
      router.refresh();
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
      <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-6">Comments</h2>

      {/* New Comment Form */}
      <form onSubmit={handleSubmit} className="mb-8">
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Write a comment..."
          className="input-field min-h-[100px] resize-y mb-3"
          maxLength={5000}
        />
        <div className="flex justify-end">
          <button type="submit" disabled={!newComment.trim()} className="btn-primary text-sm">
            Post Comment
          </button>
        </div>
      </form>

      {/* Comments List */}
      {loading ? (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">Loading comments...</div>
      ) : comments.length === 0 ? (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">No comments yet. Be the first to comment!</div>
      ) : (
        <div className="space-y-1">
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              postId={postId}
              currentUser={currentUser}
              userRole={userRole}
              onRefresh={fetchComments}
              onOptimisticAdd={handleOptimisticAdd}
              onOptimisticRemove={handleOptimisticRemove}
              depth={0}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface CommentItemProps {
  comment: Comment;
  postId: string;
  currentUser: CommentUser;
  userRole: string;
  onRefresh: () => void;
  onOptimisticAdd: (parentId: string | null, comment: Comment) => void;
  onOptimisticRemove: (id: string) => void;
  depth: number;
}

function CommentItem({
  comment,
  postId,
  currentUser,
  userRole,
  onRefresh,
  onOptimisticAdd,
  onOptimisticRemove,
  depth,
}: CommentItemProps) {
  const [replying, setReplying] = useState(false);
  const [editing, setEditing] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const [editContent, setEditContent] = useState(comment.content);
  const [submitting, setSubmitting] = useState(false);
  const [showReplies, setShowReplies] = useState(depth < 2);
  const supabase = createClient();
  const router = useRouter();

  const isAuthor = comment.user_id === currentUser.id;
  const isAdmin = userRole === "admin";
  const canEdit = isAuthor;
  const canDelete = isAuthor || isAdmin;
  const isEdited = comment.updated_at !== comment.created_at;

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = replyContent.trim();
    if (!content) return;

    const tempId = crypto.randomUUID();
    const optimisticReply: Comment = {
      id: tempId,
      post_id: postId,
      user_id: currentUser.id,
      parent_comment_id: comment.id,
      content,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      author: { ...currentUser },
      replies: [],
    };

    onOptimisticAdd(comment.id, optimisticReply);
    setReplyContent("");
    setReplying(false);

    const { error } = await supabase.from("comments").insert({
      id: tempId,
      post_id: postId,
      user_id: currentUser.id,
      parent_comment_id: comment.id,
      content,
    });

    if (error) {
      onOptimisticRemove(tempId);
      toast.error("Failed to reply");
    } else {
      router.refresh();
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editContent.trim()) return;
    setSubmitting(true);

    const { error } = await supabase
      .from("comments")
      .update({ content: editContent.trim(), updated_at: new Date().toISOString() })
      .eq("id", comment.id);

    if (error) {
      toast.error("Failed to update comment");
    } else {
      setEditing(false);
      toast.success("Comment updated!");
      onRefresh();
    }
    setSubmitting(false);
  };

  const handleDelete = async () => {
    if (!confirm("Delete this comment?")) return;

    const { data, error } = await supabase
      .from("comments")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", comment.id)
      .select("id");

    if (error || !data || data.length === 0) {
      toast.error("Failed to delete comment");
    } else {
      toast.success("Comment deleted");
      onRefresh();
      router.refresh();
    }
  };

  return (
    <div className={`${depth > 0 ? "ml-6 pl-4 border-l-2 border-gray-100 dark:border-gray-700" : ""}`}>
      <div className="py-4">
        {/* Comment Header */}
        <div className="flex items-center gap-2 mb-2">
          <Link href={`/profile/${comment.author?.id}`} className="flex items-center gap-2 group">
            <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xs font-semibold overflow-hidden relative">
              {comment.author?.profile_picture_url ? (
                <Image src={comment.author.profile_picture_url} alt={`${comment.author.first_name}'s avatar`} fill sizes="28px" className="object-cover" />
              ) : (
                <span>{comment.author?.first_name?.[0]?.toUpperCase()}</span>
              )}
            </div>
            <span className="text-sm font-medium text-gray-900 dark:text-gray-100 group-hover:text-blue-600">
              {comment.author?.first_name} {comment.author?.last_name}
            </span>
          </Link>
          <span className="text-xs text-gray-400 dark:text-gray-500">
            {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
          </span>
          {isEdited && <span className="text-xs text-gray-400 dark:text-gray-500">(edited)</span>}
        </div>

        {/* Comment Content */}
        {editing ? (
          <form onSubmit={handleEdit} className="mb-2">
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="input-field min-h-[80px] resize-y mb-2 text-sm"
              maxLength={5000}
            />
            <div className="flex gap-2">
              <button type="submit" disabled={submitting} className="btn-primary text-xs py-1 px-3">
                Save
              </button>
              <button type="button" onClick={() => setEditing(false)} className="btn-secondary text-xs py-1 px-3">
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap mb-2">{sanitizeContent(comment.content)}</p>
        )}

        {/* Comment Actions */}
        {!editing && (
          <div className="flex items-center gap-3">
            {depth < 10 && (
              <button
                onClick={() => setReplying(!replying)}
                className="text-xs text-gray-500 dark:text-gray-400 hover:text-blue-600 font-medium"
              >
                Reply
              </button>
            )}
            {canEdit && (
              <button
                onClick={() => { setEditing(true); setEditContent(comment.content); }}
                className="text-xs text-gray-500 dark:text-gray-400 hover:text-blue-600 font-medium"
              >
                Edit
              </button>
            )}
            {canDelete && (
              <button
                onClick={handleDelete}
                className="text-xs text-gray-500 dark:text-gray-400 hover:text-red-600 font-medium"
              >
                Delete
              </button>
            )}
          </div>
        )}

        {/* Reply Form */}
        {replying && (
          <form onSubmit={handleReply} className="mt-3">
            <textarea
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              placeholder="Write a reply..."
              className="input-field min-h-[80px] resize-y mb-2 text-sm"
              maxLength={5000}
              autoFocus
            />
            <div className="flex gap-2">
              <button type="submit" disabled={!replyContent.trim()} className="btn-primary text-xs py-1 px-3">
                Reply
              </button>
              <button type="button" onClick={() => setReplying(false)} className="btn-secondary text-xs py-1 px-3">
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Nested Replies */}
      {comment.replies && comment.replies.length > 0 && (
        <>
          {!showReplies && comment.replies.length > 0 ? (
            <button
              onClick={() => setShowReplies(true)}
              className="text-xs text-blue-600 hover:text-blue-700 font-medium ml-2 mb-2"
            >
              Show {comment.replies.length} repl{comment.replies.length === 1 ? "y" : "ies"}
            </button>
          ) : (
            comment.replies.map((reply) => (
              <CommentItem
                key={reply.id}
                comment={reply}
                postId={postId}
                currentUser={currentUser}
                userRole={userRole}
                onRefresh={onRefresh}
                onOptimisticAdd={onOptimisticAdd}
                onOptimisticRemove={onOptimisticRemove}
                depth={depth + 1}
              />
            ))
          )}
        </>
      )}
    </div>
  );
}
