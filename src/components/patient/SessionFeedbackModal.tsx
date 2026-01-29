import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Star, Send } from 'lucide-react';

interface SessionFeedbackModalProps {
  doctorName: string;
  hospitalName?: string;
  onSubmit: (feedback: { rating: number; review: string }) => void;
  onClose: () => void;
  isOpen: boolean;
}

const SessionFeedbackModal: React.FC<SessionFeedbackModalProps> = ({
  doctorName,
  hospitalName,
  onSubmit,
  onClose,
  isOpen,
}) => {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [review, setReview] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (rating === 0) {
      toast({
        title: 'Rating Required',
        description: 'Please select a rating before submitting',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    
    // Simulate submission delay
    setTimeout(() => {
      onSubmit({ rating, review });
      toast({
        title: 'Feedback Submitted',
        description: 'Thank you for your feedback!',
        variant: 'default',
      });
      setRating(0);
      setReview('');
      setIsSubmitting(false);
      onClose();
    }, 500);
  };

  const handleSkip = () => {
    toast({
      title: 'Feedback Skipped',
      description: 'You can provide feedback anytime from your records',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center p-4">
      <Card className="w-full max-w-md md:max-w-lg rounded-t-2xl md:rounded-2xl animate-in slide-in-from-bottom md:slide-in-from-center">
        <CardHeader className="space-y-2 bg-gradient-to-r from-success/10 to-accent/10">
          <CardTitle className="text-xl">How was your experience?</CardTitle>
          <p className="text-sm text-muted-foreground">
            Share your feedback about your consultation with <strong>Dr. {doctorName}</strong>
            {hospitalName && <span> at <strong>{hospitalName}</strong></span>}
          </p>
        </CardHeader>

        <CardContent className="space-y-6 pt-6">
          {/* Rating Section */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-foreground">
              How would you rate this consultation?
            </label>
            <div className="flex gap-3 justify-center">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="transition-transform hover:scale-110 focus:outline-none"
                >
                  <Star
                    className={`w-10 h-10 transition-colors ${
                      star <= (hoverRating || rating)
                        ? 'fill-warning text-warning'
                        : 'text-muted-foreground/30'
                    }`}
                  />
                </button>
              ))}
            </div>
            <div className="text-center">
              {(hoverRating || rating) > 0 && (
                <p className="text-xs text-muted-foreground">
                  {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][hoverRating || rating]}
                </p>
              )}
            </div>
          </div>

          {/* Review Section */}
          <div className="space-y-3">
            <label htmlFor="review" className="block text-sm font-semibold text-foreground">
              Your feedback (optional)
            </label>
            <Textarea
              id="review"
              placeholder="Share your experience, what went well, or any suggestions for improvement..."
              value={review}
              onChange={(e) => setReview(e.target.value)}
              className="min-h-[100px] resize-none text-sm"
            />
            <p className="text-xs text-muted-foreground text-right">
              {review.length}/500 characters
            </p>
          </div>

          {/* Info Box */}
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-3">
            <p className="text-xs text-foreground">
              💡 <strong>Your feedback helps us improve!</strong> It's used to maintain quality standards and help doctors provide better care.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={handleSkip}
              disabled={isSubmitting}
            >
              Skip for now
            </Button>
            <Button
              variant="gradient"
              className="flex-1 gap-2"
              onClick={handleSubmit}
              disabled={isSubmitting || rating === 0}
            >
              <Send className="w-4 h-4" />
              {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SessionFeedbackModal;
