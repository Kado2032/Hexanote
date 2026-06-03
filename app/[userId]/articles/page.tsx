import { createClient } from '@/lib/supabase-server'
import { DeleteButton } from '@/components/delete-button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"

type Props = {
  params: Promise<{
    userId: string
  }>
}

export default async function ArticlePage({ params }: Props) {

    const { userId } = await params
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser();

    const isOwner = user?.id === userId; // ← 自分のページかチェック

    const query = supabase
      .from('articles')
      .select(`
        *,
        profiles (id, name, avatar_url),
        article_tags (tags (id, name))
      `)
      .eq('user_id', userId)
      .order("created_at", { ascending: false });

    // ← 自分のページじゃなければpublishedのみ
    if (!isOwner) {
      query.eq('published', true);
    }

    const { data: articles, error } = await query;

    // articlesのqueryの下に追加
    let bookmarkedArticles: any[] = []
    if (isOwner) {
      const { data: bookmarks } = await supabase
        .from("bookmarks")
        .select(`
          article_id,
          articles (
            *,
            profiles (id, name, avatar_url),
            article_tags (tags (id, name))
          )
        `)
        .eq("user_id", userId)

      bookmarkedArticles = bookmarks?.map((b: any) => b.articles).filter(Boolean) ?? []
    }

    if (error || !articles) {
      return <div>記事が見つかりませんでした</div>
    }
    return (
    <div className="container mt-10 mx-auto">
      <h1 className='text-2xl font-bold'>{articles[0]?.profiles?.name}の記事一覧</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-5">
        {articles.map(article => (
          <Card key={article.id} className="flex flex-col h-full">
            <CardHeader>
              <CardTitle className="line-clamp-2">{article.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2 flex-wrap">
                {article.article_tags?.map((at: any) => (
                  <span key={at.tags?.id} className="text-xs bg-secondary px-2 py-1 rounded-full">
                    {at.tags?.name}
                  </span>
                ))}
              </div>
            </CardContent>
            <CardFooter className="mt-auto">
              <a href={`/${userId}/articles/${article.id}`} className="w-full">
                <Button size="sm" className="w-full">Read</Button>
              </a>
            </CardFooter>
          </Card>
        ))}
      </div>
      {isOwner && (
        <div className="mt-10">
          <h2 className='text-2xl font-bold'>ブックマーク</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-5">
            {bookmarkedArticles.length === 0 ? (
              <p className="text-muted-foreground">ブックマークはありません</p>
            ) : (
              bookmarkedArticles.map((article: any) => (
                <Card key={article.id} className="flex flex-col h-full">
                  <CardHeader>
                    <CardTitle className="line-clamp-2">{article.title}</CardTitle>
                    <p className="text-sm text-muted-foreground">by {article.profiles?.name}</p>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-2 flex-wrap">
                      {article.article_tags?.map((at: any) => (
                        <span key={at.tags?.id} className="text-xs bg-secondary px-2 py-1 rounded-full">
                          {at.tags?.name}
                        </span>
                      ))}
                    </div>
                  </CardContent>
                  <CardFooter className="mt-auto">
                    <a href={`/${article.profiles?.id}/articles/${article.id}`} className="w-full">
                      <Button size="sm" className="w-full">Read</Button>
                    </a>
                  </CardFooter>
                </Card>
              ))
            )}
          </div>
        </div>
      )}
    </div>
    )
}