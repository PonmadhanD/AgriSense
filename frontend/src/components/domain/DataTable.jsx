import cx from '../../lib/cx'
import { useLanguage } from '../../i18n/LanguageProvider'

/**
 * Lightweight table. `columns` is [{ key, header, align, render, width }].
 */
export default function DataTable({ columns, rows, rowKey, empty }) {
  const { t } = useLanguage()

  if (!rows?.length) {
    return (
      <div className="rounded-lg border border-dashed border-line px-4 py-10 text-center text-[13px] text-ink-muted">
        {empty ?? t('common.nothingToShow')}
      </div>
    )
  }

  return (
    <div className="scrollbar-thin -mx-1 overflow-x-auto px-1">
      <table className="w-full min-w-[680px] border-collapse text-[13px]">
        <thead>
          <tr className="border-b border-line">
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                style={col.width ? { width: col.width } : undefined}
                className={cx(
                  'whitespace-nowrap px-3 pb-3 pt-1 text-left text-[11.5px] font-semibold text-ink-faint first:pl-1 last:pr-1',
                  col.align === 'right' && 'text-right',
                  col.align === 'center' && 'text-center',
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row, index) => (
            <tr
              key={rowKey ? rowKey(row) : index}
              className="transition-colors hover:bg-brand-50/40"
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={cx(
                    'px-3 py-3 align-middle text-ink-soft first:pl-1 last:pr-1',
                    col.align === 'right' && 'text-right',
                    col.align === 'center' && 'text-center',
                  )}
                >
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
