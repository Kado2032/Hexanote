import { createClient } from '@/lib/supabase-server'
import { DeleteButton } from '@/components/delete-button'
import {
  Card,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MDXRemote } from 'next-mdx-remote/rsc'
import rehypeHighlight from 'rehype-highlight'
import 'highlight.js/styles/github-dark.css'
import remarkGfm from 'remark-gfm'
import { CodeBlock } from '@/components/mdx-code-block'
import { BookmarkButton } from '@/components/bookmark-button'

type Props = {
  params: Promise<{
    userId: string
    articleId: string
  }>
}

export default async function ArticlePage({ params }: Props) {
  const { userId, articleId } = await params
  const supabase = await createClient()

  const {data: {user}} = await supabase.auth.getUser();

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

  // ユーザーがすでにブックマーク済みか確認
  const { data: bookmark } = user ? await supabase
    .from("bookmarks")
    .select("id")
    .eq("article_id", articleId)
    .eq("user_id", user.id)
    .single() : { data: null }

  const initialBookmarked = !!bookmark

  const isOwner = user?.id === article.user_id;

  return (
    <div className='container mx-auto mt-10 max-w-3xl'>
      <h1 className='text-3xl font-bold'>{article.title}</h1>
      {isOwner && (
        <div className='mt-3'>
          <a className="mr-2" href={`/articles/edit/${articleId}`}>
            <Button>編集</Button>
          </a>
          <DeleteButton articleId={articleId} />
        </div>
      )}
      {user && (
        <BookmarkButton articleId={articleId} initialBookmarked={initialBookmarked} />
      )}
      <p className='text-sm text-muted-foreground mt-2'>
        by <a href={`/${userId}/articles`}>{article.profiles?.name}</a>
      </p>
      <div className='mt-6'>
        <Card size="sm" className="mx-auto w-full mb-10 p-10 prose prose-invert max-w-none">
            <div className="flex gap-2 flex-wrap">
                {article.article_tags?.map((at: any) => (
                    <span
                    key={at.tags?.id}
                    className="text-xs bg-secondary px-2 py-1 rounded-full"
                    >
                    {at.tags?.name}
                    </span>
                ))}
            </div>
            <MDXRemote
                source={article.body ?? ''}
                components={{
                    pre: CodeBlock,
                    a: ({ href, children }) => (
                        <a href={href} target="_blank" rel="noopener noreferrer">
                            {children}
                        </a>
                    )
                }}
                options={{
                    mdxOptions: {
                        remarkPlugins: [remarkGfm],
                        rehypePlugins: [rehypeHighlight]
                    }
                }}
            />
        </Card>
      </div>
    </div>
  )
}