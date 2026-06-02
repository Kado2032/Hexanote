"use client"
import React, { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { createClient } from '@/lib/supabase'

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'

const frameworks = [
  "Next.js",
  "Rails",
  "Nuxt.js",
  "Ruby",
  "C/C++",
  "C#",
  "Python",
  "Rust"
] as const

type Article = {
  title: string,
  body: string,
  tags: string[],
  published: boolean
};

export default function page() {

  const anchor = useComboboxAnchor();
  const router = useRouter();
  const params = useParams();
  const articleId = params.id as string; // ← URLの/edit/[id]から取得

  const [title, setTitle] = useState<string>("");
  const [body, setBody] = useState<string>("");
  const [tags, setTags] = useState<string[]>([]);
  const [published, setPublished] = useState<boolean>(false);

  useEffect(() => {
    const fetchArticle = async () => {
      const supabase = createClient();

      // ① ログインチェック
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        alert("ログインしてください");
        router.push("/");
        return;
      }

      // ② 記事取得
      const { data: article, error } = await supabase
        .from("articles")
        .select("*, article_tags(tags(name))")
        .eq("id", articleId)
        .single();

      if (error || !article) {
        alert("記事が見つかりません");
        router.push("/");
        return;
      }

      // ③ 自分の記事かチェック
      if (article.user_id !== user.id) {
        alert("編集権限がありません");
        router.push("/");
        return;
      }

      // ④ フォームに初期値をセット
      setTitle(article.title);
      setBody(article.body);
      setPublished(article.published);
      const tagNames = article.article_tags.map((at: any) => at.tags.name);
      setTags(tagNames);
    };

    fetchArticle();
  }, [articleId]);

  const handleSubmit = async () => {

    console.log("保存時のtags:", tags) 
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    if (title === "" || body === "") return;

    // ← insertじゃなくてupdate！
    const { data: article, error } = await supabase
      .from("articles")
      .update({ title, body, published })
      .eq("id", articleId)
      .eq("user_id", user.id) // ← 念のためサーバー側でも自分の記事かチェック
      .select()
      .single();

    if (error) {
      alert("保存に失敗しました");
      return;
    }

    // タグの更新（一度削除して入れ直す）
    // タグの更新（一度削除して入れ直す）
    const { error: deleteError } = await supabase
      .from("article_tags")
      .delete()
      .eq("article_id", article.id)

    if (deleteError) {
      console.error("タグ削除エラー:", deleteError)
      alert("タグの更新に失敗しました")
      return
    }

    // ← deleteが完全に終わってから挿入
    if (tags.length > 0) {
      for (const tagName of tags) {
        const { data: tag } = await supabase
          .from("tags")
          .upsert({ name: tagName }, { onConflict: "name" })
          .select()
          .single();

        if (tag) {
          await supabase.from("article_tags").upsert(  // ← insertじゃなくupsert！
            { article_id: article.id, tag_id: tag.id },
            { onConflict: "article_id,tag_id" }
          );
        }
      }
    }

    router.push("/");
  };

  return (
    <div className='container mt-10 mx-auto'>
      <h1 className='text-2xl font-bold'>Edit Article</h1>
      <Separator className='mb-5 mt-2' />
      <Field className='mb-5'>
        <FieldLabel>Title</FieldLabel>
        <Input value={title} onChange={e => setTitle(e.currentTarget.value)} type="text" placeholder="Type Article Title"/>
      </Field>
      <div className='flex gap-10'>
        <div className='w-1/2 min-w-0'>
          <Field className='mt-5 mb-5'>
            <FieldLabel htmlFor="textarea-message">Body</FieldLabel>
            <Textarea value={body} onChange={e => setBody(e.currentTarget.value)} id="textarea-message" placeholder="Type your message here." className='min-h-150' />
          </Field>
        </div>
        <div className='w-1/2 min-w-0'>
          <Field className='mt-5 mb-5'>
            <FieldLabel htmlFor="textarea-message">Preview</FieldLabel>
            <div className='prose prose-invert min-h-150 border rounded p-4 break-words overflow-hidden w-full min-w-0'>
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ node, inline, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || '')
                    return !inline && match ? (
                      <SyntaxHighlighter style={oneDark} language={match[1]} PreTag="div">
                        {String(children).replace(/\n$/, '')}
                      </SyntaxHighlighter>
                    ) : (
                      <code className={className} {...props}>{children}</code>
                    )
                  },
                  a: ({ href, children }) => (
                    <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
                  )
                }}
              >  
              {body}
              </ReactMarkdown>
            </div>
          </Field>
        </div>
      </div>
      <Combobox value={tags}   onValueChange={(t) => {
    console.log("onValueChange発火:", t) // ← これを追加
    setTags(t)
  }}  multiple autoHighlight items={frameworks}>
        <FieldLabel className='mb-3'>Tags</FieldLabel>
        <ComboboxChips ref={anchor} className="w-full max-w-xs">
          <ComboboxValue>
            {(values) => (
              <React.Fragment>
                {values.map((value: string) => (
                  <ComboboxChip key={value}>{value}</ComboboxChip>
                ))}
                <ComboboxChipsInput />
              </React.Fragment>
            )}
          </ComboboxValue>
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
          <ComboboxEmpty>No items found.</ComboboxEmpty>
          <ComboboxList>
            {(item) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <div className="flex items-center space-x-2 mt-5">
        <Switch checked={published} onCheckedChange={(c) => setPublished(c)} id="airplane-mode" />
        <Label htmlFor="airplane-mode">Published ?</Label>
      </div>
      <Button onClick={handleSubmit} className='mt-5 mb-5 w-full'>Submmision</Button>
    </div>
  )
}