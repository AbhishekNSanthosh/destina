"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  setupRecaptcha,
  sendOTP,
  type ConfirmationResult,
} from "@/lib/firebase/client";
import toast from "react-hot-toast";
import { Phone, ArrowLeft } from "lucide-react";

export function PhoneOTPForm() {
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const confirmationRef = useRef<ConfirmationResult | null>(null);

  async function sendCode() {
    if (!phone || phone.length < 10) {
      toast.error("Enter a valid phone number");
      return;
    }
    setLoading(true);
    try {
      const formatted = phone.startsWith("+") ? phone : `+91${phone}`;
      const verifier = await setupRecaptcha("recaptcha-container");
      confirmationRef.current = await sendOTP(formatted, verifier);
      setStep("otp");
      toast.success("OTP sent!");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  }

  async function verifyCode() {
    if (!otp || otp.length !== 6) {
      toast.error("Enter the 6-digit OTP");
      return;
    }
    setLoading(true);
    try {
      await confirmationRef.current?.confirm(otp);
      toast.success("Phone verified!");
    } catch {
      toast.error("Invalid OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div id="recaptcha-container" />

      {step === "phone" ? (
        <>
          <Input
            label="Phone Number"
            type="tel"
            placeholder="+91 98765 43210"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
          <Button
            onClick={sendCode}
            loading={loading}
            className="w-full"
          >
            <Phone className="h-4 w-4" />
            Send OTP
          </Button>
        </>
      ) : (
        <>
          <p className="text-sm text-gray-500">
            OTP sent to <strong>{phone}</strong>
          </p>
          <Input
            label="Enter OTP"
            type="text"
            inputMode="numeric"
            maxLength={6}
            placeholder="123456"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            required
          />
          <Button onClick={verifyCode} loading={loading} className="w-full">
            Verify OTP
          </Button>
          <button
            onClick={() => setStep("phone")}
            className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Change number
          </button>
        </>
      )}
    </div>
  );
}
