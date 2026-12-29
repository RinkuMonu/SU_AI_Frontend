"use client";

import { useState, useEffect } from 'react';
import { reviewsService } from '@/services/reviews.service';
import { Review } from '@/types/reviews';
import { Star, Sparkles, Send, Loader2, RefreshCw } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { VoiceInputButton } from '@/components/ui/VoiceInput';

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isGeneratingReviews, setIsGeneratingReviews] = useState(false);
  const [aiReplies, setAiReplies] = useState<Record<string, string>>({});
  const [generatingFor, setGeneratingFor] = useState<string | null>(null);

  const fetchReviews = async () => {
    try {
      const res = await reviewsService.getReviews();
      setReviews(res.data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleGenerateAiReviews = async () => {
    setIsGeneratingReviews(true);
    try {
      const res = await reviewsService.generateAiReviews();
      if (res.data && res.data.length > 0) {
        setReviews(res.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingReviews(false);
    }
  };

  const handleGenerateReply = async (reviewId: string) => {
    setGeneratingFor(reviewId);
    try {
      const review = reviews.find(r => (r._id === reviewId || (r as any).id === reviewId));
      const res = await reviewsService.generateReply(
        reviewId, 
        review?.reviewText || (review as any)?.review_text,
        review?.customerName || (review as any)?.customer_name,
        review?.rating
      );
      setAiReplies(prev => ({ ...prev, [reviewId]: res.data }));
    } catch (error) {
      console.error(error);
    } finally {
      setGeneratingFor(null);
    }
  };

  const handleSendReply = async (reviewId: string) => {
    const replyText = aiReplies[reviewId];
    if (!replyText) return;
    
    try {
      await reviewsService.sendReply(reviewId, replyText);
      setReviews(reviews.map(r => (r._id === reviewId || (r as any).id === reviewId) ? { ...r, status: 'Replied', reply: replyText } : r));
      const newReplies = { ...aiReplies };
      delete newReplies[reviewId];
      setAiReplies(newReplies);
    } catch (error) {
      console.error(error);
    }
  };

  const renderStars = (rating: number) => {
    return Array(5).fill(0).map((_, i) => (
      <Star key={i} className={`h-4 w-4 ${i < rating ? 'text-amber-500 fill-amber-500' : 'text-muted-foreground/30'}`} />
    ));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-2">
          <Star className="h-6 w-6 text-amber-500" />
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white">Google Reviews</h1>
            <p className="text-text-muted mt-1">Manage and respond to your customer reviews powered by AI.</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            onClick={handleGenerateAiReviews}
            disabled={isGeneratingReviews}
            className="bg-brand-gradient hover:opacity-90 text-white font-semibold shadow-md"
          >
            {isGeneratingReviews ? (
              <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Generating Reviews...</>
            ) : (
              <><Sparkles className="h-4 w-4 mr-2" /> Generate Reviews with AI</>
            )}
          </Button>

          <Button
            variant="outline"
            size="icon"
            onClick={fetchReviews}
            disabled={isLoading}
            className="border-border hover:bg-surface-elevated text-white"
            title="Refresh Reviews"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full skeleton-shimmer shrink-0" />
                  <div className="space-y-1.5">
                    <div className="h-4 w-36 rounded skeleton-shimmer" />
                    <div className="h-3 w-24 rounded skeleton-shimmer" />
                  </div>
                </div>
                <div className="h-6 w-24 rounded-full skeleton-shimmer" />
              </div>
              <div className="h-3.5 w-full rounded skeleton-shimmer" />
              <div className="h-3.5 w-4/5 rounded skeleton-shimmer" />
            </div>
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="text-center p-12 border border-border rounded-lg bg-surface-elevated text-text-muted shadow-lg space-y-4">
          <p>No reviews found yet.</p>
          <Button
            onClick={handleGenerateAiReviews}
            disabled={isGeneratingReviews}
            className="bg-brand-gradient text-white"
          >
            <Sparkles className="h-4 w-4 mr-2" /> Generate Initial Customer Reviews with AI
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {reviews.map(review => {
            const reviewId = review._id || (review as any).id;
            const customerName = review.customerName || (review as any).customer_name;
            const reviewText = review.reviewText || (review as any).review_text;
            const rating = review.rating || 5;

            return (
              <Card key={reviewId} className="overflow-hidden bg-surface border-border shadow-lg">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-bold text-lg text-white">{customerName}</h3>
                      <div className="flex gap-1 mt-1">
                        {renderStars(rating)}
                      </div>
                    </div>
                    <span className={`px-2.5 py-1 text-xs rounded-full font-medium ${review.status === 'Replied' ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'}`}>
                      {review.status}
                    </span>
                  </div>
                  <p className="text-text-muted leading-relaxed">{reviewText}</p>
                  
                  {review.status === 'Replied' ? (
                    <div className="mt-4 bg-brand-purple/10 p-4 rounded-lg border-l-4 border-brand-purple">
                      <p className="text-sm font-semibold mb-1 text-white">Your Reply (via AI):</p>
                      <p className="text-sm text-text-secondary">{review.reply}</p>
                    </div>
                  ) : (
                    <div className="mt-6 pt-4 border-t border-border space-y-4">
                      {aiReplies[reviewId] ? (
                        <div className="space-y-3 animate-in fade-in zoom-in-95">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-text-muted">Edit reply or speak your answer:</span>
                            <VoiceInputButton
                              onTranscript={(text) => setAiReplies(prev => ({ ...prev, [reviewId]: text }))}
                              currentValue={aiReplies[reviewId] || ''}
                              size="sm"
                              tooltip="Speak reply (English/Hindi)"
                            />
                          </div>
                          <div>
                            <textarea 
                              className="w-full min-h-[90px] p-3 border border-border rounded-md text-sm bg-surface-elevated text-white focus:ring-2 focus:ring-brand-purple outline-none resize-none"
                              value={aiReplies[reviewId]}
                              onChange={(e) => setAiReplies({...aiReplies, [reviewId]: e.target.value})}
                            />
                          </div>
                          <div className="flex gap-2 justify-end">
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => handleGenerateReply(reviewId)} 
                              disabled={generatingFor === reviewId}
                              className="border-border hover:bg-surface-elevated hover:text-white"
                            >
                              {generatingFor === reviewId ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : null}
                              Regenerate with AI
                            </Button>
                            <Button size="sm" onClick={() => handleSendReply(reviewId)} className="bg-brand-gradient hover:opacity-90 text-white">
                              <Send className="h-4 w-4 mr-2" /> Post Reply
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <Button 
                          variant="outline" 
                          onClick={() => handleGenerateReply(reviewId)}
                          disabled={generatingFor === reviewId}
                          className="border-border hover:bg-surface-elevated hover:text-white"
                        >
                          {generatingFor === reviewId ? (
                            <><Loader2 className="h-4 w-4 mr-2 animate-spin text-brand-purple" /> AI Generating Reply...</>
                          ) : (
                            <><Sparkles className="h-4 w-4 mr-2 text-brand-purple" /> Generate AI Reply</>
                          )}
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
