"use client"
import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Toggle } from "@/components/ui/toggle"
import { BookmarkIcon } from "lucide-react"

type Props = {
  articleId: string
  initialBookmarked: boolean
}

export function BookmarkButton({ articleId, initialBookmarked }: Props) {
  const [bookmarked, setBookmarked] = useState(initialBookmarked)
  const supabase = createClient()

const handleToggle = async () => {
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  console.log("user:", user, "userError:", userError)
  if (!user) return

  if (bookmarked) {
    const { error } = await supabase
      .from("bookmarks")
      .delete()
      .eq("article_id", articleId)
      .eq("user_id", user.id)
    console.log("delete error:", error)
    setBookmarked(false)
  } else {
    const { error } = await supabase
      .from("bookmarks")
      .insert({ article_id: articleId, user_id: user.id })
    console.log("insert error:", error)
    setBookmarked(true)
  }
}

  return (
    <Toggle
      pressed={bookmarked}
      onPressedChange={handleToggle}
      className='mt-3'
      aria-label="Toggle bookmark"
      size="sm"
      variant="outline"
    >
      <BookmarkIcon className={bookmarked ? "fill-foreground" : ""} />
      Bookmark
    </Toggle>
  )
}