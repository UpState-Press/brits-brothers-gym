import { Link } from 'react-router-dom';
import { getPublicSiteOrigin } from '../../config/siteConfig';
import { SEO } from '../components/SEO';
import { ToolGate } from '../components/ToolGate';

// Training plan page. The PDF is built from content/training-plan/plan.html by
// `npm run build:plan-pdf` and served from public/downloads. The download sits behind
// the shared one-time email gate (ToolGate), which also posts the lead to /api/plan-lead
// so UpState's training plan nurture can follow up.

const PLAN_PDF = '/downloads/brits-brothers-training-plan.pdf';

const bodyStyle = { fontFamily: "'Work Sans', sans-serif", fontWeight: 500 } as const;
const headingStyle = { fontFamily: "'poster-gothic-atf', sans-serif" } as const;
const eyebrowCls = 'block text-[#cc1e23] text-xs tracking-[0.3em] uppercase mb-3';

const INSIDE = [
  ['Three starting levels', 'Foundation, Build and Perform. Pick the one that fits each lift, and mix them if you need to.'],
  ['A four-week progression', 'When to add weight, when to hold it, and what to do when a session goes sideways.'],
  ['Effort you can judge', 'Reps in reserve, explained with a real set on the Cybex chest press.'],
  ['Push, Pull and Legs on our floor', 'Viking press, T-bar row, reverse hyper, Back Attack, monolift and sled work, set out by level.'],
  ['A warm-up and easy days', 'Three short holds before you lift, and a lighter day for when recovery lags.'],
];

export function TrainingPlanPage() {
  const canonicalUrl = `${getPublicSiteOrigin()}/training-plan`;

  return (
    <>
      <SEO
        title="Free Training Plan"
        description="Free Push, Pull and Legs training plan from Brit's Brothers Gym in Greenville, SC. Three levels, a four-week progression and workouts built around the equipment on our floor."
        keywords="free training plan, push pull legs plan, strength training plan Greenville, Brit's Brothers Gym"
        canonicalUrl={canonicalUrl}
      />

      <div className="bg-[#121214]">
        <header className="pt-40 pb-10 border-b border-[#2a2a2c]">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-[#cc1e23] text-sm tracking-[0.3em] uppercase mb-4" style={{ ...bodyStyle, fontWeight: 700 }}>
              Free Training Plan · Greenville, SC
            </p>
            <h1 className="text-[#fdfdff] text-4xl md:text-5xl lg:text-6xl leading-tight tracking-tight mb-6" style={headingStyle}>
              The Brits Brothers Training Plan
            </h1>
            <p className="text-[#a7a7ad] text-xl leading-relaxed" style={bodyStyle}>
              Push, Pull and Legs, built around the equipment on our floor. Twelve pages that tell you where to start,
              how hard to work and when to add weight.
            </p>
          </div>
        </header>

        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 grid lg:grid-cols-2 gap-10 lg:gap-14 items-start">
          <div>
            <span className={eyebrowCls} style={{ ...bodyStyle, fontWeight: 700 }}>What&apos;s inside</span>
            <ul className="space-y-5">
              {INSIDE.map(([title, text]) => (
                <li key={title} className="border-l-4 border-[#cc1e23] pl-4">
                  <h2 className="text-[#fdfdff] text-2xl tracking-wider mb-1" style={headingStyle}>
                    {title}
                  </h2>
                  <p className="text-[#a7a7ad] leading-relaxed" style={bodyStyle}>
                    {text}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <ToolGate
            source="training-plan"
            leadEndpoint="/api/plan-lead"
            heading="Get the Plan"
            description="Add your first name and email and the download opens right here."
            buttonLabel="Get the Plan"
          >
            <div className="bg-[#1c1c1e] p-6 md:p-8" style={bodyStyle}>
              <span className={eyebrowCls} style={{ fontWeight: 700 }}>Your plan is ready</span>
              <h2 className="text-[#fdfdff] text-2xl md:text-3xl tracking-wider mb-3" style={headingStyle}>
                Download the Training Plan
              </h2>
              <p className="text-[#a7a7ad] text-sm leading-relaxed mb-6">
                Pick your level first, then do the warm-up before your first Push day. The PDF works on your phone, so
                bring it to the gym.
              </p>
              <a
                href={PLAN_PDF}
                download="Brits Brothers Training Plan.pdf"
                className="block w-full text-center bg-[#cc1e23] hover:bg-[#a8181d] text-[#fdfdff] py-4 text-sm tracking-[0.2em] uppercase transition-colors"
                style={{ fontWeight: 700 }}
              >
                Download PDF
              </a>
              <a
                href={PLAN_PDF}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-center text-[#a7a7ad] hover:text-[#fdfdff] text-sm mt-4 underline underline-offset-4"
              >
                Or open it in your browser
              </a>
            </div>
          </ToolGate>
        </section>

        <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
          <div className="bg-[#1c1c1e] border border-[#2a2a2c] p-8 md:p-10 text-center">
            <span className={eyebrowCls} style={{ ...bodyStyle, fontWeight: 700 }}>Not sure where to start</span>
            <h2 className="text-[#fdfdff] text-3xl md:text-4xl tracking-wider mb-4" style={headingStyle}>
              Get Your Setup Checked
            </h2>
            <p className="text-[#a7a7ad] text-lg leading-relaxed mb-6" style={bodyStyle}>
              Bring the plan to a free evaluation. A trainer can help you pick your level, set up the stations you are
              unsure about and watch a set with you. No cost, no contract.
            </p>
            <Link
              to="/consultation"
              className="inline-block bg-[#cc1e23] hover:bg-[#a8181d] text-[#fdfdff] px-8 py-4 text-sm tracking-[0.2em] uppercase transition-colors"
              style={{ ...bodyStyle, fontWeight: 700 }}
            >
              Book Your Free Evaluation
            </Link>
          </div>
        </section>

        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <p className="text-[#5a5a61] text-xs leading-relaxed" style={bodyStyle}>
            This is a general training plan, not medical advice. Brit&apos;s Brothers Gym is not a medical provider. If you
            have an injury, a medical condition or a restriction, talk to your doctor and tell your trainer before you
            start. Members under 18 should work with a coach and a parent rather than a printed plan.
          </p>
        </div>
      </div>
    </>
  );
}
