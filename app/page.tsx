import Image from "next/image";
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { createClient } from '@/lib/supabase'

export default async function Home() {

  const supabase = createClient()

  const { data: articles, error } = await supabase
    .from('articles')
    .select(`
      *,
      profiles (
        id,
        name,
        avatar_url
      ),
      article_tags(
        tags(id, name)
      )
    `)
    .eq('published', true)
    .order('created_at', { ascending: false })

  if (error) {
    console.error(error)
    return <div>エラーが発生しました</div>
  }

  return (
    <div className="container mt-10 mx-auto">
      <h1 className='text-2xl font-bold'>Latest Posts</h1>
      <Separator className='mb-5 mt-2' />

    <div className="flex">
      {articles.map(article => (
        <div key={article.id} className="w-100">
          <Card size="sm" className="mx-auto w-full max-w-sm">
            <CardHeader>
              <CardTitle>{article.title && article.title.length > 27
                          ? article.title.slice(0,25) + "..."
                          : article.title}
              </CardTitle>
              <CardDescription>
                by {article.profiles?.name}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p>
                  {article.body && article.body.length > 30
                    ? article.body.slice(0, 30) + '...'
                    : article.body}
              </p>
            </CardContent>
            <CardFooter>
              <a href={`/${article.profiles?.id}/articles/${article.id}`}>
                <Button size="sm" className="w-full">
                  Read
                </Button>
              </a>
            </CardFooter>
          </Card>
        </div>
        ))}
        </div>
    </div>
  );
}
