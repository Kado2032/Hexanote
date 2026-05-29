'use client'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { useEffect, useState } from 'react'

export default function Header() {
  const supabase = createClient()
  const router = useRouter()
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);

 useEffect(() => {
    // 初回ログイン状態
    const checkSession = async () => {
        const {data: {session}} = await supabase.auth.getSession();
        setIsLoggedIn(!!session);
    }
    checkSession();

    // ログイン・ログアウトの変化を監視
    const {data: {subscription}} = supabase.auth.onAuthStateChange((_event, session) => {
        setIsLoggedIn(!!session);
    });

    return () => subscription.unsubscribe();
 }, []);

  const handleSignout = async () => {
    await supabase.auth.signOut()
    router.push('/signin')
  }

  return (
    <header className="border-b px-6 py-3 flex items-center justify-between">
      <a href="/" className="font-bold text-lg">Hexanote</a>
      {isLoggedIn ? (
        <Button onClick={handleSignout} variant="outline" size="sm">
            Log Out
        </Button>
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
    </header>
  )
}