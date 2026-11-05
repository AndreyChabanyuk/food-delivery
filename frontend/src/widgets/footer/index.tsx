import LogoIcon from "@/shared/ui/icons/LogoIcon";
import Link from "next/link";
import Image from "next/image";
import DownloadApple from "@/shared/assets/icons/DownloadApple.svg";
import DownloadAndroid from "@/shared/assets/icons/DownloadAndroid.svg";
import Instagram from "@/shared/assets/icons/Footer/InstagramLogo.svg";
import Snapchat from "@/shared/assets/icons/Footer/SnapchatLogo.svg";
import Tiktok from "@/shared/assets/icons/Footer/TiktokLogo.svg";
import Facebook from "@/shared/assets/icons/Footer/FacebookLogo.svg";
import Input from "@/shared/ui/Input";
import Button from "@/shared/ui/Button";
import Heading from "@/shared/ui/Heading";

export default function Footer() {
  return (
    <footer className="flex flex-col bg-secondGrey/50">
      <div className="layout-container grid grid-cols-1 gap-x-8 gap-y-10 py-10 sm:grid-cols-2 sm:py-12 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1.8fr)_minmax(0,1fr)_minmax(0,1fr)] xl:gap-x-10 xl:py-20">
        <div className="min-w-0">
          <div className="mb-5">
            <LogoIcon footer />
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="#" className="block w-44.5 max-w-full">
              <Image src={DownloadApple} alt="Загрузить из AppStore" className="h-auto w-full" />
            </Link>
            <Link href="#" className="block w-45.25 max-w-full">
              <Image src={DownloadAndroid} alt="Загрузить из Google Play" className="h-auto w-full" />
            </Link>
          </div>
          <div className="mt-5 max-w-sm">
            <p>Company # 490039-445, Registered with House of companies.</p>
          </div>
        </div>
        <div className="min-w-0">
          <Heading
            level="h3"
            className="mb-4 text-lg font-bold"
          >
            Получи экслюзивные материалы на свою почту!
          </Heading>
          <div className="w-full">
            <div className="relative w-full max-w-116.75">
              <Input
                type="text"
                placeholder="Введите почту"
                className="h-14.25 w-full rounded-full bg-white pr-40 pl-4 text-black"
              />

              <Button className="absolute right-0 top-0 h-14.25 w-35 rounded-full bg-secondary px-3 py-2 text-sm sm:text-base">
                Подписаться
              </Button>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <Image src={Facebook} alt="Facebook"  />
              <Image src={Instagram} alt="Instagram"  />
              <Image src={Tiktok} alt="Tiktok"  />
              <Image src={Snapchat} alt="Snapchat"  />
            </div>
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <Heading level="h3" className="text-lg font-bold">
            Документы
          </Heading>
          <nav>
            <ul className="flex flex-col gap-3">
              <li><Link className="wrap-break-word hover:underline" href="#">Получить помощь</Link></li>
              <li><Link className="wrap-break-word hover:underline" href="#">Добавьте свой ресторан</Link></li>
              <li><Link className="wrap-break-word hover:underline" href="/courier/apply">Стать курьером</Link></li>
              <li><Link className="wrap-break-word hover:underline" href="#">Создать бизнес-аккаунт</Link></li>
            </ul>
          </nav>
        </div>
        <div className="min-w-0">
          <Heading level="h3" className="mb-4 text-lg font-bold">
            Важные ссылки
          </Heading>
          <nav>
            <ul className="flex flex-col gap-3">
              <li><Link className="wrap-break-word hover:underline" href="#">Условия и положения</Link></li>
              <li><Link className="wrap-break-word hover:underline" href="#">Конфиденциальность</Link></li>
              <li><Link className="wrap-break-word hover:underline" href="#">Файлы cookie</Link></li>
              <li><Link className="wrap-break-word hover:underline" href="#">Заявление работодателя</Link></li>
            </ul>
          </nav>
        </div>
      </div>
      <div className="layout-container flex flex-col items-center gap-2 bg-secondBackground py-5 text-center text-white sm:flex-row sm:justify-between sm:text-left">
        <p>Order.uk Copyright 2024</p>
        <p>All Rights Reserved.</p>
      </div>
    </footer>
  );
}
