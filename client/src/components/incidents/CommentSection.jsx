import React, { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import api from "../../services/api";
import { getSocket } from "../../sockets";
import { MessageSquare, Send, Trash2, Edit2, X, Check, Clock, Paperclip, Loader2 } from "lucide-react";

const CommentSection = ({ incidentId }) => {
  const currentUser = useSelector((state) => state.auth.user);
  
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [attachedFile, setAttachedFile] = useState(null);

  const commentsEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const scrollToBottom = () => {
    commentsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchComments = async () => {
    try {
      const res = await api.get(`/incidents/${incidentId}/comments`);
      if (res.data?.success) {
        setComments(res.data.data.comments || []);
      }
    } catch (err) {
      console.error("Error fetching comments:", err);
      setError("Failed to load comments.");
    }
  };

  useEffect(() => {
    if (incidentId) {
      fetchComments();
    }
  }, [incidentId]);

  useEffect(() => {
    scrollToBottom();
  }, [comments]);

  // Socket.IO updates integration
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handleCommentAdded = (data) => {
      if (data.incidentId === incidentId) {
        // Prevent duplicate appending if this client sent the comment
        setComments((prev) => {
          if (prev.some((c) => c._id === data.comment._id)) return prev;
          return [...prev, data.comment];
        });
      }
    };

    const handleCommentUpdated = (data) => {
      if (data.incidentId === incidentId) {
        setComments((prev) =>
          prev.map((c) => (c._id === data.comment._id ? data.comment : c))
        );
      }
    };

    const handleCommentDeleted = (data) => {
      if (data.incidentId === incidentId) {
        setComments((prev) => prev.filter((c) => c._id !== data.commentId));
      }
    };

    socket.on("comment:added", handleCommentAdded);
    socket.on("comment:updated", handleCommentUpdated);
    socket.on("comment:deleted", handleCommentDeleted);

    return () => {
      socket.off("comment:added", handleCommentAdded);
      socket.off("comment:updated", handleCommentUpdated);
      socket.off("comment:deleted", handleCommentDeleted);
    };
  }, [incidentId]);

  const handleTriggerFile = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    setError(null);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await api.post("/files/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });
      if (res.data?.success) {
        setAttachedFile(res.data.data);
      }
    } catch (err) {
      console.error("Error uploading comment file:", err);
      setError(err.response?.data?.message || "Failed to upload file attachment.");
    } finally {
      setUploading(false);
      // Reset input value to allow uploading same file again if deleted
      e.target.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if ((!newComment.trim() && !attachedFile) || submitting) return;

    setSubmitting(true);
    setError(null);

    let commentBody = newComment.trim();
    if (attachedFile) {
      const isImg = attachedFile.mimetype?.startsWith("image/");
      const assetUrl = attachedFile.url;
      if (isImg) {
        commentBody += `\n\n![${attachedFile.originalname}](${assetUrl})`;
      } else {
        commentBody += `\n\n[${attachedFile.originalname}](${assetUrl})`;
      }
    }

    try {
      const res = await api.post(`/incidents/${incidentId}/comments`, {
        comment: commentBody
      });
      if (res.data?.success) {
        setComments((prev) => [...prev, res.data.data.comment]);
        setNewComment("");
        setAttachedFile(null);
      }
    } catch (err) {
      console.error("Error adding comment:", err);
      setError(err.response?.data?.message || "Failed to post comment.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartEdit = (comment) => {
    setEditingId(comment._id);
    setEditingText(comment.comment);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingText("");
  };

  const handleUpdate = async (commentId) => {
    if (!editingText.trim() || submitting) return;

    setSubmitting(true);
    try {
      const res = await api.put(`/incidents/${incidentId}/comments/${commentId}`, {
        comment: editingText.trim()
      });
      if (res.data?.success) {
        setComments((prev) =>
          prev.map((c) => (c._id === commentId ? res.data.data.comment : c))
        );
        handleCancelEdit();
      }
    } catch (err) {
      console.error("Error updating comment:", err);
      setError(err.response?.data?.message || "Failed to update comment.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    if (!window.confirm("Are you sure you want to delete this comment?")) return;

    try {
      const res = await api.delete(`/incidents/${incidentId}/comments/${commentId}`);
      if (res.data?.success) {
        setComments((prev) => prev.filter((c) => c._id !== commentId));
      }
    } catch (err) {
      console.error("Error deleting comment:", err);
      setError(err.response?.data?.message || "Failed to delete comment.");
    }
  };

  const canModify = (comment) => {
    if (!currentUser) return false;
    const authorId = comment.user?._id || comment.user;
    return (
      authorId?.toString() === currentUser._id?.toString() ||
      ["Admin", "Manager"].includes(currentUser.role)
    );
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const renderCommentText = (text) => {
    if (!text) return null;

    const imgRegex = /!\[(.*?)\]\((.*?)\)/g;
    const linkRegex = /\[(.*?)\]\((.*?)\)/g;

    const images = [];
    let cleanText = text.replace(imgRegex, (m, alt, url) => {
      const apiHost = api.defaults.baseURL ? api.defaults.baseURL.replace("/api/v1", "") : "http://localhost:5000";
      const fullUrl = url.startsWith("http") ? url : `${apiHost}${url}`;
      images.push({ alt, url: fullUrl });
      return "";
    });

    const links = [];
    cleanText = cleanText.replace(linkRegex, (m, label, url) => {
      const apiHost = api.defaults.baseURL ? api.defaults.baseURL.replace("/api/v1", "") : "http://localhost:5000";
      const fullUrl = url.startsWith("http") ? url : `${apiHost}${url}`;
      links.push({ label, url: fullUrl });
      return "";
    });

    const finalCleanText = cleanText.trim();

    return (
      <div className="space-y-2">
        {finalCleanText && <p className="text-xs leading-relaxed whitespace-pre-wrap">{finalCleanText}</p>}
        {images.map((img, idx) => (
          <div key={idx} className="mt-2 rounded-xl overflow-hidden border border-border-custom max-w-xs shadow-md">
            <img src={img.url} alt={img.alt} className="w-full h-auto max-h-40 object-cover" />
          </div>
        ))}
        {links.map((link, idx) => (
          <a
            key={idx}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-black/10 dark:bg-black/35 border border-border-custom text-primary hover:text-primary-hover rounded-xl text-[10px] font-mono mt-1.5 transition-all duration-200"
          >
            <Paperclip className="h-3 w-3" />
            <span>{link.label}</span>
          </a>
        ))}
      </div>
    );
  };

  return (
    <div className="glass-panel rounded-2xl p-6 border border-white/5 flex flex-col h-[500px] shadow-2xl">
      <div className="flex items-center gap-2 mb-4 border-b border-white/5 pb-3 flex-shrink-0">
        <MessageSquare className="h-5 w-5 text-primary" />
        <h3 className="text-lg font-display font-semibold text-text-primary">Discussion</h3>
        <span className="text-xs px-2 py-0.5 bg-primary/10 border border-primary/20 text-primary rounded-full font-bold ml-auto">
          {comments.length}
        </span>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="mb-3 px-3 py-2 bg-danger/10 border border-danger/20 text-danger text-xs rounded-xl flex-shrink-0">
          {error}
        </div>
      )}

      {/* Messages Thread */}
      <div className="flex-1 overflow-y-auto pr-2 space-y-4 mb-4 select-text">
        {comments.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-text-secondary/60">
            <MessageSquare className="h-10 w-10 mb-2 opacity-40" />
            <p className="text-xs">No comments posted. Start the timeline triage conversation below.</p>
          </div>
        ) : (
          comments.map((comment) => {
            const author = comment.user || {};
            const isMe = author._id?.toString() === currentUser?._id?.toString();

            return (
              <div
                key={comment._id}
                className={`flex gap-3 max-w-[85%] text-left ${isMe ? "ml-auto flex-row-reverse" : "mr-auto"}`}
              >
                {/* User Initials Circle */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 border ${
                  isMe ? "bg-primary/15 border-primary/30 text-primary" : "bg-white/5 border-white/10 text-text-secondary"
                }`}>
                  {(author.name || "U")[0].toUpperCase()}
                </div>

                <div className="space-y-1">
                  {/* Name and Time Header */}
                  <div className={`flex items-center gap-2 text-[10px] text-text-secondary ${isMe ? "justify-end" : "justify-start"}`}>
                    <span className="font-semibold text-text-primary/90">{author.name || "Unknown"}</span>
                    <span>•</span>
                    <span className="flex items-center gap-0.5 font-mono text-text-secondary/80">
                      <Clock className="h-3 w-3" />
                      {formatTime(comment.createdAt)}
                    </span>
                  </div>

                  {/* Message Bubble */}
                  <div className={`rounded-2xl px-4 py-2.5 border relative group ${
                    isMe
                      ? "bg-primary/10 border-primary/20 text-text-primary rounded-tr-none shadow-[0_0_15px_rgba(37,99,255,0.05)]"
                      : "bg-surface border-white/5 text-text-secondary rounded-tl-none"
                  }`}>
                    {editingId === comment._id ? (
                      <div className="flex flex-col gap-2 min-w-[200px]">
                        <textarea
                          value={editingText}
                          onChange={(e) => setEditingText(e.target.value)}
                          className="w-full bg-surface border border-white/10 focus:border-primary/40 text-xs text-text-primary p-2 rounded-lg focus:outline-none resize-none"
                          rows="2"
                        />
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={handleCancelEdit}
                            className="p-1 hover:bg-white/5 text-text-secondary hover:text-text-primary rounded"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleUpdate(comment._id)}
                            className="p-1 bg-primary/20 hover:bg-primary/30 text-primary hover:text-primary-hover rounded"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        {renderCommentText(comment.comment)}
                        
                        {/* Action buttons (Shown on hover) */}
                        {canModify(comment) && (
                          <div className={`absolute top-1/2 -translate-y-1/2 hidden group-hover:flex items-center gap-1 bg-surface border border-white/10 rounded-lg p-1 shadow-xl z-10 ${
                            isMe ? "right-full mr-2" : "left-full ml-2"
                          }`}>
                            <button
                              onClick={() => handleStartEdit(comment)}
                              className="p-1 hover:bg-white/5 text-text-secondary hover:text-text-primary rounded cursor-pointer"
                              title="Edit comment"
                            >
                              <Edit2 className="h-3 w-3" />
                            </button>
                            <button
                              onClick={() => handleDelete(comment._id)}
                              className="p-1 hover:bg-danger/10 text-text-secondary hover:text-danger rounded cursor-pointer"
                              title="Delete comment"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={commentsEndRef} />
      </div>

      {/* Attachment Preview Row */}
      {attachedFile && (
        <div className="flex items-center gap-2 px-3 py-2 bg-primary/10 border border-primary/20 text-primary rounded-xl text-[10px] font-semibold mb-3 flex-shrink-0 animate-in fade-in duration-200">
          <Paperclip className="h-3.5 w-3.5" />
          <span className="truncate max-w-[150px]">{attachedFile.originalname}</span>
          <button
            type="button"
            onClick={() => setAttachedFile(null)}
            className="p-0.5 hover:bg-primary/20 rounded-full cursor-pointer text-primary ml-auto"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Input Message Area */}
      <form onSubmit={handleSubmit} className="flex gap-2 flex-shrink-0 items-center">
        {/* Hidden File Input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
        />

        {/* Trigger Button */}
        <button
          type="button"
          onClick={handleTriggerFile}
          disabled={uploading}
          className="p-2.5 bg-black/5 dark:bg-white/5 border border-border-custom text-text-secondary hover:text-text-primary hover:border-primary/30 rounded-xl transition-all cursor-pointer flex items-center justify-center disabled:opacity-50"
          title="Attach file"
        >
          {uploading ? (
            <Loader2 className="h-4.5 w-4.5 animate-spin text-primary" />
          ) : (
            <Paperclip className="h-4.5 w-4.5" />
          )}
        </button>

        <input
          type="text"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Type comment (Support attachment & markdown)..."
          className="flex-1 bg-surface border border-white/5 focus:border-primary/40 rounded-xl px-4 py-2.5 text-xs text-text-primary placeholder-text-secondary/40 focus:outline-none focus:ring-1 focus:ring-primary/25 backdrop-blur-md shadow-inner transition-all duration-300"
        />
        
        <button
          type="submit"
          disabled={(!newComment.trim() && !attachedFile) || submitting}
          className="p-2.5 bg-primary hover:bg-primary-hover text-white rounded-xl flex items-center justify-center transition-all duration-300 disabled:opacity-40 disabled:hover:bg-primary cursor-pointer shadow-[0_0_15px_rgba(37,99,255,0.25)] hover:shadow-[0_0_20px_rgba(37,99,255,0.4)]"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
};

export default CommentSection;
