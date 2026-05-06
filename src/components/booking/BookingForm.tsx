"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CreateBookingSchema, type CreateBookingInput } from "@/lib/validations/schemas";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/hooks/useAuth";
import toast from "react-hot-toast";
import { CalendarDays, Users, MessageSquare } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface BookingFormProps {
  placeId: string;
  placeName: string;
  entryFee: number | null;
}

export function BookingForm({ placeId, placeName, entryFee }: BookingFormProps) {
  const { user, getIdToken } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CreateBookingInput>({
    resolver: zodResolver(CreateBookingSchema),
    defaultValues: {
      placeId,
      guests: 1,
      checkIn: new Date().toISOString().slice(0, 10),
      checkOut: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    },
  });

  const guests = watch("guests") ?? 1;
  const fee = entryFee ?? 0;
  const total = fee * guests;

  async function onSubmit(data: CreateBookingInput) {
    if (!user) {
      toast.error("Please sign in to make a booking");
      return;
    }
    setSubmitting(true);
    try {
      const token = await getIdToken();
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token ?? ""}`,
        },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Booking failed");
      toast.success("Booking confirmed!");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Booking failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (!user) {
    return (
      <div className="card p-6 text-center">
        <p className="text-gray-500 mb-4">Sign in to book this place</p>
        <a href="/login" className="btn-primary text-sm px-6 py-2.5 rounded-xl inline-flex">
          Sign in to Book
        </a>
      </div>
    );
  }

  return (
    <div className="card p-6">
      <h3 className="font-semibold text-gray-900 text-lg mb-1">Book Your Visit</h3>
      <p className="text-sm text-gray-500 mb-5">{placeName}</p>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <input type="hidden" {...register("placeId")} />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              <CalendarDays className="h-3.5 w-3.5 inline mr-1" />
              Check-in
            </label>
            <input
              type="date"
              className="input"
              {...register("checkIn")}
              min={new Date().toISOString().slice(0, 10)}
            />
            {errors.checkIn && (
              <p className="text-xs text-red-600 mt-1">{errors.checkIn.message}</p>
            )}
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              <CalendarDays className="h-3.5 w-3.5 inline mr-1" />
              Check-out
            </label>
            <input
              type="date"
              className="input"
              {...register("checkOut")}
              min={new Date().toISOString().slice(0, 10)}
            />
            {errors.checkOut && (
              <p className="text-xs text-red-600 mt-1">{errors.checkOut.message}</p>
            )}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 mb-1 block">
            <Users className="h-3.5 w-3.5 inline mr-1" />
            Guests
          </label>
          <input
            type="number"
            className="input"
            min={1}
            max={50}
            {...register("guests", { valueAsNumber: true })}
          />
          {errors.guests && (
            <p className="text-xs text-red-600 mt-1">{errors.guests.message}</p>
          )}
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 mb-1 block">
            <MessageSquare className="h-3.5 w-3.5 inline mr-1" />
            Special Requests
          </label>
          <textarea
            className="input resize-none h-20"
            placeholder="Any special requirements..."
            {...register("specialRequests")}
          />
        </div>

        {fee > 0 && (
          <div className="bg-gray-50 rounded-xl p-4 flex items-center justify-between text-sm">
            <span className="text-gray-500">
              {formatCurrency(fee)} × {guests} guests
            </span>
            <span className="font-bold text-gray-900 text-base">
              {formatCurrency(total)}
            </span>
          </div>
        )}

        <Button type="submit" loading={submitting} className="w-full">
          {fee > 0 ? `Book for ${formatCurrency(total)}` : "Book Free Entry"}
        </Button>
      </form>
    </div>
  );
}
