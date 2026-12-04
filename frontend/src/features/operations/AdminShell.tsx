'use client';

import Link from 'next/link';
import { ReactNode, useEffect, useState } from 'react';

type AdminSection = 'overview' | 'orders' | 'restaurants' | 'couriers';

const navigation: { id: AdminSection; label: string; group: string }[] = [
	{ id: 'overview', label: 'Обзор', group: 'Рабочая область' },
	{ id: 'orders', label: 'Заказы', group: 'Рабочая область' },
	{ id: 'restaurants', label: 'Рестораны и доступы', group: 'Управление' },
	{ id: 'couriers', label: 'Курьеры', group: 'Управление' },
];

const sectionTitles: Record<AdminSection, string> = {
	overview: 'Обзор',
	orders: 'Заказы',
	restaurants: 'Рестораны и доступы',
	couriers: 'Курьеры',
};

export function AdminShell({
	name,
	email,
	children,
}: {
	name: string;
	email: string;
	children: ReactNode;
}) {
	const [activeSection, setActiveSection] = useState<AdminSection>('overview');
	const [menuOpen, setMenuOpen] = useState(false);

	useEffect(() => {
		const syncSection = () => {
			const section = window.location.hash.slice(1) as AdminSection;
			setActiveSection(navigation.some((item) => item.id === section) ? section : 'overview');
		};

		syncSection();
		window.addEventListener('hashchange', syncSection);
		return () => window.removeEventListener('hashchange', syncSection);
	}, []);

	const navContent = (
		<nav aria-label="Навигация администратора" className="space-y-6">
			{['Рабочая область', 'Управление'].map((group) => (
				<div key={group}>
					<p className="mb-2 px-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
						{group}
					</p>
					<div className="space-y-1">
						{navigation.filter((item) => item.group === group).map((item) => {
							const active = activeSection === item.id;
							return (
								<Link
									key={item.id}
									href={`/admin#${item.id}`}
									aria-current={active ? 'page' : undefined}
									onClick={() => {
										setActiveSection(item.id);
										setMenuOpen(false);
									}}
									className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 ${active ? 'bg-orange-50 text-orange-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'}`}
								>
									<span aria-hidden="true" className={`grid size-7 place-items-center rounded-lg text-xs font-bold ${active ? 'bg-white text-orange-600' : 'bg-slate-100 text-slate-500'}`}>
										{item.label.slice(0, 1)}
									</span>
									{item.label}
								</Link>
							);
						})}
					</div>
				</div>
			))}
		</nav>
	);

	return (
		<div className="min-h-screen bg-[#f6f7f9] text-slate-950 lg:flex">
			{menuOpen && (
				<button
					type="button"
					aria-label="Закрыть меню"
					onClick={() => setMenuOpen(false)}
					className="fixed inset-0 z-40 cursor-pointer bg-slate-950/40 lg:hidden"
				/>
			)}

			<aside className={`fixed inset-y-0 left-0 z-50 flex w-[min(84vw,280px)] flex-col border-r border-slate-200 bg-white px-4 py-5 transition-transform lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:translate-x-0 lg:transition-none ${menuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
				<div className="mb-8 flex items-center justify-between px-2">
					<Link href="/admin" onClick={() => { setActiveSection('overview'); setMenuOpen(false); }} className="flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-orange-500">
						<span className="grid size-10 place-items-center rounded-xl bg-orange-500 text-lg font-bold text-white">O</span>
						<span>
							<span className="block text-lg font-bold tracking-tight">Order.uk</span>
							<span className="block text-xs text-slate-500">Панель управления</span>
						</span>
					</Link>
					<button type="button" aria-label="Закрыть меню" onClick={() => setMenuOpen(false)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden">✕</button>
				</div>

				{navContent}
				<Link href="/admin/support" className="mt-5 flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-orange-500">
					<span aria-hidden="true" className="grid size-7 place-items-center rounded-lg bg-slate-100 text-xs font-bold text-slate-500">Ч</span>
					Поддержка
				</Link>

				<div className="mt-auto rounded-2xl border border-slate-200 bg-slate-50 p-3">
					<p className="truncate text-sm font-semibold">{name}</p>
					<p className="truncate text-xs text-slate-500">{email}</p>
					<p className="mt-3 inline-flex rounded-full bg-orange-100 px-2.5 py-1 text-xs font-semibold text-orange-800">Администратор</p>
				</div>
			</aside>

			<div className="min-w-0 flex-1">
				<header className="sticky top-0 z-30 flex min-h-[72px] items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
					<div className="flex min-w-0 items-center gap-3">
						<button type="button" aria-label="Открыть меню" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)} className="grid size-10 shrink-0 place-items-center rounded-xl border border-slate-200 text-lg hover:bg-slate-50 lg:hidden">☰</button>
						<div className="min-w-0">
							<p className="hidden text-xs text-slate-500 sm:block">Order.uk <span aria-hidden="true">/</span> Администрирование</p>
							<h1 className="truncate text-lg font-semibold sm:text-xl">{sectionTitles[activeSection]}</h1>
						</div>
					</div>
					<div className="flex shrink-0 items-center gap-2 sm:gap-4">
						<span className="hidden max-w-52 truncate text-sm text-slate-600 md:block">{name}</span>
						<Link href="/" className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-orange-500">На сайт</Link>
					</div>
				</header>

				<main id="overview" className="mx-auto w-full max-w-[1600px] space-y-6 p-4 sm:p-6 lg:p-8">
					<div>
						<p className="text-sm text-slate-500">Добро пожаловать, {name}</p>
						<p className="mt-1 text-sm text-slate-600">Здесь собраны рабочие инструменты управления сервисом.</p>
					</div>
					{children}
				</main>
			</div>
		</div>
	);
}
