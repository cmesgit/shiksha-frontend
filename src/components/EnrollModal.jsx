import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPortal } from "react-dom";
import ScribbleIcon from "./icons/ScribbleIcon";
import { useAuth } from "../contexts/AuthContext";
import {
  getCoursePublic,
  submitEnrollmentRequest,
  getMyEnrollmentRequests,
  getPaymentConfig,
  freeEnroll,
} from "../api/enrollments";
import { getMyEnrolledCourses } from "../api/coursesApi";
import { useToast } from "../contexts/ToastContext";
import { usePhoneGate, PhoneGateField } from "./PhoneGate";
import { APP_URL } from "../config/urls";
import "../css/EnrollModal.css";

const QR_IMG = "/upi-qr-placeholder.png";

const formatRupees = (paise) =>
  paise === null || paise === undefined
    ? ""
    : `₹${(paise / 100).toLocaleString("en-IN")}`;

const EnrollModal = ({ courseId, onClose, onEnrolled }) => {
  const { user, activeProfile } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();

  const [course, setCourse] = useState(null);
  const [loadingCourse, setLoadingCourse] = useState(true);
  const [fetchError, setFetchError] = useState("");

  // Active payment mode (free / manual_upi / razorpay). Defaults to free so the
  // UI never blocks on a slow/missing config call.
  const [payCfg, setPayCfg] = useState(null);

  // Manual-UPI form state
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [utr, setUtr] = useState("");
  const [paymentDate, setPaymentDate] = useState("");
  const [amount, setAmount] = useState("");
  const [receipt, setReceipt] = useState(null);
  const [agreePayment, setAgreePayment] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [existingStatus, setExistingStatus] = useState(null);

  // Free-enroll state
  const [enrolling, setEnrolling] = useState(false);
  const [enrollError, setEnrollError] = useState("");
  const [enrolledSub, setEnrolledSub] = useState(null);

  // Batch choice (Morning/Afternoon/Evening/Night etc) — only shown when the
  // course actually has batches configured. `course.batches` comes straight
  // from getCoursePublic(), see the effect below.
  const [selectedBatch, setSelectedBatch] = useState(null);

  // Just-in-time phone capture. On the free path we only reveal the ask once
  // someone actually commits by clicking Enroll, then resume for them.
  const phoneGate = usePhoneGate();
  const [askingPhone, setAskingPhone] = useState(false);

  // Stepped manual-UPI flow: 1 batch & details, 2 pay via UPI, 3 confirm payment.
  const [step, setStep] = useState(1);
  const [phoneInput, setPhoneInput] = useState("");

  const initialPath = useRef(location.pathname);

  useEffect(() => {
    if (location.pathname !== initialPath.current) onClose();
  }, [location.pathname]);

  useEffect(() => {
    const handleKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  useEffect(() => {
    setLoadingCourse(true);
    getCoursePublic(courseId)
      .then((data) => {
        setCourse(data);
        if (data.price) setAmount(String(data.price / 100));
      })
      .catch((err) => {
        setFetchError(
          err?.response?.status === 404
            ? "Course not found."
            : "Unable to load course details."
        );
      })
      .finally(() => setLoadingCourse(false));
  }, [courseId]);

  // Payment mode — decides whether we show one-tap free enroll, the UPI form,
  // or a gateway placeholder.
  useEffect(() => {
    let cancelled = false;
    getPaymentConfig()
      .then((cfg) => { if (!cancelled) setPayCfg(cfg); })
      .catch(() => { if (!cancelled) setPayCfg({ provider: "free", is_free: true, auto_activate: true }); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    // Checked against BOTH sources: the manual-UPI review queue
    // (EnrollmentRequest) and the learner's real active enrollments
    // (/courses/my/). A free-enroll never creates an EnrollmentRequest — it
    // writes an Enrollment/Subscription directly — so checking only the
    // request queue means a learner who free-enrolled and closed this modal
    // without clicking "Start Learning" sees the "Enroll free" screen again
    // next time, and clicking it again silently re-extends their
    // subscription's expiry with no indication anything already happened.
    Promise.all([getMyEnrollmentRequests(), getMyEnrolledCourses()])
      .then(([data, enrolled]) => {
        if (cancelled) return;
        if (enrolled.some((c) => c?.id === courseId)) {
          setExistingStatus("APPROVED");
          return;
        }
        const list = Array.isArray(data) ? data : data?.results || [];
        const match = list.find((r) => r?.course?.id === courseId);
        if (!match) return;
        if (match.status === "APPROVED") setExistingStatus("APPROVED");
        else if (match.status === "PENDING") setExistingStatus("PENDING");
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [user, courseId]);

  const isFreeMode = !!(payCfg && (payCfg.is_free || payCfg.auto_activate));
  const isRazorpay = payCfg?.provider === "razorpay";

  const hasBatches = Array.isArray(course?.batches) && course.batches.length > 0;
  const batchRequired = hasBatches && !selectedBatch;

  const batchPicker = hasBatches && (
    <div className="emx-block">
      <p className="emx-label">Choose your batch</p>
      <div className="emx-batches">
        {course.batches.map((b) => {
          const left = b.capacity ? Math.max(b.capacity - b.seats_taken, 0) : null;
          const sel = selectedBatch === b.id;
          return (
            <button
              type="button"
              key={b.id}
              className={`emx-batch${sel ? " is-sel" : ""}`}
              disabled={b.is_full}
              aria-pressed={sel}
              onClick={() => setSelectedBatch(b.id)}
            >
              <span className="emx-batch__top">
                <span className="emx-batch__name">{b.name}</span>
                <span className="emx-batch__dot" />
              </span>
              {b.is_full ? (
                <span className="emx-batch__seats is-full">Full</span>
              ) : left !== null ? (
                <span className={`emx-batch__seats${left <= 5 ? " is-low" : ""}`}>{left} seats left</span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );

  const handleFreeEnroll = async () => {
    setEnrollError("");
    setEnrolling(true);
    try {
      const data = await freeEnroll(courseId, selectedBatch, activeProfile?.id);
      setEnrolledSub(data?.subscription || null);
      onEnrolled?.(courseId);
      showToast({
        message: `You're enrolled in ${course?.title}!`,
        duration: 3500,
      });
    } catch (err) {
      setEnrollError(
        err?.response?.data?.detail ||
        "Could not complete your enrollment. Please try again."
      );
    } finally {
      setEnrolling(false);
    }
  };

  const profile = user?.profile || {};
  // Profile *completeness* no longer gates enrolment — detail is asked for at
  // the point it is needed, never as a wall in front of the product. A phone
  // number is the one detail this action genuinely needs, so it is asked for
  // here and nowhere else.
  const fullName = [profile.first_name, profile.last_name].filter(Boolean).join(" ");

  const canSubmit =
    phoneGate.hasPhone &&
    utr.trim() &&
    paymentDate &&
    amount &&
    receipt &&
    agreePayment &&
    agreeTerms &&
    !batchRequired &&
    !submitting;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");
    setSubmitting(true);

    const fd = new FormData();
    fd.append("course", courseId);
    if (selectedBatch) fd.append("batch", selectedBatch);
    fd.append("payment_method", paymentMethod);
    fd.append("utr_number", utr.trim());
    fd.append("payment_date", paymentDate);
    fd.append("amount_paid", String(Math.round(parseFloat(amount) * 100)));
    fd.append("receipt", receipt);
    if (activeProfile?.id) fd.append("active_profile_id", activeProfile.id);

    try {
      await submitEnrollmentRequest(fd);
      showToast({ message: `Enrolled in ${course.title}! We'll verify your payment within 24 hrs.`, duration: 4000 });
      setSubmitted(true);
    } catch (err) {
      const detail =
        err?.response?.data?.detail ||
        (typeof err?.response?.data === "object"
          ? Object.values(err.response.data).flat().join(" ")
          : null) ||
        "Something went wrong. Please try again.";
      setSubmitError(detail);
    } finally {
      setSubmitting(false);
    }
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  const batchName =
    (hasBatches && course.batches.find((b) => b.id === selectedBatch)?.name) || "—";
  const total = formatRupees(course?.price);
  const subjectCount = Array.isArray(course?.subjects) ? course.subjects.length : null;
  const streamLine = [course?.board?.name || course?.board, course?.stream, subjectCount ? `${subjectCount} subjects` : null]
    .filter((x) => typeof x === "string" && x)
    .join(" · ");

  const statusKind = (() => {
    if (loadingCourse || payCfg === null || fetchError) return "other";
    if (existingStatus === "APPROVED" || submitted || enrolledSub) return "status";
    if (existingStatus === "PENDING" && !isFreeMode) return "status";
    if (isRazorpay && !isFreeMode) return "status";
    return "flow";
  })();
  const inFlow = statusKind === "flow";
  const showStepper = inFlow && !isFreeMode;

  const eyebrow = isFreeMode ? "Free access" : `Step ${step} of 3`;
  const headerTitle = course ? `Enroll in ${course.title}` : "Course Enrollment";
  const headerSubtitle = loadingCourse
    ? "Fetching course details…"
    : fetchError
    ? "Something went wrong"
    : existingStatus === "APPROVED"
    ? "You are already enrolled in this course"
    : existingStatus === "PENDING" && !isFreeMode
    ? "Your enrollment is being reviewed"
    : submitted
    ? "Your request has been received"
    : enrolledSub
    ? "You're all set"
    : isFreeMode
    ? "Free access — no payment needed right now"
    : isRazorpay
    ? "Secure online payment"
    : "Pay via UPI · Upload receipt · Get approved within 24 hrs";

  const STEPS = ["Batch & details", "Pay via UPI", "Confirm payment"];

  // Step 1 gating: batch first, then phone, then go.
  const phoneOk = phoneGate.hasPhone || /^[6-9]\d{9}$/.test(phoneInput);
  const step1Label = batchRequired
    ? "Choose a batch to continue"
    : !phoneGate.hasPhone && !phoneInput
    ? "Add your phone number"
    : "Continue to payment";
  const step1Disabled = batchRequired || !phoneOk || phoneGate.saving;

  const goStep2 = async () => {
    if (!phoneGate.hasPhone) {
      const ok = await phoneGate.save(phoneInput);
      if (!ok) return;
    }
    setStep(2);
  };

  const renderStatus = ({ icon, tone = "success", title, children, actions }) => (
    <div className="emx-done">
      <span className={`emx-done__ring emx-done__ring--${tone}`}>
        <span className="emx-done__core">{icon}</span>
      </span>
      <h3 className="emx-done__title">{title}</h3>
      <div className="emx-done__msg">{children}</div>
      <div className="emx-done__actions">{actions}</div>
    </div>
  );

  const goDash = () => { window.location.href = APP_URL; };
  const checkIcon = <ScribbleIcon name="check" size={22} />;
  const closeBtn = (label = "Close") => (
    <button type="button" className="emx-btn emx-btn--ghost" onClick={onClose}>{label}</button>
  );

  const mainArea = (() => {
    if (loadingCourse || payCfg === null) {
      return (
        <div className="emx-done">
          <div className="em-spinner" />
          <p className="emx-done__msg">Loading course details…</p>
        </div>
      );
    }
    if (fetchError) {
      return renderStatus({ tone: "error", icon: <span>✕</span>, title: "Something went wrong", children: fetchError, actions: closeBtn() });
    }
    if (existingStatus === "APPROVED") {
      return renderStatus({
        icon: checkIcon,
        title: "Already enrolled",
        children: <>You&apos;re already enrolled in <strong>{course.title}</strong>. Head to your dashboard to start learning.</>,
        actions: (<><button type="button" className="emx-btn emx-btn--solid" onClick={goDash}>Go to Dashboard</button>{closeBtn()}</>),
      });
    }
    if (existingStatus === "PENDING" && !isFreeMode) {
      return renderStatus({
        tone: "pending",
        icon: <ScribbleIcon name="clock" size={22} />,
        title: "Pending approval",
        children: <>Your enrollment request for <strong>{course.title}</strong> is under review. Our team will verify your payment within 24 hours.</>,
        actions: closeBtn("Got it"),
      });
    }
    if (submitted) {
      return renderStatus({
        icon: checkIcon,
        title: "Request submitted!",
        children: <>We&apos;ve received your enrollment request for <strong>{course.title}</strong>. Our team will approve your enrollment within 24 hours. You&apos;ll get an email confirmation once approved.</>,
        actions: (<><button type="button" className="emx-btn emx-btn--solid" onClick={goDash}>Go to Dashboard</button>{closeBtn()}</>),
      });
    }
    if (enrolledSub) {
      return renderStatus({
        icon: checkIcon,
        title: "You're enrolled!",
        children: <>You now have full access to <strong>{course.title}</strong>. Jump into your dashboard to start learning.</>,
        actions: (<><button type="button" className="emx-btn emx-btn--solid" onClick={goDash}>Start Learning</button>{closeBtn()}</>),
      });
    }
    if (isRazorpay && !isFreeMode) {
      return renderStatus({
        tone: "pending",
        icon: <span>₹</span>,
        title: "Online payment coming soon",
        children: <>Card / UPI gateway checkout for <strong>{course.title}</strong> isn&apos;t available yet. Please check back shortly.</>,
        actions: closeBtn(),
      });
    }

    // ── FREE MODE ──
    if (isFreeMode) {
      return (
        <>
          <div className="emx-callout">
            <span className="emx-callout__ico"><ScribbleIcon name="award" size={22} /></span>
            <div>
              <b>Full access is free right now</b>
              <span>No payment needed.{course.price ? <> <s>{total}</s> <strong>Free</strong></> : null}</span>
            </div>
          </div>
          {batchPicker}
          {askingPhone && !phoneGate.hasPhone && (
            <PhoneGateField
              gate={phoneGate}
              why="One last thing — we need a phone number so we can reach you about this course."
              cta="Save & enroll"
              onSaved={handleFreeEnroll}
            />
          )}
          {enrollError && <div className="emx-alert">{enrollError}</div>}
          <div className="emx-actions emx-actions--end">
            <button
              type="button"
              className="emx-btn emx-btn--solid"
              onClick={phoneGate.hasPhone ? handleFreeEnroll : () => setAskingPhone(true)}
              disabled={enrolling || batchRequired || (askingPhone && !phoneGate.hasPhone)}
            >
              {enrolling ? (<><span className="em-btn-spinner" /> Enrolling…</>)
                : batchRequired ? "Choose a batch to continue" : "Enroll free"}
            </button>
          </div>
        </>
      );
    }

    // ── MANUAL UPI ──
    if (step === 1) {
      return (
        <>
          {batchPicker}
          {!phoneGate.hasPhone && (
            <div className="emx-block">
              <label className="emx-label" htmlFor="emx-phone">Phone number</label>
              <p className="emx-hint">We need a phone number so we can reach you about this enrollment and your payment.</p>
              <div className="emx-phone">
                <span>+91</span>
                <input
                  id="emx-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  autoComplete="tel"
                  placeholder="10-digit mobile number"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value.replace(/\D/g, ""))}
                />
              </div>
              {phoneGate.error && <p className="emx-error" role="alert">{phoneGate.error}</p>}
            </div>
          )}
          <div className="emx-actions emx-actions--end">
            <button type="button" className="emx-btn emx-btn--solid" onClick={goStep2} disabled={step1Disabled}>
              {phoneGate.saving ? "Saving…" : step1Label}
              {!step1Disabled && <ScribbleIcon name="arrow-right" size={16} />}
            </button>
          </div>
        </>
      );
    }

    if (step === 2) {
      return (
        <>
          <div className="emx-pay">
            <div className="emx-qr"><img src={QR_IMG} alt="UPI QR code" /></div>
            <div className="emx-pay__side">
              <div>
                <p className="emx-eyebrow">Amount to pay</p>
                <p className="emx-amount">{total}</p>
              </div>
              <ol className="emx-hints">
                <li><b>1</b>Scan the QR with any UPI app</li>
                <li><b>2</b>Pay the exact amount shown</li>
                <li><b>3</b>Save the receipt screenshot and the UTR number</li>
              </ol>
            </div>
          </div>
          <div className="emx-actions">
            <button type="button" className="emx-btn emx-btn--ghost" onClick={() => setStep(1)}>
              <ScribbleIcon name="arrow-left" size={15} />Back
            </button>
            <button type="button" className="emx-btn emx-btn--solid" onClick={() => setStep(3)}>
              I&apos;ve paid, continue <ScribbleIcon name="arrow-right" size={16} />
            </button>
          </div>
        </>
      );
    }

    return (
      <form className="emx-form" onSubmit={handleSubmit}>
        <div className="emx-grid">
          <label className="emx-field">
            <span>Payment method</span>
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
              <option value="UPI">UPI</option>
              <option value="BANK">Bank Transfer</option>
            </select>
          </label>
          <label className="emx-field">
            <span>Amount paid (₹)</span>
            <input type="number" min="0" step="1" value={amount} onChange={(e) => setAmount(e.target.value)} required />
          </label>
          <label className="emx-field emx-field--full">
            <span>UTR / Transaction ID</span>
            <input type="text" placeholder="e.g. 420123456789" value={utr} onChange={(e) => setUtr(e.target.value)} required />
          </label>
          <label className="emx-field">
            <span>Payment date</span>
            <input type="date" value={paymentDate} max={new Date().toISOString().split("T")[0]} onChange={(e) => setPaymentDate(e.target.value)} required />
          </label>
          <div className="emx-field emx-field--full">
            <span>Payment receipt (image)</span>
            <label className={`emx-drop${receipt ? " has-file" : ""}`}>
              <input type="file" accept="image/*" onChange={(e) => setReceipt(e.target.files?.[0] || null)} required />
              <span className="emx-drop__ico"><ScribbleIcon name="download" size={20} /></span>
              <span className="emx-drop__t">
                <b>{receipt ? receipt.name : "Choose a file"}</b>
                <small>{receipt ? "Tap to change" : "Screenshot or photo of your payment receipt"}</small>
              </span>
            </label>
          </div>
        </div>
        <div className="emx-checks">
          <label><input type="checkbox" checked={agreePayment} onChange={(e) => setAgreePayment(e.target.checked)} />I confirm the payment details above are correct.</label>
          <label>
            <input type="checkbox" checked={agreeTerms} onChange={(e) => setAgreeTerms(e.target.checked)} />
            <span>I agree to the <Link to="/terms" target="_blank" className="emx-link">Terms &amp; Refund Policy</Link>.</span>
          </label>
        </div>
        {submitError && <div className="emx-alert">{submitError}</div>}
        <div className="emx-actions">
          <button type="button" className="emx-btn emx-btn--ghost" onClick={() => setStep(2)}>
            <ScribbleIcon name="arrow-left" size={15} />Back
          </button>
          <button type="submit" className="emx-btn emx-btn--solid" disabled={!canSubmit}>
            {submitting ? (<><span className="em-btn-spinner" /> Submitting…</>) : "Submit for approval"}
          </button>
        </div>
      </form>
    );
  })();

  const details = [
    ["Name", fullName || "—"],
    ["Email", user?.email || "—"],
    ["Phone", phoneGate.phone || (phoneOk ? phoneInput : "") || "—"],
    ["Class", [profile.current_class, profile.board].filter(Boolean).join(" · ") || "—"],
  ];

  return createPortal(
    <div className="emx-overlay" onClick={handleOverlayClick}>
      <div className="emx-modal" role="dialog" aria-modal="true" aria-label="Course Enrollment">
        <div className="emx-head">
          <div className="emx-head__row">
            <div className="emx-head__text">
              {inFlow && <span className="emx-pillbadge"><i />{eyebrow}</span>}
              <h2>{headerTitle}</h2>
              <p>{headerSubtitle}</p>
            </div>
            <button type="button" className="emx-close" onClick={onClose} aria-label="Close enrollment dialog">×</button>
          </div>
          {showStepper && (
            <ol className="emx-steps" aria-label="Enrollment steps">
              {STEPS.map((label, i) => {
                const n = i + 1;
                const state = n < step ? "done" : n === step ? "cur" : "todo";
                return (
                  <li key={label}>
                    <span className={`emx-steps__c is-${state}`}>{state === "done" ? "✓" : n}</span>
                    <span className={`emx-steps__l${state === "cur" ? " is-cur" : ""}`}>{label}</span>
                    {n < 3 && <span className={`emx-steps__line${n < step ? " is-done" : ""}`} />}
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        <div className="emx-body">
          <div className="emx-main">{mainArea}</div>
          {inFlow && (
            <aside className="emx-aside">
              <div className="emx-aside__blk">
                <span className="emx-eyebrow">Your order</span>
                <b>{course.title}</b>
                {streamLine && <small>{streamLine}</small>}
              </div>
              <div className="emx-sum">
                <div><span>Plan</span><b>12-month subscription</b></div>
                <div><span>Batch</span><b>{batchName}</b></div>
                <div className="emx-sum__total"><span>Total</span><b>{isFreeMode ? "Free" : total}</b></div>
              </div>
              <div className="emx-aside__blk">
                <span className="emx-eyebrow">Your details</span>
                {details.map(([k, v]) => (
                  <div className="emx-kv" key={k}><span>{k}</span><b>{v}</b></div>
                ))}
                <Link to="/form-fillup" className="emx-link" onClick={onClose}>Edit profile →</Link>
              </div>
              {!isFreeMode && (
                <p className="emx-note"><ScribbleIcon name="clock" size={16} />Our team verifies UPI payments and approves enrollment within 24 hours.</p>
              )}
            </aside>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default EnrollModal;
