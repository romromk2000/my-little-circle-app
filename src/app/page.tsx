import Link from 'next/link'

export default function Home() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-[#FAF8F5] gap-6">
      <h1 className="text-3xl font-semibold text-[#2C2C2A]">My Little Circle</h1>
      <p className="text-[#5F5E5A] text-sm">Your trusted circle for parenting in Cambridge</p>
      <Link
        href="/parks"
        className="px-5 py-3 bg-[#A8C5A0] text-[#173404] rounded-full text-sm font-medium hover:bg-[#97b48f] transition-colors"
      >
        Explore parks →
      </Link>
    </main>
  )
}
