import { createClient } from '@/lib/supabase'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

type Props = {
  params: Promise<{
    userId: string
    articleId: string
  }>
}

export default async function ArticlePage({ params }: Props) {
  const { userId, articleId } = await params
  const supabase = createClient()

  const { data: article, error } = await supabase
    .from('articles')
    .select(`
      *,
      profiles (
        id,
        name,
        avatar_url
      ),
      article_tags (
        tags (
          id,
          name
        )
      )
    `)
    .eq('id', articleId)
    .single()

  if (error || !article) {
    return <div>記事が見つかりませんでした</div>
  }

  return (
    <div className='container mx-auto mt-10 max-w-3xl'>
      <h1 className='text-3xl font-bold'>{article.title}</h1>
      <p className='text-sm text-muted-foreground mt-2'>
        by {article.profiles?.name}
      </p>
      <div className='mt-6'>
        <Card size="sm" className="mx-auto w-full p-10">
            {article.body}
        </Card>
      </div>
    </div>
  )
}