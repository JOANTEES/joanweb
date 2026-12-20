"use client";

import { useState } from "react";
import { X, Star, Heart, Send } from "lucide-react";

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (rating: number, comment: string, name: string) => Promise<void> | void;
  /** Show the "Your name" field (guests only; signed-in users use their account name). */
  askName?: boolean;
}

// The API rejects reviews with fewer than 3 characters of text.
const MIN_COMMENT = 3;

export default function ReviewModal({ isOpen, onClose, onSubmit, askName = false }: ReviewModalProps) {
  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [hoveredStar, setHoveredStar] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.preventDefault();
    e?.stopPropagation();
    
    if (rating === 0) {
      alert("Please select a rating before submitting.");
      return;
    }
    if (comment.trim().length < MIN_COMMENT) {
      alert("Please write a few words about your experience.");
      return;
    }
    
    setIsSubmitting(true);
    try {
      const result = onSubmit(rating, comment.trim(), name.trim());
      
      // Handle both Promise and void returns
      if (result instanceof Promise) {
        await result;
      }
      
      // Set success state first
      setIsSuccess(true);
      // Then set submitting to false so toast can show
      setIsSubmitting(false);
      // Wait 2 seconds then close modal
      setTimeout(() => {
        setRating(0);
        setComment("");
        setName("");
        setIsSuccess(false);
        onClose();
      }, 2000);
    } catch (error) {
      console.error("ReviewModal: Error submitting review:", error);
      setIsSubmitting(false);
      setIsSuccess(false);
      // Show an error message to the user
      alert(error instanceof Error ? error.message : "Failed to submit review. Please try again.");
    }
  };

  // Show toast notification on success (submission is complete)
  const showToast = isSuccess;

  const handleClose = () => {
    setRating(0);
    setComment("");
    setName("");
    setHoveredStar(0);
    setIsSuccess(false);
    onClose();
  };

  return (
    <>
      {/* Success Toast Pop-up - Always rendered when showing */}
      {showToast && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-[60] animate-slide-down pointer-events-none">
          <div className="bg-neutral-950 border border-yellow-400/40 text-white px-6 py-4 flex items-center space-x-3 min-w-[300px] max-w-md pointer-events-auto shadow-2xl">
            <div className="w-8 h-8 bg-yellow-400/20 border border-yellow-400/40 flex items-center justify-center flex-shrink-0">
              <svg className="w-5 h-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="font-semibold text-sm">Submitted Successfully!</p>
              <p className="text-xs text-neutral-400 mt-0.5">Your review has been submitted.</p>
            </div>
          </div>
        </div>
      )}

      {isOpen && (
      <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="relative bg-neutral-950 border border-white/10 w-full max-w-md mx-auto overflow-hidden shadow-2xl">
        <div className="absolute left-0 top-0 h-1 w-full bg-[linear-gradient(90deg,#006B3F_0%,#FCD116_50%,#CE1126_100%)]" />

        {/* Header */}
        <div className="relative p-6 pb-4 pt-7">
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 p-2 text-neutral-400 hover:text-yellow-400 border border-transparent hover:border-white/10 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="text-center">
            <div className="w-14 h-14 border border-yellow-400/40 bg-yellow-400/10 flex items-center justify-center mx-auto mb-4">
              <Heart className="w-7 h-7 text-yellow-400" />
            </div>
            <h2 className="font-[family-name:var(--font-display)] text-2xl text-white mb-2">
              How was your experience?
            </h2>
            <p className="text-neutral-400 text-sm">
              Your feedback helps us improve our service
            </p>
          </div>
        </div>

        {/* Success Message */}
        {isSuccess && (
          <div className="px-6 pb-4">
            <div className="border border-emerald-500/30 bg-emerald-500/10 p-4 text-center">
              <div className="w-12 h-12 border border-emerald-400/40 bg-emerald-500/10 flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-white mb-1">
                Review Submitted Successfully!
              </h3>
              <p className="text-sm text-neutral-400">
                Thank you for your feedback. It will help us improve our service.
              </p>
            </div>
          </div>
        )}

        {/* Rating Section */}
        {!isSuccess && (
        <div className="px-6 pb-6">
          <div className="text-center mb-6">
            <div className="flex justify-center space-x-1 mb-3">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredStar(star)}
                  onMouseLeave={() => setHoveredStar(0)}
                  className="transition-transform hover:scale-110 focus:outline-none"
                >
                  <Star
                    className={`w-8 h-8 ${
                      star <= (hoveredStar || rating)
                        ? "text-yellow-400 fill-current"
                        : "text-neutral-600"
                    } transition-colors duration-200`}
                  />
                </button>
              ))}
            </div>
            
            {rating > 0 && (
              <div className="text-sm text-yellow-400">
                {rating === 1 && "Poor"}
                {rating === 2 && "Fair"}
                {rating === 3 && "Good"}
                {rating === 4 && "Very Good"}
                {rating === 5 && "Excellent"}
              </div>
            )}
          </div>

          {askName && (
            <div className="mb-4">
              <label htmlFor="review-name" className="block text-xs uppercase tracking-widest text-neutral-400 mb-2">
                Your name (optional)
              </label>
              <input
                id="review-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ama K."
                maxLength={60}
                autoComplete="name"
                className="w-full px-4 py-3 bg-neutral-900 border border-white/15 text-white placeholder:text-neutral-500 focus:outline-none focus:border-yellow-400 transition-all"
              />
            </div>
          )}

          {/* Comment Section */}
          <div className="mb-6">
            <label htmlFor="review-comment" className="block text-xs uppercase tracking-widest text-neutral-400 mb-2">
              Your review
            </label>
            <textarea
              id="review-comment"
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="How did your sash look on the day?"
              className="w-full px-4 py-3 bg-neutral-900 border border-white/15 text-white placeholder:text-neutral-500 resize-none focus:outline-none focus:border-yellow-400 transition-all"
              rows={3}
              maxLength={500}
            />
            <div className="text-right text-xs text-neutral-500 mt-1">
              {comment.length}/500
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col space-y-3">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={rating === 0 || comment.trim().length < MIN_COMMENT || isSubmitting}
              className="w-full bg-yellow-400 hover:bg-yellow-300 disabled:bg-neutral-700 disabled:text-neutral-400 disabled:cursor-not-allowed text-black font-bold py-4 px-6 uppercase text-sm tracking-wide transition-colors flex items-center justify-center space-x-2"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  <span>Submit Review</span>
                </>
              )}
            </button>
            
            <button
              onClick={handleClose}
              className="w-full text-neutral-400 hover:text-white font-medium py-3 px-6 transition-colors"
            >
              Maybe later
            </button>
          </div>
        </div>
        )}
      </div>
    </div>
      )}
    </>
  );
}
