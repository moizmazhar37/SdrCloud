'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getLegalDocs } from '@/lib/data/client-data';

export default function LegalPage() {
  const router = useRouter();

  useEffect(() => {
    async function redirect() {
      const docs = await getLegalDocs();
      const firstDoc = docs.find(d => d.status === 'Active' && (d.visibility === 'public' || d.visibility === 'both'));
      if (firstDoc) {
        const slug = firstDoc.slug || firstDoc.title.toLowerCase().replace(/\s+/g, '-');
        router.replace(`/legal/${slug}`);
      }
    }
    redirect();
  }, [router]);

  return null; // Or a loading spinner
}
