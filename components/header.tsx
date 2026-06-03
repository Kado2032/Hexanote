'use client'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { ButtonGroup } from "@/components/ui/button-group"
import { useEffect, useState } from 'react'

export default function Header() {
  const supabase = createClient()
  const router = useRouter()
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [userId, setUserId] = useState<string | null>(null);

 useEffect(() => {
    // 初回ログイン状態
    const checkSession = async () => {
        const {data: {session}} = await supabase.auth.getSession();
        setIsLoggedIn(!!session);
        setUserId(session?.user?.id ?? null); 
    }
    checkSession();

    // ログイン・ログアウトの変化を監視
    const {data: {subscription}} = supabase.auth.onAuthStateChange((_event, session) => {
        setIsLoggedIn(!!session);
        setUserId(session?.user?.id ?? null); 
    });

    return () => subscription.unsubscribe();
 }, []);

  const handleSignout = async () => {
    await supabase.auth.signOut()
    router.push('/signin')
  }

  const handleNewPost = () => {
    router.push("/articles/new");
  };

  const handleMyPage = () => {
    router.push(`/${userId}/articles`);
  }

  return (
    <header className="border-b px-6 py-3 flex items-center justify-between">
      <a href="/" className="font-bold text-xl">Hexanote</a>
      <div className='flex'>
        {isLoggedIn ? (
          <div>
            <Button className='mr-5' onClick={handleNewPost}>New Post</Button>
            <Button onClick={handleMyPage} className="mr-5">MyPage</Button>
            <Button onClick={handleSignout} variant="outline" size="sm">
                Log Out
            </Button>
          </div>
        ) : (
          <div>
            <Button className="mr-3" onClick={() => router.push("/signin")} variant="outline" size="sm">
              Log In
            </Button>
            <Button onClick={() => router.push("/signup")} variant="outline" size="sm">
              Sign Up
            </Button>
          </div>
        ) }
      </div>
    </header>
  )
}