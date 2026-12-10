import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { followRedirect, resolveRedirect } from '../utils/resolveRedirect';
import '../css/Courses.css';
import SubjectList from './SubjectList';
import EnrollModal from './EnrollModal';
import UnifiedCatalog from './courses/UnifiedCatalog';
import CoursesHero from './courses/CoursesHero';
import CoursesPromo, { CoursesFinalCta } from './courses/CoursesPromo';
import Faq from './home/Faq';
import { useAuth } from '../contexts/AuthContext';
import { useAuthModal } from '../contexts/AuthModalContext';
import { useProfileModal } from '../contexts/ProfileModalContext';
import { useToast } from '../contexts/ToastContext';
import { getPublicCourseDetail, getPublicCourseBySlug } from '../api/coursesApi';
import useEnrollmentStatus from '../hooks/useEnrollmentStatus';
import {
  usePublicBoards,
  useBoardClasses,
  ALL_BOARDS_KEY,
  COMPETITIVE_KEY,
} from '../hooks/usePublicCourses';
import { APP_URL } from '../config/urls';

const LAST_BOARD_KEY = 'shiksha.courses.lastBoard';

function loadLastBoard() {
  try {
    return localStorage.getItem(LAST_BOARD_KEY);
  } catch {
    return null;
  }
}

function saveLastBoard(slug) {
  try {
    localStorage.setItem(LAST_BOARD_KEY, slug);
  } catch {
    // private-mode / storage-full — remembering the board is a nicety, not required
  }
}

// Resolve a `?group=` / `state.selectedBoardGroup` value to a board slug.
//
// Hoisted and shared by BOTH deep-link effects below. They used to resolve
// groups differently: the mount effect understood `competitive`, while the
// already-on-this-page effect only did the board_type branch — so the same
// link worked on a fresh load and did nothing when clicked from another
// /courses surface.
//
// Three kinds of value, only one of which is a real board_type:
//   school       -> every academic course (the ALL_BOARDS sentinel)
//   competitive  -> the category group; these courses have NO board at all
//   central|state-> a genuine Board.board_type
function resolveGroupSlug(boards, group) {
  const g = (group || '').toLowerCase();
  if (!g) return null;
  if (g === 'school') return { slug: ALL_BOARDS_KEY };
  if (g === 'competitive') return { slug: COMPETITIVE_KEY };
  return (
    boards.find((b) => b.board_type === g.toUpperCase() && b.has_published_courses)
    || null
  );
}

// Course details by id, shared by every path that opens the detail view. A
// stream switch (Science/Commerce/Arts) reads from here, and SubjectList
// prefetches the siblings as soon as it knows them — so the switch swaps in
// place instead of blanking the page to "Loading course…". Failed fetches are
// evicted so a retry can succeed.
const detailCache = new Map();
function fetchCourseDetail(courseId) {
  if (!courseId) return Promise.resolve(null);
  const key = String(courseId);
  if (!detailCache.has(key)) {
    detailCache.set(key, getPublicCourseDetail(courseId).then((d) => {
      if (!d) detailCache.delete(key);
      return d;
    }));
  }
  return detailCache.get(key);
}

function toActiveCourse(detail) {
  return {
    title: detail.title,
    desc: detail.description,
    price: `₹${Math.round(detail.price / 100).toLocaleString('en-IN')}`,
    thumbnail: detail.thumbnail,
    promoVideoUrl: detail.promo_video_url,
    highlights: detail.details?.highlights,
    includes: detail.details?.includes,
    boardId: detail.board?.id || null,
    classLevel: detail.class_level ?? null,
    streamName: detail.stream_name || null,
    topics: (detail.subjects || []).map((s) => ({
      title: s.name,
      textbook: s.textbook,
      chapters: (s.chapters || []).map((c) => c.title),
    })),
  };
}

