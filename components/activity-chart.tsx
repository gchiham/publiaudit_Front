'use client'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

type Props = { data: { hour: string; noticias: number; anuncios: number }[] }

export function ActivityChart({ data }: Props) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 4, right: 8, bottom: 4, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
        <XAxis dataKey="hour" tick={{ fontSize: 11, fill: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }} interval={2} />
        <YAxis tick={{ fontSize: 11, fill: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }} allowDecimals={false} />
        <Tooltip
          contentStyle={{
            backgroundColor: 'var(--surface-1)',
            border: '1px solid var(--border-default)',
            borderRadius: 'var(--radius-md)',
            fontSize: '12px',
            fontFamily: 'var(--font-sans)',
            color: 'var(--text-primary)',
            boxShadow: 'var(--shadow-md)',
          }}
        />
        <Legend wrapperStyle={{ fontSize: '12px', fontFamily: 'var(--font-sans)', color: 'var(--text-secondary)' }} />
        <Bar dataKey="noticias" fill="var(--viz-1)" radius={[3, 3, 0, 0]} name="Noticias" />
        <Bar dataKey="anuncios" fill="var(--viz-4)" radius={[3, 3, 0, 0]} name="Anuncios" />
      </BarChart>
    </ResponsiveContainer>
  )
}
