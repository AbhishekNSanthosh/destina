import Image from "next/image";
import { Star, CheckCircle2 } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { IReview } from "@/types";

interface ReviewCardProps {
  review: IReview;
}

export function ReviewCard({ review }: ReviewCardProps) {
  return (
    <div className="card p-5">
      <div className="flex items-start gap-4">
        {review.userPhoto ? (
          <Image
            src={review.userPhoto}
            alt={review.userName}
            width={40}
            height={40}
            className="rounded-full shrink-0"
          />
        ) : (
          <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center shrink-0">
            <span className="text-primary-600 font-semibold text-sm">
              {review.userName[0]?.toUpperCase()}
            </span>
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-gray-900">{review.userName}</span>
            {review.isVerified && (
              <span className="flex items-center gap-1 text-xs text-green-600">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Verified
              </span>
            )}
            <span className="text-xs text-gray-400 ml-auto">
              {formatDate(review.createdAt)}
            </span>
          </div>
          <div className="flex gap-0.5 mt-1 mb-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`h-4 w-4 ${
                  i < review.rating
                    ? "fill-amber-400 text-amber-400"
                    : "text-gray-200"
                }`}
              />
            ))}
          </div>
          <h4 className="font-medium text-gray-900 mb-1">{review.title}</h4>
          <p className="text-sm text-gray-600 leading-relaxed">{review.body}</p>
        </div>
      </div>
    </div>
  );
}
