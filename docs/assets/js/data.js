// 載入課程與內容

const GRADES = ['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8', 'g9'];

async function getJSON(url) {
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`${url} → ${res.status}`);
  return res.json();
}

export async function loadContent() {
  const curriculum = await getJSON(new URL('../../content/curriculum.json', import.meta.url));
  const topics = new Map();
  const lessons = new Map();
  const missing = [];
  let games = new Map();

  await Promise.all(
    GRADES.map(async (g) => {
      try {
        const list = await getJSON(new URL(`../../content/topics/${g}.json`, import.meta.url));
        for (const t of list) {
          topics.set(t.id, t);
        }
      } catch {
        missing.push(g);
      }
    })
  );

  await Promise.all(
    GRADES.map(async (g) => {
      try {
        const list = await getJSON(new URL(`../../content/lessons/${g}.json`, import.meta.url));
        for (const l of list) lessons.set(l.id, l);
      } catch {
        /* 教材未就緒時略過 */
      }
    })
  );

  try {
    const data = await getJSON(new URL('../../content/games.json', import.meta.url));
    games = new Map(Object.entries(data.games || {}));
  } catch {
    /* 遊戲設定未就緒時略過 */
  }

  const index = new Map();
  for (const grade of curriculum.grades) {
    for (const strand of grade.strands) {
      for (const topic of strand.topics) {
        index.set(topic.id, { ...topic, gradeName: grade.name, strandName: strand.name });
      }
    }
  }

  return { curriculum, topics, lessons, games, index, missing };
}
