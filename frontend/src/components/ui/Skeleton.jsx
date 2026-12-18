import cx from '../../lib/cx'

export default function Skeleton({ className = '' }) {
  return <div className={cx('animate-pulse rounded-md bg-brand-50', className)} aria-hidden="true" />
}
