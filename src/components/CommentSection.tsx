"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase-browser";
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

interface CommentSectionProps {
  postId: string;
  currentUserId: string;
  userRole: string;
}

export default function CommentSection({ postId, currentUserId, userRole }: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const supabase = createClient();

  const fetchComments = useCallback(async () => {
    const { data } = await supabase
      .from("comments")
      .select("*, author:profiles!comments_user_id_fkey(*)")
      .eq("post_id", postId)
      .is("deleted_at", null)
      .order("created_at", { ascending: true });

    if (data) {
      // Build nested tree
      const commentMap = new Map<string, Comment>();
      const rootComments: Comment[] = [];

      data.forEach((c: any) => {
        commentMap.set(c.id, { ...c, replies: [] });
      });

      data.forEach((c: any) => {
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmitting(true);

    const { error } = await supabase
      .from("comments")
      .insert({
        post_id: postId,
        user_id: currentUserId,
        content: newComment.trim(),
      });

    if (error) {
      toast.error("Failed to post comment");
    } else {
      setNewComment("");
      toast.success("Comment posted!");
      fetchComments();
    }
    setSubmitting(false);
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
          <button type="submit" disabled={submitting || !newComment.trim()} className="btn-primary text-sm">
            {submitting ? "Posting..." : "Post Comment"}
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
              currentUserId={currentUserId}
              userRole={userRole}
              onRefresh={fetchComments}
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
  currentUserId: string;
  userRole: string;
  onRefresh: () => void;
  depth: number;
}

function CommentItem({ comment, postId, currentUserId, userRole, onRefresh, depth }: CommentItemProps) {
  const [replying, setReplying] = useState(false);
  const [editing, setEditing] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const [editContent, setEditContent] = useState(comment.content);
  const [submitting, setSubmitting] = useState(false);
  const [showReplies, setShowReplies] = useState(depth < 2);
  const supabase = createClient();

  const isAuthor = comment.user_id === currentUserId;
  const isAdmin = userRole === "admin";
  const canEdit = isAuthor;
  const canDelete = isAuthor || isAdmin;
  const isEdited = comment.updated_at !== comment.created_at;

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyContent.trim()) return;
    setSubmitting(true);

    const { error } = await supabase
      .from("comments")
      .insert({
        post_id: postId,
        user_id: currentUserId,
        parent_comment_id: comment.id,
        content: replyContent.trim(),
      });

    if (error) {
      toast.error("Failed to reply");
    } else {
      setReplyContent("");
      setReplying(false);
      toast.success("Reply posted!");
      onRefresh();
    }
    setSubmitting(false);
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

    const { error } = await supabase
      .from("comments")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", comment.id);

    if (error) {
      toast.error("Failed to delete comment");
    } else {
      toast.success("Comment deleted");
      onRefresh();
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
              <button type="submit" disabled={submitting} className="btn-primary text-xs py-1 px-3">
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
                currentUserId={currentUserId}
                userRole={userRole}
                onRefresh={onRefresh}
                depth={depth + 1}
              />
            ))
          )}
        </>
      )}
    </div>
  );
}
