"use client"
import React, { useState } from 'react'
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

  const anchor = useComboboxAnchor()

  const [title, setTitle] = useState<string>("");
  const [body, setBody] = useState<string>("");
  const [tags, setTags] = useState<string[]>([]);
  const [published, setPublished] = useState<boolean>(false);

  const handleSubmit = async () => {

    const supabase = createClient();

    // ① ログイン中のユーザーを取得
    const {data: {user}} = await supabase.auth.getUser();
    if(!user){
      alert("ログインしてください");
      return;
    }

    // ② articlesテーブルに保存
    const {data: article, error} = await supabase.from("articles").insert({
      user_id: user.id,
      title,
      body,
      published
    }).select().single();

    if(error){
      console.log(error);
      alert("保存に失敗しました。");
      return;
    }

    // ③ タグを保存
    if(tags.length > 0){
      for(const tagName of tags){
        const {data: tag} = await supabase.from("tags").upsert({name: tagName}, {onConflict: "name"}).select().single();
        if(tag){
          await supabase.from("article_tags").insert({article_id: article.id, tag_id: tag.id});
        }
      }
    }

    console.log(article);
  };

  return (
    <div className='container mt-10 mx-auto'>
      <h1 className='text-2xl font-bold'>New Article</h1>
      <Separator className='mb-5 mt-2' />
      <Field className='mb-5'>
        <FieldLabel>Title</FieldLabel>
        <Input onChange={e => setTitle(e.currentTarget.value)} type="text" placeholder="Type Article Title"/>
      </Field>
      <Field className='mt-5 mb-5'>
        <FieldLabel htmlFor="textarea-message">Body</FieldLabel>
        <Textarea onChange={e => setBody(e.currentTarget.value)} id="textarea-message" placeholder="Type your message here." className='min-h-150' />
      </Field>
      <Combobox onValueChange={(t) => setTags(t)} multiple autoHighlight items={frameworks} defaultValue={[]}>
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