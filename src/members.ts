// Members with computed status: once a graduation/leaving date (`end`) is filled in and has passed,
// the person is listed under Alumni. Graduation dates are not known ahead, so `end` is entered at graduation.
import { getCollection } from 'astro:content';

const ym = (d: Date) => `${d.getUTCFullYear()}.${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
const degree: Record<string, string> = { Postdoc: 'Postdoc', PhD: 'Ph.D.', MS: 'M.S.', BS: 'B.S.', Staff: 'Researcher' };

export async function getMembers() {
  const now = new Date();
  return (await getCollection('members')).map(({ id, data: m }) => {
    const alumni = m.role !== 'PI' && !!m.end && m.end <= now;
    const period = m.start && `${ym(m.start)} –${alumni ? ` ${ym(m.end!)} (${degree[m.role]})` : ''}`;
    return { ...m, id, alumni, period };
  });
}
