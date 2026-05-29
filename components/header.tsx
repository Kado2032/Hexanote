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

  const handleNewPost = () => {
    router.push("/articles/new");
  };

  return (
    <header className="border-b px-6 py-3 flex items-center justify-between">
      <a href="/" className="font-bold text-xl">Hexanote</a>
      <div className='flex'>
        <Field className='w-70 mr-5'>
          <ButtonGroup>
            <Input onSubmit={() => console.log("hell")} id="input-button-group" placeholder="Type to search..." />
            <Button variant="outline">Search</Button>
          </ButtonGroup>
        </Field>
        {isLoggedIn ? (
          <div>
            <Button className='mr-5' onClick={handleNewPost}>New Post</Button>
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