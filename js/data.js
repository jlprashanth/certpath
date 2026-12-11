// Loads course content from /content. All paths are relative, so the app
// works at any base path (e.g. https://<user>.github.io/<repo>/).

let coursesPromise = null;
const courseCache = new Map();

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.json();
}

/** The course list from content/courses.json. */
export function loadCourses() {
  coursesPromise ??= getJson('content/courses.json')
    .then((doc) => doc.courses)
    .catch((e) => {
      coursesPromise = null;
      throw e;
    });
  return coursesPromise;
}

/** A course with all its domain files merged and indexed. */
export function loadCourse(courseId) {
  if (!courseCache.has(courseId)) {
    const p = buildCourse(courseId).catch((e) => {
      courseCache.delete(courseId);
      throw e;
    });
    courseCache.set(courseId, p);
  }
  return courseCache.get(courseId);
}

async function buildCourse(courseId) {
  const entry = (await loadCourses()).find((c) => c.id === courseId);
  if (!entry || entry.status !== 'active') return null;
  const course = await getJson(`${entry.path}course.json`);
  const files = await Promise.all(course.domainFiles.map((f) => getJson(`${entry.path}${f}`)));

  const lessons = files.flatMap((f) => f.lessons ?? []);
  const questions = files.flatMap((f) => f.questions ?? []);
  const missions = files.flatMap((f) => f.missions ?? []);

  const groupBySkill = (items) => {
    const map = new Map(course.skills.map((s) => [s.id, []]));
    for (const it of items) map.get(it.skillId)?.push(it);
    return map;
  };

  return {
    ...course,
    entry,
    lessons,
    questions,
    missions,
    domainsById: new Map(course.domains.map((d) => [d.id, d])),
    skillsById: new Map(course.skills.map((s) => [s.id, s])),
    skillsByDomain: new Map(course.domains.map((d) => [d.id, course.skills.filter((s) => s.domainId === d.id)])),
    lessonsBySkill: groupBySkill(lessons),
    questionsBySkill: groupBySkill(questions),
    missionsBySkill: groupBySkill(missions),
    questionsById: new Map(questions.map((q) => [q.id, q])),
    missionsById: new Map(missions.map((m) => [m.id, m])),
  };
}
