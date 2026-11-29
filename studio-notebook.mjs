export const notebookFields = ['need', 'workaround', 'control', 'result'];

export function parseNotebook(raw) {
  let data;
  try { data = JSON.parse(raw); } catch { /* An unreadable draft starts empty. */ }
  const fields = data?.version === 1 && data.fields && typeof data.fields === 'object' ? data.fields : {};
  return Object.fromEntries(notebookFields.map(key => [key, typeof fields[key] === 'string' ? fields[key].slice(0, 2000) : '']));
}

export function mergeNotebookEdits(raw, edits) {
  const fields = parseNotebook(raw);
  for (const key of notebookFields) {
    if (typeof edits[key] === 'string') fields[key] = edits[key].slice(0, 2000);
  }
  return fields;
}

export function formatNotebook(fields) {
  const labels = ['The recurring need', 'The current workaround', 'The familiar control', 'The useful result'];
  return ['An idea from the v/h Studio', 'A personal sketch, not a v/h product announcement.', '',
    ...notebookFields.flatMap((key, index) => [labels[index], fields[key]?.trim() || '(Still to explore)', '']),
    'Questions to carry forward',
    'Would it help in an ordinary week?',
    'Could the core job work without an app, account or internet connection?',
    'Does the intelligence reduce effort enough to justify its cost and upkeep?',
    '', 'https://vh.do/studio/', ''].join('\n');
}
