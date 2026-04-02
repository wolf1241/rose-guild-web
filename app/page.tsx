"use client"
import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function Home() {
  const [slots, setSlots] = useState<any[]>([])

  // 1. 实时读取 8 个麦位的数据
  useEffect(() => {
    const fetchSlots = async () => {
      const { data } = await supabase.from('slots').select('*').order('id')
      if (data) setSlots(data)
    }
    fetchSlots()

    // 开启“手速第一”模式：只要有人动，网页就更新
    const channel = supabase.channel('realtime').on('postgres_changes', 
      { event: '*', schema: 'public', table: 'slots' }, () => fetchSlots()
    ).subscribe()
    
    return () => { supabase.removeChannel(channel) }
  }, [])

  // 2. 点击“扣牌”功能
  const handleAction = async (id: number, currentName: string | null) => {
    const name = currentName ? null : prompt("请输入成员名字：")
    await supabase.from('slots').update({ 
      user_name: name, 
      status: name ? 'occupied' : 'empty' 
    }).eq('id', id)
  }

  return (
    <main className="min-h-screen bg-slate-900 text-white p-8">
      <h1 className="text-3xl font-bold text-center mb-8 text-pink-400">🌹 微醺玫瑰 管理后台</h1>
      <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
        {slots.map(slot => (
          <button 
            key={slot.id}
            onClick={() => handleAction(slot.id, slot.user_name)}
            className={`p-6 rounded-2xl font-bold transition ${slot.user_name ? 'bg-pink-600' : 'bg-slate-700 hover:bg-slate-600'}`}
          >
            {slot.id}号位: {slot.user_name || '点击扣牌'}
          </button>
        ))}
      </div>
      <div className="mt-10 text-center text-slate-500 text-sm">
        提示：台湾及大陆均可通过 Vercel 链接实时访问
      </div>
    </main>
  )
}
