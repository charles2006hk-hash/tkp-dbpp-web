import Link from 'next/link';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import CardImage from '@/components/CardImage';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const revalidate = 60;

async function fetchNews() {
  const newsRef = collection(db, 'news');
  const q = query(newsRef, orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];
}

// 移除 HTML 標籤，確保列表卡片摘要顯示純文字
function stripHtml(html: string = '') {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export default async function NewsPage() {
  const newsList = await fetchNews();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <main className="flex-grow py-16 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <header className="mb-12 text-center">
            <h1 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">校友會最新動態</h1>
            <div className="h-1 w-24 bg-blue-600 mx-auto rounded-full"></div>
          </header>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {newsList.map(post => {
              const imageCount = post.imageUrls?.length || (post.imageUrl ? 1 : 0);
              return (
                <Link
                  key={post.id}
                  href={`/news/${post.id}`}
                  className="group flex flex-col bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="relative">
                    <CardImage imageUrl={post.imageUrl || post.imageUrls?.[0]} title={post.title} isVideo={post.isVideo || Boolean(post.youtubeUrl)} />
                    {imageCount > 1 && (
                      <span className="absolute bottom-2 right-2 bg-slate-900/75 text-white text-xs font-semibold px-2 py-0.5 rounded-md">
                        +{imageCount} 張照片
                      </span>
                    )}
                  </div>
                  <div className="p-5 flex flex-col flex-grow">
                    <time className="text-xs font-bold text-blue-600 mb-2 block tracking-wider">{post.date}</time>
                    <h2 className="text-lg font-bold text-slate-800 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">{post.title}</h2>
                    <p className="text-sm text-slate-500 line-clamp-3">{stripHtml(post.content)}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
