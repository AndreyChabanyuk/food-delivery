import Link from 'next/link'

type EmailConfirmedPageProps = {
  searchParams: Promise<{ status?: string }>
}

export default async function EmailConfirmedPage({ searchParams }: EmailConfirmedPageProps) {
  const { status } = await searchParams
  const confirmed = status === 'success'

  return (
    <section className="mx-auto w-full max-w-lg rounded-3xl border border-gray-200 bg-white p-8 text-center shadow-sm sm:p-10">
      <h1 className="text-3xl font-semibold text-secondBackground">
        {confirmed ? 'Ваша почта подтверждена' : 'Не удалось подтвердить почту'}
      </h1>
      <p className="mt-4 text-sm leading-6 text-gray-600">
        {confirmed
          ? 'Регистрация завершена. Теперь вы можете войти в аккаунт.'
          : 'Ссылка недействительна или срок её действия истёк. Запросите письмо для подтверждения ещё раз.'}
      </p>
      {confirmed && (
        <Link className="mt-6 inline-block font-semibold text-secondary hover:underline" href="/authorization/login?next=%2Femail-confirmed">Перейти ко входу</Link>
      )}
      {!confirmed && (
        <Link className="mt-6 inline-block font-semibold text-secondary hover:underline" href="/authorization/register?next=%2Femail-confirmed">Повторить регистрацию</Link>
      )}
    </section>
  )
}
