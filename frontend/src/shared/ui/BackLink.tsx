import Link from "next/link";
import type { ReactNode } from "react";

type BackLinkProps = {
  href: string;
  children: ReactNode;
};

export default function BackLink({ href, children }: BackLinkProps) {
  return (
    <Link href={href} className="group mb-6 inline-flex items-center gap-2 text-lg text-secondary">
      <span aria-hidden="true">←</span>
      <span className="group-hover:underline">{children}</span>
    </Link>
  );
}
