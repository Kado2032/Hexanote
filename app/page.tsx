import Image from "next/image";
import { Separator } from "@/components/ui/separator"

export default function Home() {
  return (
    <div className="container mt-10 mx-auto">
      <h1 className='text-2xl font-bold'>Latest Posts</h1>
      <Separator className='mb-5 mt-2' />
    </div>
  );
}
