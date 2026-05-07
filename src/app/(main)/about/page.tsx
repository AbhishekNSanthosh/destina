import { MapPin, Shield, CalendarCheck, Building2, FileText, Hash } from "lucide-react";

const LEGAL_DETAILS = [
  { label: "LLP Name", value: "BEOND INNOVATIONS LLP" },
  { label: "LLPIN", value: "ACV-3379" },
  { label: "Date of Incorporation", value: "12 February 2026" },
  { label: "PAN", value: "ABGFB4209H" },
  { label: "TAN", value: "TVDB03012C" },
  { label: "Registered Under", value: "Limited Liability Partnership Act, 2008" },
  { label: "Registered By", value: "Ministry of Corporate Affairs, Government of India" },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 py-24 px-[5vw] text-white">
        <div className="max-w-3xl">
          <p className="text-blue-300 text-sm font-semibold tracking-widest uppercase mb-3">
            About Us
          </p>
          <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight mb-5">
            Beond Innovations LLP
          </h1>
          <p className="text-blue-100 text-lg leading-relaxed max-w-2xl">
            A government-registered technology company building smarter travel
            experiences for India. Destina is our flagship platform — helping
            travellers discover, plan, and book across 500+ destinations.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16 px-[5vw]">
        <div className="max-w-4xl">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Our Mission</h2>
          <p className="text-gray-600 leading-relaxed text-base">
            At Beond Innovations, we believe travel should be effortless,
            inspiring, and accessible to every Indian. We build technology that
            connects curious travellers with authentic destinations — from iconic
            heritage sites to hidden local gems — across every state in India.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-12 max-w-4xl">
          {[
            {
              icon: MapPin,
              title: "500+ Destinations",
              desc: "Curated places, hotels, and restaurants across all 28 states.",
            },
            {
              icon: Shield,
              title: "Secure & Trusted",
              desc: "MCA-registered entity with enterprise-grade data security.",
            },
            {
              icon: CalendarCheck,
              title: "End-to-End Planning",
              desc: "From discovery to booking — everything in one platform.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm"
            >
              <div className="h-11 w-11 rounded-xl bg-blue-50 flex items-center justify-center mb-4">
                <item.icon className="h-5 w-5 text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{item.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Legal details */}
      <section className="py-16 px-[5vw] bg-white border-t border-gray-100">
        <div className="max-w-3xl">
          <div className="flex items-center gap-3 mb-8">
            <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <Building2 className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Legal Information</h2>
              <p className="text-sm text-gray-500">
                Officially incorporated under the MCA, Government of India
              </p>
            </div>
          </div>

          <div className="bg-gray-50 rounded-2xl border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <tbody>
                {LEGAL_DETAILS.map(({ label, value }, i) => (
                  <tr
                    key={label}
                    className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}
                  >
                    <td className="px-6 py-4 text-gray-500 font-medium w-52 align-top">
                      {label}
                    </td>
                    <td className="px-6 py-4 text-gray-800 font-semibold">
                      {value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Registered address */}
          <div className="mt-6 bg-blue-50 border border-blue-100 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-semibold text-blue-700">
                Registered Address
              </span>
            </div>
            <p className="text-gray-700 text-sm leading-relaxed">
              PB102, Carmel College of Engineering and Technology Punnapra,
              Ambalapuzha, Alappuzha – 688004, Kerala, India
            </p>
          </div>

          <div className="mt-4 flex items-start gap-2 text-xs text-gray-400">
            <FileText className="h-3.5 w-3.5 mt-0.5 shrink-0" />
            <p>
              This information is sourced from the Ministry of Corporate Affairs (MCA) and
              confirms the legal existence of the LLP as a separate entity, subject to
              compliance with applicable laws and approvals.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