const Courses = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { slug: slugParam } = useParams();
  const { isAuthenticated, user } = useAuth();
  const { openAuth } = useAuthModal();
  const { openWithMessage } = useProfileModal();
  const { showToast } = useToast();

  // Deep-link intent reaches this page two ways: router `state` (homepage
  // cards, navbar links) or query params (?board=&group=&open=&q=). State is
  // invisible in the URL, so it does not survive a reload, a shared link, or
  // the login round-trip below — the query form is what makes those work. Both
  // are read here, with state winning when present.
  const deepLink = useMemo(() => {
    const q = new URLSearchParams(location.search);
    return {
      selectedBoard: location.state?.selectedBoard || q.get('board') || null,
      selectedBoardGroup: location.state?.selectedBoardGroup || q.get('group') || null,
      openCourseId: location.state?.openCourseId || q.get('open') || null,
      searchQuery: location.state?.searchQuery || q.get('q') || '',
    };
  }, [location.state, location.search]);

  const [selectedBoard, setSelectedBoard] = useState(deepLink.selectedBoard);
  const [selectedClass, setSelectedClass] = useState(null);
  const [activeCourse, setActiveCourse] = useState(null);
  // Set alongside `activeCourse` on every path that opens the detail view
  // (catalog click AND direct /courses/:slug visit) so Enroll/Subscribe
  // never depends on `selectedClass`, which only the catalog-click path sets.
  const [activeCourseId, setActiveCourseId] = useState(null);
  // Seeded from navigation state so the navbar / homepage hero search can
  // deep-link into this page with a pre-filled query.
  const [searchQuery, setSearchQuery] = useState(deepLink.searchQuery);
  const [expandedClassId, setExpandedClassId] = useState(null);
  // The merge behind this (EnrollmentRequest queue + real enrollments, with
  // real enrollment winning as APPROVED) lives in the hook, shared with the
  // homepage's Featured grid — which used to have no access to it and so
  // rendered a bare "Enroll now" to already-enrolled learners. Aliased to the
  // names this file already used so nothing downstream had to change.
  //
  // `markApproved`/`handleEnrolled` is called by EnrollModal the instant a
  // free-enroll succeeds, so the catalog reflects it even if the learner closes
  // the popup (✕, Escape, backdrop) instead of clicking through to "Start
  // Learning" — otherwise the map only refreshes on load/auth change and the
  // button would still invite a re-enroll.
  const {
    statusByCourseId: enrollmentStatusByCourseId,
    markApproved: handleEnrolled,
  } = useEnrollmentStatus(isAuthenticated);
  const [enrollModalCourseId, setEnrollModalCourseId] = useState(null);
  const [activeCourseLoading, setActiveCourseLoading] = useState(false);
  // A homepage/showcase card linked to a specific real course (see
  // homeData/HomeGreen's `openCourseId` state key) can deep-link straight
  // into that class's expanded row — captured once on mount.
  const [pendingOpenCourseId] = useState(deepLink.openCourseId);
  const catalogRef = useRef(null);
  // Stream-switch state (see switchToCourse below).
  const [switchingToId, setSwitchingToId] = useState(null);
  const skipScrollRef = useRef(false);
  // Where the catalog was scrolled when a course was opened from it, so
  // coming back (browser Back or the detail view's own back button) lands
  // on the same card instead of the top of the page.
  const returnYRef = useRef(null);

  // Real backend data: which boards currently have published courses (drives
  // "Coming Soon" locking) and the real course catalog for whichever board is
  // selected.
  const boards = usePublicBoards();
  const { classes: liveClasses, loading: classesLoading } = useBoardClasses(boards, selectedBoard);

  // Default axis once boards have loaded and nothing is selected yet: a
  // navbar/homepage deep-link wins (a specific board, or — from the navbar's
  // "View All National Boards" link — just a board_type group, in which
  // case the first unlocked board in that group stands in for it), then the
  // remembered last board, then ALL BOARDS.
  //
  // It used to fall through to `firstUnlocked` — the first board with
  // published courses — which meant a first-time visitor was silently
  // force-filtered to CBSE and shown one board's courses as if that were the
  // whole catalog. There was no "All" to escape to, because the board filter
  // was a mandatory single-select: `resetAll` deliberately skipped it since
  // there was nothing to reset it TO. Defaulting to ALL_BOARDS_KEY makes the
  // unfiltered catalog the landing state and gives the reset somewhere to go.
  useEffect(() => {
    if (!boards || selectedBoard) return;
    const resolve = (slug) => {
      // The two sentinels are not rows in `boards`, so a plain find() would
      // drop them — losing a remembered "All boards" / "Competitive" choice
      // and silently snapping the visitor back to a single board.
      if (slug === ALL_BOARDS_KEY || slug === COMPETITIVE_KEY) return { slug };
      const b = slug && boards.find((x) => x.slug === slug);
      return b && b.has_published_courses ? b : null;
    };
    const match =
      resolve(deepLink.selectedBoard) ||
      resolveGroupSlug(boards, deepLink.selectedBoardGroup) ||
      resolve(loadLastBoard()) ||
      { slug: ALL_BOARDS_KEY };
    if (match) setSelectedBoard(match.slug);
  }, [boards, selectedBoard, deepLink]);

  // Direct visit to /courses/<slug> ("Syllabus" gives this a real, shareable
  // URL) — resolve the course by slug and open it straight to the detail
  // view. Guarded on `activeCourse` so it never re-fires after the learner
  // navigates elsewhere on this page.
  useEffect(() => {
    if (!slugParam || !boards || activeCourse) return;
    let cancelled = false;
    setActiveCourseLoading(true);
    getPublicCourseBySlug(slugParam).then((detail) => {
      if (cancelled) return;
      setActiveCourseLoading(false);
      if (!detail) {
        /* Note: An unknown slug used to fall through here and quietly show the
           whole catalogue — the visitor's link looked like it "worked" while
           taking them somewhere else entirely.
           This route MATCHES, so the catch-all 404 (the other redirect call
           site) never sees it. A renamed course is the motivating case for
           redirects at all — Course.slug is derived from the title on first
           save and never re-derived on rename — so without this hook the
           feature would miss the very thing it was built for. */
        resolveRedirect(`/courses/${slugParam}`).then((to) => {
          if (!cancelled) followRedirect(to, navigate);
        });
        return;
      }
      const liveBoard = detail.board ? boards.find((b) => b.name === detail.board.name) : null;
      if (liveBoard) setSelectedBoard(liveBoard.slug);
      setActiveCourseId(detail.id);
      setActiveCourse({
        title: detail.title,
        desc: detail.description,
        price: `₹${Math.round(detail.price / 100).toLocaleString('en-IN')}`,
        thumbnail: detail.thumbnail,
        promoVideoUrl: detail.promo_video_url,
        highlights: detail.details?.highlights,
        includes: detail.details?.includes,
        boardId: detail.board?.id || null,
        classLevel: detail.class_level ?? null,
        streamName: detail.stream_name || null,
        topics: (detail.subjects || []).map((s) => ({
          title: s.name,
          textbook: s.textbook,
          chapters: (s.chapters || []).map((c) => c.title),
        })),
      });
    });
    return () => {
      cancelled = true;
    };
  }, [slugParam, boards, activeCourse]);

  // The catalog itself never pushes history (board switch / search / expand
  // are all plain state updates) — the only history entry this page ever
  // creates is the Syllabus -> /courses/:slug transition, so browser Back
  // from there just needs to return to the catalog.
  useEffect(() => {
    const handleBrowserBack = () => {
      if (activeCourse) {
        setActiveCourse(null);
        setActiveCourseId(null);
      }
    };
    window.addEventListener('popstate', handleBrowserBack);
    return () => {
      window.removeEventListener('popstate', handleBrowserBack);
    };
  }, [activeCourse]);

  useEffect(() => {
    // A stream switch keeps its place — the tabs live in the hero, and
    // jumping (or, with the global smooth scroll, gliding) to the top made the
    // swap read as a whole new page load.
    if (skipScrollRef.current) {
      skipScrollRef.current = false;
      return undefined;
    }
    // Back to the catalog: the catalog stayed mounted (hidden) the whole
    // time, so it is already full height and the offset is reachable on the
    // next frame. A frame, not now: on browser Back, ScrollToTop in App.jsx
    // runs first and sends the page to the top, because the course URL was a
    // raw pushState the router never saw.
    if (!activeCourse && returnYRef.current != null) {
      const y = returnYRef.current;
      returnYRef.current = null;
      const raf = requestAnimationFrame(() => window.scrollTo({ top: y, behavior: 'instant' }));
      return () => cancelAnimationFrame(raf);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    return undefined;
  }, [activeCourse]);

  // Applies a given `location.state` payload at most once. Without this,
  // including `selectedBoard` in the deps below (needed so a *new*
  // navigation while already on this page can still switch boards) meant
  // every manual board-chip click re-ran this effect, which re-derived
  // `target` from the same still-unconsumed `location.state.selectedBoard`
  // and immediately reverted the click back to the deep-linked board —
  // the new board's list never got a chance to render until the user
  // toggled back and forth (or refreshed, which drops the stale state).
  const appliedLocationStateRef = useRef(null);

  useEffect(() => {
    if (!boards) return; // wait for the board list before resolving slug/group
    if (appliedLocationStateRef.current === location.state) return;
    appliedLocationStateRef.current = location.state;

    if (location.state?.resetCourses) {
      // ALL_BOARDS_KEY, not null.
      //
      // Nulling it handed control back to the default-board effect above,
      // whose third candidate is `loadLastBoard()` — so a search typed in
      // the navbar silently re-scoped itself to whatever single board this
      // visitor last clicked, possibly in an earlier session. That is the
      // "Class 10 returned nothing, then 20 batches after clearing filters"
      // report: the board had no Class 10, and "Clear all filters" fixed it
      // only because resetAll() forces ALL_BOARDS_KEY.
      //
      // `resetCourses` is only ever set by the navbar's search (Navbar.jsx),
      // and a search is a question about the whole catalogue, not about one
      // remembered board. Setting it directly also skips the render where
      // selectedBoard is null — that fetched nothing, resolved instantly
      // with loading=false, and flashed "No batches match these filters"
      // before the real request had started.
      setSelectedBoard(ALL_BOARDS_KEY);
      setExpandedClassId(null);
      setActiveCourse(null);
      setActiveCourseId(null);
    }
    // Keep the search box in sync when a new query arrives via navigation
    // state (e.g. searching from the navbar while already on this page).
    if (location.state?.searchQuery != null) {
      setSearchQuery(location.state.searchQuery);
    }
    // A navbar/homepage course link clicked while already sitting on this
    // page (same route, fresh `state`) should still switch boards — the
    // initial-mount default-board effect above only ever fires once.
    const wantedSlug = location.state?.selectedBoard;
    const wantedGroup = location.state?.selectedBoardGroup;
    // The two sentinels aren't rows in `boards`, so find() would drop them and
    // an "All boards"/"Competitive" link clicked from this page did nothing.
    let target = wantedSlug === ALL_BOARDS_KEY || wantedSlug === COMPETITIVE_KEY
      ? { slug: wantedSlug }
      : wantedSlug && boards.find((b) => b.slug === wantedSlug && b.has_published_courses);
    if (!target) target = resolveGroupSlug(boards, wantedGroup);
    if (target) {
      setSelectedBoard(target.slug);
      setExpandedClassId(null);
      // Don't clobber an explicit searchQuery arriving in the same state
      // payload (handled just above) — only clear it for a plain board switch.
      if (location.state?.searchQuery == null) setSearchQuery('');
      saveLastBoard(target.slug);
    }
  }, [location.state, boards]);

  useEffect(() => {
    setEnrollModalCourseId(null);
  }, [location.pathname]);

  const currentBoard = useMemo(
    () => (boards && selectedBoard ? boards.find((b) => b.slug === selectedBoard) : null),
    [boards, selectedBoard]
  );
  // A competitive exam is a syllabus authority like a board, but calling it
  // one reads wrong — "NEET Board" is not a thing. Unknown types still fall
  // through to undefined so the label is simply omitted rather than guessed.
  const BOARD_GROUP_LABELS = {
    CENTRAL: 'National Board',
    STATE: 'State Board',
    COMPETITIVE: 'Competitive Exam',
  };
  const currentBoardGroupLabel = BOARD_GROUP_LABELS[currentBoard?.board_type];

  const handleSelectBoard = (slug) => {
    setSelectedBoard(slug);
    setExpandedClassId(null);
    setSearchQuery('');
    saveLastBoard(slug);
  };

  // "Browse Categories" in the hero used to do exactly what "Explore Courses"
  // does (scroll to the catalog). It now opens these: every board that really
  // has published courses, plus the competitive-exam axis — each one filters
  // the catalog to that category and scrolls to it. Built from live data so a
  // board appears the day its first course is published.
  const heroCategories = useMemo(() => {
    if (!boards) return [];
    return [
      { key: ALL_BOARDS_KEY, label: 'All courses' },
      ...boards
        .filter((b) => b.has_published_courses)
        .map((b) => ({ key: b.slug, label: b.name.split(' · ')[0], hint: b.board_type === 'STATE' ? 'State board' : 'National board' })),
      { key: COMPETITIVE_KEY, label: 'Competitive exams', hint: 'NEET, JEE, UPSC & more' },
    ];
  }, [boards]);

  const handleToggleExpand = (id, forceOpen = false) => {
    setExpandedClassId((prev) => (forceOpen ? id : prev === id ? null : id));
  };

  const handleSyllabus = async (cls) => {
    returnYRef.current = window.scrollY;
    setSelectedClass(cls);
    setActiveCourseLoading(true);

    const courseId = cls.courseIds?.[selectedBoard];
    const detail = await fetchCourseDetail(courseId);
    setActiveCourseLoading(false);

    if (!detail) return; // unpublished/not found — stay on the catalog

    setActiveCourseId(courseId);
    setActiveCourse({
      title: detail.title,
      desc: detail.description,
      price: `₹${Math.round(detail.price / 100).toLocaleString('en-IN')}`,
      thumbnail: detail.thumbnail,
      promoVideoUrl: detail.promo_video_url,
      highlights: detail.details?.highlights,
      includes: detail.details?.includes,
      boardId: detail.board?.id || null,
      classLevel: detail.class_level ?? null,
      streamName: detail.stream_name || null,
      topics: (detail.subjects || []).map((s) => ({
        title: s.name,
        textbook: s.textbook,
        chapters: (s.chapters || []).map((c) => c.title),
      })),
    });

    // Give this course a real, shareable URL.
    if (detail.slug) {
      window.history.pushState({ activeCourse: true }, '', `/courses/${detail.slug}`);
    }
  };

  // Jumping to a stream sibling (Science/Commerce/Arts) from inside the
  // detail view. Deliberately NOT a plain <Link> navigation: the slug-route
  // effect above only fetches on a *direct* /courses/:slug visit (it bails
  // out whenever `activeCourse` is already set, precisely so it doesn't
  // double-fetch behind this kind of in-place switch) — so switching course
  // has to go through the same imperative fetch+pushState path as
  // `handleSyllabus`, just keyed by course id instead of a catalog card.
  //
  // It used to blank the whole page to "Loading course…" for the fetch, jump
  // to the top, and — worst — keep showing the OLD heading: the detail view
  // titles itself from `selectedClass` (the catalog card that was clicked)
  // before the course's own title, and nothing cleared it here, so arriving
  // from the catalog and switching Commerce -> Science loaded Science's
  // curriculum under "Class 11 (Commerce)". Now: the clicked tab shows a
  // pending state, the detail comes from the prefetch cache, and the view
  // swaps in place at the same scroll position.
  const switchToCourse = async (courseId) => {
    if (!courseId || courseId === activeCourseId || switchingToId) return;
    setSwitchingToId(courseId);
    const detail = await fetchCourseDetail(courseId);
    setSwitchingToId(null);
    if (!detail) {
      showToast({ type: 'error', message: 'Could not open that stream right now. Please try again.' });
      return;
    }

    skipScrollRef.current = true;
    setSelectedClass(null);
    setActiveCourseId(courseId);
    setActiveCourse(toActiveCourse(detail));

    if (detail.slug) {
      window.history.pushState({ activeCourse: true }, '', `/courses/${detail.slug}`);
    }
  };

  // Once the board's real class list has loaded, auto-expand the specific
  // class a showcase card deep-linked to (see `pendingOpenCourseId` above) —
  // in place, not a full navigation into the detail view. Guarded on
  // `!expandedClassId` so this only ever fires once.
  useEffect(() => {
    if (!pendingOpenCourseId || !selectedBoard || expandedClassId || liveClasses.length === 0) return;
    // Compare as strings: course ids are numbers in router state but always
    // strings out of a query param, so a strict === silently missed every
    // ?open= deep link (and every post-login return).
    const wanted = String(pendingOpenCourseId);
    const match = liveClasses.find((cls) => String(cls.courseIds?.[selectedBoard]) === wanted);
    if (match) setExpandedClassId(match.id);
  }, [pendingOpenCourseId, selectedBoard, expandedClassId, liveClasses]);

  const handleEnrollNow = (cls) => {
    if (!isAuthenticated) {
      // Come back to the exact class they were enrolling in. This used to be a
      // bare navigate('/login'), which threw away the board AND the class: the
      // learner signed up, landed on a dashboard, and had to rediscover the
      // course from scratch — the single most expensive drop-off on the page.
      // Encoded as query params (not router state) because only the URL
      // survives the redirect; LoginRedirect in App.jsx validates `next`.
      const back = new URLSearchParams();
      if (selectedBoard) back.set('board', selectedBoard);
      const wantedId = cls.courseIds?.[selectedBoard];
      if (wantedId) back.set('open', String(wantedId));
      openAuth({
        mode: 'signup', reason: 'enroll',
        subject: [cls.title, cls.subtitle, cls.boardName].filter(Boolean).join(' · '),
        next: `/courses?${back}`,
      });
      return;
    }

    const courseId = cls.courseIds?.[selectedBoard];

    if (!courseId) {
      showToast({
        type: 'error',
        message: `${cls.title}${cls.subtitle ? ` (${cls.subtitle})` : ''} is not yet available for ${
          currentBoard?.name || 'this board'
        }.`
      });
      return;
    }

    if (enrollmentStatusByCourseId[courseId] === 'APPROVED') {
      window.location.href = APP_URL;
      return;
    }

    setEnrollModalCourseId(courseId);
  };

  /* The course view and the catalog are both rendered; whichever is not in
     use is hidden, not unmounted. Unmounting the catalog threw away its own
     filters (class, stream, sort, open sections) and made the page one
     screen tall, so Back from a course always landed at the top. */
  const showDetail = Boolean(activeCourse) && !activeCourseLoading;

  return (
    <>
    {activeCourseLoading && (
      <section className="courses-page">
        <div className="courses-container">
          <p className="courses-search-empty">Loading course…</p>
        </div>
      </section>
    )}
    {showDetail && (
      <SubjectList
        key={activeCourseId}
        course={activeCourse}
        courseId={activeCourseId}
        enrollmentStatus={enrollmentStatusByCourseId[activeCourseId]}
        boardGroup={currentBoardGroupLabel}
        board={currentBoard?.name}
        onSwitchCourse={switchToCourse}
        onPrefetchCourse={fetchCourseDetail}
        switchingToId={switchingToId}
        selectedClass={
          selectedClass?.subtitle
            ? `${selectedClass.title} (${selectedClass.subtitle})`
            : selectedClass?.title
        }
        onBack={() => {
          // Clearing state alone isn't enough: on a direct /courses/:slug
          // visit (or a courses/:slug entry reached via pushState from the
          // catalog), the URL is still the slug route, so the slug-fetch
          // effect above just refetches the same course and reopens this
          // same view. Navigate off the slug route so it can't re-fire.
          setActiveCourse(null);
          setActiveCourseId(null);
          navigate('/courses', { replace: true });
        }}
        onEnroll={() => {
          if (!isAuthenticated) {
            openAuth({ mode: 'signup', reason: 'enroll', subject: activeCourse?.title || '' });
            return;
          }
          setEnrollModalCourseId(activeCourseId);
        }}
      />
    )}
    <section
      className="courses-page"
      style={activeCourse || activeCourseLoading ? { display: 'none' } : undefined}
      aria-hidden={activeCourse || activeCourseLoading ? true : undefined}
    >
      <CoursesHero
        onBrowse={() => catalogRef.current?.scrollIntoView({ behavior: 'smooth' })}
        categories={heroCategories}
        activeCategory={selectedBoard}
        onPickCategory={(slug) => {
          handleSelectBoard(slug);
          catalogRef.current?.scrollIntoView({ behavior: 'smooth' });
        }}
      />
      {/* Not .courses-container (legacy wrapper, own 28/18/14px responsive
          padding scheme) — .wrap is the real site-wide gutter (ShikshaHome.css)
          the hero/programs tiles above and the reused Faq section below
          all share, so the catalog's edges line up with them at every
          viewport width instead of drifting. */}
      <div className="wrap" ref={catalogRef} style={{ scrollMarginTop: 96 }}>
        <UnifiedCatalog
          boards={boards}
          selectedBoard={selectedBoard}
          onSelectBoard={handleSelectBoard}
          classes={liveClasses}
          classesLoading={classesLoading}
          search={searchQuery}
          onSearchChange={setSearchQuery}
          expandedClassId={expandedClassId}
          onToggleExpand={handleToggleExpand}
          enrollmentStatusByCourseId={enrollmentStatusByCourseId}
          onEnroll={handleEnrollNow}
          onSyllabus={handleSyllabus}
        />
      </div>
      <CoursesPromo onBrowse={() => catalogRef.current?.scrollIntoView({ behavior: 'smooth' })} />
      <Faq />
      <CoursesFinalCta onBrowse={() => catalogRef.current?.scrollIntoView({ behavior: 'smooth' })} />
    </section>
    {enrollModalCourseId && (
      <EnrollModal
        courseId={enrollModalCourseId}
        onClose={() => setEnrollModalCourseId(null)}
        onEnrolled={handleEnrolled}
      />
    )}
    </>
  );
};

export default Courses;
