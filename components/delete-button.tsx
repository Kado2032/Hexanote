"use client"
import { Button } from "@/components/ui/button"
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

type Props = {
  articleId: string
}

export function DeleteButton({ articleId }: Props) {
  const router = useRouter()

  const handleDelete = async () => {
    if (!confirm("本当に削除しますか？")) return

    const supabase = createClient()
    const { error } = await supabase
      .from("articles")
      .delete()
      .eq("id", articleId)

    if (error) {
      alert("削除に失敗しました")
      return
    }

    router.push("/")
    router.refresh()
  }

  return (
    <Button variant="destructive" onClick={handleDelete}>削除</Button>
  )
}