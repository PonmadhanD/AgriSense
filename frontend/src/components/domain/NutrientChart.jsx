import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import ChartTooltip from './ChartTooltip'
import { useLanguage } from '../../i18n/LanguageProvider'
import { nutrientLabel } from '../../i18n/localize'

export default function NutrientChart({ data, height = 220 }) {
  const { t } = useLanguage()
  const rows = data.map((row) => ({ ...row, name: nutrientLabel(t, row.name) }))

  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 8, right: 6, left: -20, bottom: 0 }} barGap={6}>
          <CartesianGrid stroke="#E9EFEC" strokeDasharray="3 4" vertical={false} />
          <XAxis
            dataKey="name"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: '#8A9A91' }}
          />
          <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#8A9A91' }} width={44} />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: '#F0F6F2' }} />
          <Bar dataKey="ideal" name={t('common.target')} fill="#D4EADE" radius={[4, 4, 0, 0]} maxBarSize={26} />
          <Bar dataKey="actual" name={t('common.actual')} fill="#12734A" radius={[4, 4, 0, 0]} maxBarSize={26} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
