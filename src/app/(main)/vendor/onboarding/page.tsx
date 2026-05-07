"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Building2, MapPin, Phone, Mail, Globe, FileText,
  CheckCircle2, ArrowRight, Loader2, ChevronRight,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const Schema = z.object({
  businessName: z.string().min(2, "Business name required").max(200),
  businessType: z.enum(["hotel", "restaurant", "tour_operator", "other"], {
    required_error: "Select a business type",
  }),
  description: z.string().min(20, "At least 20 characters").max(2000),
  address: z.string().min(10, "Full address required").max(500),
  district: z.string().min(2, "District required").max(100),
  state: z.string().min(2, "State required").max(100),
  contactPhone: z.string().min(10, "Valid phone number required").max(20),
  contactEmail: z.string().email("Valid email required").max(200),
  website: z.string().url("Enter a valid URL").max(500).optional().or(z.literal("")),
});

type FormData = z.infer<typeof Schema>;

const BUSINESS_TYPES = [
  { value: "hotel", label: "Hotel / Resort", icon: "🏨" },
  { value: "restaurant", label: "Restaurant / Cafe", icon: "🍽️" },
  { value: "tour_operator", label: "Tour Operator", icon: "🗺️" },
  { value: "other", label: "Other Business", icon: "🏢" },
];

const STEPS = ["Business Details", "Contact Info", "Review & Submit"];

