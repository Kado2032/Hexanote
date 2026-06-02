export const revalidate = 0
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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-start">
        {articles.map(article => (
          <Card key={article.id} className="flex flex-col h-full">
            <CardHeader>
              <CardTitle className="line-clamp-2 min-h-[3.5rem]">
                {article.title}
              </CardTitle>
              <CardDescription className="min-h-[1.5rem]">
                by {article.profiles?.name}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2 flex-wrap min-h-[1rem]">
                {article.article_tags?.map((at: any) => (
                  <span
                    key={at.tags?.id}
                    className="text-xs bg-secondary px-2 py-1 rounded-full"
                  >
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
        ))}
      </div>
    </div>
  );
}
