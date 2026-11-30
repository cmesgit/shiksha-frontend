import { Link } from 'react-router-dom';
import '../css/DownloadApp.css';
import Navbar from './Navbar';
import Footer from './Footer';
import ScribbleIcon from './icons/ScribbleIcon';
import { HeroDeco } from './hero/HeroLook';

/* The app is a real, working Android build but has not been submitted to the
   Play Store yet — there is no store listing to link to. Rather than wait on
   that, the APK itself is hosted directly (same Bunny storage zone the CMS
   already uses for public media) and this page is the one place that link
   lives, as a direct download and as a QR code for scanning on a phone.
   Update DOWNLOAD_URL here (and nowhere else) once a Play Store listing
   exists, and this page's copy/CTAs should move from "Download the APK" to
   "Get it on Google Play" at the same time. */
const DOWNLOAD_URL = 'https://shiksha-media.b-cdn.net/public-downloads/shikshacom-app-latest.apk';
const QR_IMG = '/app-download-qr.png';

/* Real screen captures taken while device-verifying the app (an A55, both
   accounts), not mockups — so this gallery only ever shows what the app
   actually looks like today. */
const SCREENSHOTS = [
  { src: '/app-screenshots/student-home.png', alt: "A student's Home screen, showing the week calendar and syllabus progress" },
  { src: '/app-screenshots/teacher-home.png', alt: "A teacher's Home screen, showing items to review and private session requests" },
  { src: '/app-screenshots/settings-profiles.png', alt: 'Settings, including managing more than one learner profile on one account' },
];

const STEPS = [
  {
    icon: 'download',
    title: 'Download the APK',
    description: 'Tap the button below, or scan the QR code with your phone’s camera.',
  },
  {
    icon: 'settings',
    title: 'Allow the install',
    description:
      'Android will warn that this is from outside the Play Store — that’s expected for a direct download. Tap "Install anyway" / "Allow from this source".',
  },
  {
    icon: 'check',
    title: 'Open and sign in',
    description: 'Use the same email and password you use on the website.',
  },
];

const DownloadApp = () => {
  return (
    <div className="dlapp-page hl-scope">
      <div className="dlapp-page-content">
        <Navbar />

        <header className="fh-hero dlapp-fh">
          <HeroDeco />
          <div className="fh-wrap">
            <div className="fh-body">
              <span className="fh-badge"><i />Android · direct download</span>
              <h1 className="fh-title">
                <span className="fh-lead">Shikshacom in your pocket.</span>
                <span className="fh-punch">Classes, quizzes and chats on the go.</span>
              </h1>
              <p className="fh-sub">
                Live classes, assignments, quizzes and expert sessions — the same
                account you already use on the website, now on your phone.
              </p>
              <div className="fh-cta-row">
                <a
                  className="fh-btn fh-btn-primary"
                  href={DOWNLOAD_URL}
                  download
                >
                  <ScribbleIcon name="download" size={17} />
                  Download for Android
                </a>
                <Link className="fh-btn fh-btn-ghost" to="/contact">
                  Ask us a question
                </Link>
              </div>
              <p className="dlapp-note">
                Not on the Play Store yet — this is a direct install. An iOS version
                is on the way.
              </p>
            </div>

            <div className="dlapp-qr-card">
              <img src={QR_IMG} alt="QR code that links to the Shikshacom app download" />
              <p>Scan to download</p>
              <a href={DOWNLOAD_URL} download className="dlapp-qr-link">
                or tap here on this device
              </a>
            </div>
          </div>
        </header>

        <div className="dlapp-container dlapp-shots-container">
          <div className="dlapp-head">
            <h2>See it in action</h2>
            <p>Real screens from the app — a student's Home, a teacher's Home, and account settings.</p>
          </div>

          <div className="dlapp-shots-grid">
            {SCREENSHOTS.map((shot) => (
              <div key={shot.src} className="dlapp-shot-frame">
                <img src={shot.src} alt={shot.alt} loading="lazy" />
              </div>
            ))}
          </div>
        </div>

        <div className="dlapp-container">
          <div className="dlapp-head">
            <h2>Installing it takes a minute</h2>
            <p>Three steps, since this isn’t coming from the Play Store yet.</p>
          </div>

          <div className="dlapp-steps-grid">
            {STEPS.map((step, index) => (
              <div key={step.title} className="dlapp-step-card">
                <span className="dlapp-step-num">{index + 1}</span>
                <span className="dlapp-step-icon"><ScribbleIcon name={step.icon} size={22} /></span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            ))}
          </div>
        </div>

        <Footer />
      </div>
    </div>
  );
};

export default DownloadApp;
