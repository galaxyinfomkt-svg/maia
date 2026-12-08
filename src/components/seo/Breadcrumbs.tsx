import Link from 'next/link';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export default function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <nav className="py-1" aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-x-2 text-sm">
        <li>
          <Link href="/" className="inline-flex min-h-11 items-center text-slate-600 underline-offset-4 hover:text-amber-700 hover:underline transition-colors">
            Home
          </Link>
        </li>
        {items.map((item, index) => (
          <li key={index} className="flex items-center space-x-2">
            <span className="text-gray-400">/</span>
            {item.href ? (
              <Link href={item.href} className="inline-flex min-h-11 items-center text-slate-600 underline-offset-4 hover:text-amber-700 hover:underline transition-colors">
                {item.label}
              </Link>
            ) : (
              <span className="inline-flex min-h-11 items-center text-slate-900 font-medium">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
