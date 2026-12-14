import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import records from '@/../content/legacy-details.json';
import { parseBibTeX } from '@/lib/bibtexParser';
import { getBibtexContent, getPageConfig } from '@/lib/content';
import { getExperienceCardId } from '@/lib/experience';
import type { CardPageConfig, PublicationPageConfig } from '@/types/page';

export const dynamicParams = false;
export function generateStaticParams() {
  return records.map(record => ({ legacy: record.permalink.split('/').filter(Boolean) }));
}
function getRecord(segments: string[]) {
  return records.find(record => record.permalink === `/${segments.join('/')}`);
}
export async function generateMetadata({ params }: { params: Promise<{ legacy: string[] }> }): Promise<Metadata> {
  const record = getRecord((await params).legacy);
  if (!record) return {};
  return {
    title: record.title.replace(/<[^>]+>/g, ''),
    description: record.excerpt || undefined,
    alternates: { canonical: `${record.permalink}/` },
  };
}
export default async function ResearchDetail({ params }: { params: Promise<{ legacy: string[] }> }) {
  const record = getRecord((await params).legacy);
  if (!record) notFound();
  const cardId = getExperienceCardId(record.permalink);
  const back = record.kind === 'publication' ? '/publications/' : record.collection === 'selected_projects' ? '/projects/' : cardId ? `/experience/#${cardId}` : '/experience/';
  const isReviewer = record.title === 'Reviewer';
  const venueUrl = isReviewer && cardId
    ? getPageConfig<CardPageConfig>('experience')?.items.find(item => getExperienceCardId(item.link) === cardId)?.subtitleLink
    : undefined;
  const publicationConfig = record.kind === 'publication' && getPageConfig<PublicationPageConfig>('publications');
  const publication = publicationConfig
    ? parseBibTeX(getBibtexContent(publicationConfig.source)).find(pub => pub.projectUrl === record.permalink)
    : undefined;
  const posterUrl = record.collection === 'selected_projects'
    ? getPageConfig<CardPageConfig>('projects')?.items.find(item => item.link === record.permalink)?.posterUrl
    : publication?.posterUrl;
  return <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
    <Link href={back} className="mb-8 inline-block text-xs font-semibold text-accent-dark dark:text-accent">← {record.kind === 'publication' ? 'Publications' : record.collection === 'selected_projects' ? 'Projects' : 'Experience'}</Link>
    <p className="mb-3 text-[11px] font-bold uppercase tracking-[.2em] text-accent-dark dark:text-accent">{record.collection.replace('_', ' ')}</p>
    <h1 className="mb-4 font-serif text-3xl font-bold leading-tight text-primary sm:text-4xl" dangerouslySetInnerHTML={{ __html: record.title }} />
    <p className={cardId ? 'mb-8 text-lg font-medium text-neutral-600' : 'mb-8 text-sm text-neutral-500'}>
      {venueUrl ? (
        <a
          href={venueUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent-dark underline underline-offset-4 dark:text-accent"
          dangerouslySetInnerHTML={{ __html: record.venue || '' }}
        />
      ) : <span dangerouslySetInnerHTML={{ __html: record.venue || '' }} />}
    </p>
    {'advisor' in record && record.advisor && <p className="mb-6 text-sm text-neutral-500"><strong>Advisor:</strong> {record.advisor}</p>}
    {record.collection === 'selected_projects' && record.excerpt && <p className="mb-8 leading-relaxed text-neutral-600">{record.excerpt}</p>}
    <div className="research-body space-y-5 leading-relaxed text-neutral-600" dangerouslySetInnerHTML={{ __html: record.body }} />
    {'citation' in record && record.citation && <section className="mt-10 border-t border-neutral-200 pt-6"><h2 className="mb-3 font-serif text-xl font-bold text-primary">Citation</h2><p className="text-sm leading-relaxed text-neutral-500" dangerouslySetInnerHTML={{ __html: record.citation }} /></section>}
    <div className="mt-6 flex flex-wrap gap-4 text-sm font-semibold text-accent-dark dark:text-accent">
      {publication?.ieeeUrl && <a href={publication.ieeeUrl} target="_blank" rel="noopener noreferrer">IEEE Xplore ↗</a>}
      {posterUrl && <a href={posterUrl} target="_blank" rel="noopener noreferrer">Poster (PDF) ↗</a>}
      {'paperurl' in record && record.paperurl && <a href={record.paperurl}>Download paper ↗</a>}
      {'bibtexurl' in record && record.bibtexurl && <a href={record.bibtexurl}>Download BibTeX ↗</a>}
    </div>
  </article>;
}