export default function VendorOnboardingPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const {
    register, handleSubmit, watch, trigger,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(Schema),
  });

  const selectedType = watch("businessType");

  const nextStep = async () => {
    const fields: (keyof FormData)[][] = [
      ["businessName", "businessType", "description"],
      ["address", "district", "state", "contactPhone", "contactEmail"],
    ];
    const valid = await trigger(fields[step]);
    if (valid) setStep((s) => s + 1);
  };

  const onSubmit = async (data: FormData) => {
    if (!user) {
      toast.error("Please log in first.");
      router.push("/login");
      return;
    }
    try {
      const res = await fetch("/api/vendor/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Submission failed");
      setSubmitted(true);
      toast.success("Application submitted successfully!");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Please log in to apply as a vendor.</p>
          <a href="/login" className="btn-primary">Log In</a>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="h-20 w-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="h-10 w-10 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Application Submitted!</h2>
          <p className="text-gray-600 mb-6">
            Our team will review your application within 2–3 business days. You&apos;ll receive an
            email once it&apos;s approved.
          </p>
          <a href="/dashboard" className="btn-primary inline-flex items-center gap-2">
            Go to Dashboard <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="h-14 w-14 rounded-2xl bg-primary-600 flex items-center justify-center mx-auto mb-4">
            <Building2 className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Become a Vendor</h1>
          <p className="text-gray-500">
            List your hotel, restaurant or tour service on Destina and reach thousands of travellers.
          </p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center justify-center gap-3 mb-8">
          {STEPS.map((label, i) => (
            <div key={i} className="flex items-center gap-2">
              <div
                className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                  i < step
                    ? "bg-green-500 text-white"
                    : i === step
                    ? "bg-primary-600 text-white"
                    : "bg-gray-200 text-gray-500"
                }`}
              >
                {i < step ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
              </div>
              <span className={`text-sm hidden sm:block ${i === step ? "font-semibold text-gray-900" : "text-gray-400"}`}>
                {label}
              </span>
              {i < STEPS.length - 1 && <ChevronRight className="h-4 w-4 text-gray-300" />}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 space-y-6">

            {/* ── Step 0: Business Details ── */}
            {step === 0 && (
              <>
                <h2 className="text-lg font-bold text-gray-900">Business Details</h2>

                {/* Business type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Business Type <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {BUSINESS_TYPES.map((bt) => (
                      <label
                        key={bt.value}
                        className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                          selectedType === bt.value
                            ? "border-primary-500 bg-primary-50"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        <input type="radio" value={bt.value} {...register("businessType")} className="sr-only" />
                        <span className="text-xl">{bt.icon}</span>
                        <span className="text-sm font-medium text-gray-800">{bt.label}</span>
                      </label>
                    ))}
                  </div>
                  {errors.businessType && <p className="text-red-500 text-xs mt-1">{errors.businessType.message}</p>}
                </div>

                {/* Business name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Business Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    {...register("businessName")}
                    className="input"
                    placeholder="e.g. Sunrise Beach Resort"
                  />
                  {errors.businessName && <p className="text-red-500 text-xs mt-1">{errors.businessName.message}</p>}
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    {...register("description")}
                    rows={4}
                    className="input resize-none"
                    placeholder="Describe your business, services offered, unique features…"
                  />
                  {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
                </div>
              </>
            )}

            {/* ── Step 1: Contact Info ── */}
            {step === 1 && (
              <>
                <h2 className="text-lg font-bold text-gray-900">Contact Information</h2>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Address <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    {...register("address")}
                    rows={3}
                    className="input resize-none"
                    placeholder="Street, area, landmark…"
                  />
                  {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address.message}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      District <span className="text-red-500">*</span>
                    </label>
                    <input {...register("district")} className="input" placeholder="e.g. Alappuzha" />
                    {errors.district && <p className="text-red-500 text-xs mt-1">{errors.district.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      State <span className="text-red-500">*</span>
                    </label>
                    <input {...register("state")} className="input" placeholder="e.g. Kerala" />
                    {errors.state && <p className="text-red-500 text-xs mt-1">{errors.state.message}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Contact Phone <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input {...register("contactPhone")} className="input pl-9" placeholder="+91 98765 43210" />
                    </div>
                    {errors.contactPhone && <p className="text-red-500 text-xs mt-1">{errors.contactPhone.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Business Email <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input {...register("contactEmail")} className="input pl-9" placeholder="hello@yourbusiness.com" />
                    </div>
                    {errors.contactEmail && <p className="text-red-500 text-xs mt-1">{errors.contactEmail.message}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Website (optional)
                  </label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input {...register("website")} className="input pl-9" placeholder="https://yourbusiness.com" />
                  </div>
                  {errors.website && <p className="text-red-500 text-xs mt-1">{errors.website.message}</p>}
                </div>
              </>
            )}

            {/* ── Step 2: Review ── */}
            {step === 2 && (
              <>
                <h2 className="text-lg font-bold text-gray-900">Review Your Application</h2>
                <div className="bg-gray-50 rounded-xl p-5 space-y-3 text-sm">
                  <div className="flex gap-3">
                    <Building2 className="h-4 w-4 text-gray-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium text-gray-900">{watch("businessName")}</p>
                      <p className="text-gray-500 capitalize">{watch("businessType")?.replace("_", " ")}</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <MapPin className="h-4 w-4 text-gray-400 mt-0.5 shrink-0" />
                    <p className="text-gray-600">{watch("district")}, {watch("state")}</p>
                  </div>
                  <div className="flex gap-3">
                    <Phone className="h-4 w-4 text-gray-400 mt-0.5 shrink-0" />
                    <p className="text-gray-600">{watch("contactPhone")}</p>
                  </div>
                  <div className="flex gap-3">
                    <Mail className="h-4 w-4 text-gray-400 mt-0.5 shrink-0" />
                    <p className="text-gray-600">{watch("contactEmail")}</p>
                  </div>
                  <div className="flex gap-3">
                    <FileText className="h-4 w-4 text-gray-400 mt-0.5 shrink-0" />
                    <p className="text-gray-600 line-clamp-3">{watch("description")}</p>
                  </div>
                </div>
                <p className="text-xs text-gray-400">
                  By submitting, you agree to Destina&apos;s vendor terms. Our team will review your
                  application and contact you via email within 2–3 business days.
                </p>
              </>
            )}
          </div>

          {/* Navigation */}
          <div className="flex justify-between mt-6">
            {step > 0 ? (
              <button type="button" onClick={() => setStep((s) => s - 1)} className="btn-outline">
                Back
              </button>
            ) : (
              <div />
            )}

            {step < STEPS.length - 1 ? (
              <button type="button" onClick={nextStep} className="btn-primary flex items-center gap-2">
                Continue <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button type="submit" disabled={isSubmitting} className="btn-primary flex items-center gap-2">
                {isSubmitting ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Submitting…</>
                ) : (
                  <><CheckCircle2 className="h-4 w-4" /> Submit Application</>
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
